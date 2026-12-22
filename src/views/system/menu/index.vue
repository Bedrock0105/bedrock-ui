<!-- 菜单管理页面 -->
<template>
  <div class="menu-page art-full-height">
    <!-- 搜索栏 -->
    <ArtSearchBar
      v-model="formFilters"
      :items="formItems"
      :showExpand="false"
      @reset="handleReset"
      @search="handleSearch"
    />

    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <ArtTableHeader
        :showZebra="false"
        :loading="loading"
        v-model:columns="columnChecks"
        @refresh="handleRefresh"
      >
        <template #left>
          <ElButton v-auth="'add'" @click="handleAddMenu" v-ripple> 添加菜单 </ElButton>
          <ElButton @click="toggleExpand" v-ripple>
            {{ isExpanded ? '收起' : '展开' }}
          </ElButton>
        </template>
      </ArtTableHeader>

      <ArtTable
        ref="tableRef"
        rowKey="id"
        :loading="loading"
        :columns="columns"
        :data="filteredTableData"
        :stripe="false"
        :tree-props="{ children: 'children' }"
        :default-expand-all="false"
      >
        <template #status="slotScope">
          <ElSwitch
            v-model="slotScope.row.status"
            :active-value="1"
            :inactive-value="0"
            inline-prompt
            :active-text="statusDict.getLabel(1)"
            :inactive-text="statusDict.getLabel(0)"
            @change="handleStatusChange(slotScope.row.id, slotScope.row.status)"
          />
        </template>
      </ArtTable>

      <!-- 菜单弹窗 -->
      <MenuDialog
        v-model:visible="dialogVisible"
        :dialogType="dialogType"
        :editData="editData"
        :parentId="parentId"
        @submit="handleSubmit"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { formatMenuTitle } from '@/utils/router'
  import { useDict } from '@/utils'
  import { router } from '@/router'
  import { useUserStore } from '@/store/modules/user'
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTableColumns } from '@/hooks/core/useTableColumns'
  import MenuDialog from './modules/menu-dialog.vue'
  import { deepClone } from '@/utils'
  import { ButtonMoreItem } from '@/components/core/forms/art-button-more/index.vue'
  import ArtButtonMore from '@/components/core/forms/art-button-more/index.vue'
  import {
    fetchGetMenuRouters,
    fetchPostMenuRemove,
    fetchPostMenuEnableStatus
  } from '@/api/system/menu'
  import type { ColumnOption } from '@/types/component'
  defineOptions({ name: 'Menus' })

  // 状态管理
  const loading = ref(false)
  const isExpanded = ref(false)
  const tableRef = ref()
  const userStore = useUserStore()
  type MeunListItem = Api.MeunManage.MeunListItem

  //字典相关
  const menuTypeDict = useDict('menuType')
  const statusDict = useDict('status')
  // 弹窗相关
  const dialogVisible = ref(false)
  type DialogType = 'menu' | 'button' | 'catalog' | 'externallinks'
  const dialogType = ref<DialogType[]>(['menu', 'externallinks'])
  const editData = ref<MeunListItem | any>(null)
  const parentId = ref<string>('0')

  // 搜索相关
  const initialSearchState = {
    name: '',
    route: ''
  }

  const formFilters = reactive({ ...initialSearchState })
  const appliedFilters = reactive({ ...initialSearchState })

  const formItems = computed(() => [
    {
      label: '菜单名称',
      key: 'name',
      type: 'input',
      props: { clearable: true }
    },
    {
      label: '路由地址',
      key: 'route',
      type: 'input',
      props: { clearable: true }
    }
  ])

  onMounted(() => {
    getMenuList()
  })

  /**
   * 获取菜单列表数据
   */
  const getMenuList = async (): Promise<void> => {
    loading.value = true

    try {
      const list = await fetchGetMenuRouters()
      tableData.value = list
    } catch (error) {
      throw error instanceof Error ? error : new Error('获取菜单失败')
    } finally {
      loading.value = false
    }
  }

  // 表格列配置
  const { columnChecks, columns } = useTableColumns(() => {
    const list: ColumnOption[] = [
      {
        prop: 'menuName',
        label: '菜单名称',
        minWidth: 120,
        formatter: (row: MeunListItem) => formatMenuTitle(row.menuName)
      },
      {
        prop: 'menuCode',
        label: '菜单编码',
        minWidth: 120
      },
      {
        prop: 'menuType',
        label: '菜单类型',
        formatter: (row: MeunListItem) => {
          return h(ElTag, { type: menuTypeDict.getTagType(row.menuType) }, () =>
            menuTypeDict.getLabel(row.menuType)
          )
        }
      },
      {
        prop: 'routePath',
        label: '路由',
        formatter: (row: MeunListItem) => {
          if (row.menuType === 3) return ''
          if (row.menuType === 4) return row.externalUrl
          return row.routePath || ''
        }
      },
      {
        prop: 'sort',
        label: '排序'
      },
      {
        prop: 'updateTime',
        label: '编辑时间'
      }
    ]
    const userRoles = userStore.getUserInfo.adminRole?.map((item) => item.roleAlias)
    if (userRoles?.includes('administrator')) {
      list.push({
        prop: 'status',
        label: '状态',
        useSlot: true
      })
    }
    list.push({
      prop: 'operation',
      label: '操作',
      width: 210,
      align: 'right',
      formatter: (row: MeunListItem) => {
        const buttonStyle = { style: 'text-align: right' }

        if (row.menuType === 1) {
          return h('div', buttonStyle, [
            h(ArtButtonTable, {
              type: 'add',
              auth: 'add',
              onClick: () => handleAddAuth(row),
              title: '新增菜单'
            }),
            h(ArtButtonTable, {
              type: 'edit',
              auth: 'edit',
              title: '编辑目录',
              onClick: () => handleEditAuth(row)
            }),
            h(ArtButtonTable, {
              type: 'delete',
              auth: 'delete',
              title: '删除目录',
              onClick: () => handleDeleteAuth(row)
            })
          ])
        }
        if (row.menuType === 2) {
          return h('div', buttonStyle, [
            h(ArtButtonTable, {
              type: 'add',
              auth: 'add',
              onClick: () => handleAddAuth(row),
              title: '新增按钮'
            }),
            h(ArtButtonTable, {
              type: 'edit',
              auth: 'edit',
              title: '编辑菜单',
              onClick: () => handleEditAuth(row)
            }),
            h(ArtButtonTable, {
              type: 'delete',
              auth: 'delete',
              title: '删除菜单',
              onClick: () => handleDeleteAuth(row)
            }),
            h(ArtButtonMore, {
              list: [
                {
                  key: 'permission-data',
                  label: '数据权限',
                  auth: 'permission-data'
                },
                {
                  key: 'permission-api',
                  label: '接口权限',
                  auth: 'permission-api'
                }
              ],
              onClick: (item: ButtonMoreItem) => buttonMoreClick(item, row)
            })
          ])
        }
        if (row.menuType === 3) {
          return h('div', buttonStyle, [
            h(ArtButtonTable, {
              type: 'edit',
              auth: 'edit',
              title: '编辑权限',
              onClick: () => handleEditAuth(row)
            }),
            h(ArtButtonTable, {
              type: 'delete',
              auth: 'delete',
              title: '删除权限',
              onClick: () => handleDeleteAuth(row)
            })
          ])
        }
        return h('div', buttonStyle, [
          h(ArtButtonTable, {
            type: 'edit',
            auth: 'edit',
            title: '编辑菜单',
            onClick: () => handleEditAuth(row)
          }),
          h(ArtButtonTable, {
            type: 'delete',
            auth: 'delete',
            title: '删除菜单',
            onClick: () => handleDeleteAuth(row)
          })
        ])
      }
    })
    return list
  })

  const buttonMoreClick = (item: ButtonMoreItem, row: MeunListItem) => {
    switch (item.key) {
      case 'permission-data':
        router.push({
          name: 'PermissionData',
          params: { menuId: row.id }
        })
        break
      case 'permission-api':
        router.push({
          name: 'PermissionApi',
          params: { menuId: row.id }
        })
        break
    }
  }
  // 数据相关
  const tableData = ref<MeunListItem[]>([])

  /**
   * 重置搜索条件
   */
  const handleReset = (): void => {
    Object.assign(formFilters, { ...initialSearchState })
    Object.assign(appliedFilters, { ...initialSearchState })
    getMenuList()
  }

  /**
   * 执行搜索
   */
  const handleSearch = (): void => {
    Object.assign(appliedFilters, { ...formFilters })
    getMenuList()
  }

  /**
   * 刷新菜单列表
   */
  const handleRefresh = (): void => {
    getMenuList()
  }
  /**
   * 搜索菜单
   * @param items 菜单项数组
   * @returns 搜索结果数组
   */
  const searchMenu = (items: MeunListItem[]): MeunListItem[] => {
    const results: MeunListItem[] = []

    for (const item of items) {
      if (item.menuType === 3) {
        continue
      }
      const searchName = appliedFilters.name?.toLowerCase().trim() || ''
      const searchRoute = appliedFilters.route?.toLowerCase().trim() || ''
      const menuTitle = formatMenuTitle(item.menuName || '').toLowerCase()
      const menuPath = (item.routePath || '').toLowerCase()
      const nameMatch = !searchName || menuTitle.includes(searchName)
      const routeMatch = !searchRoute || menuPath.includes(searchRoute)
      if (nameMatch && routeMatch) {
        results.push(deepClone(item))
        continue
      }
      if (item.children?.length) {
        const matchedChildren = searchMenu(item.children)
        if (matchedChildren.length > 0) {
          const clonedItem = deepClone(item)
          clonedItem.children = matchedChildren
          results.push(clonedItem)
          continue
        }
      }
    }

    return results
  }

  // 过滤后的表格数据
  const filteredTableData = computed(() => {
    const searchedData = searchMenu(tableData.value)
    return searchedData
  })

  /**
   * 添加菜单
   */
  const handleAddMenu = (): void => {
    dialogType.value = ['catalog', 'menu', 'externallinks']
    editData.value = null
    dialogVisible.value = true
  }

  /**
   * 添加权限按钮
   */
  const handleAddAuth = (row: MeunListItem): void => {
    if (row.menuType === 1) {
      dialogType.value = ['menu', 'catalog', 'externallinks']
    } else if (row.menuType === 2) {
      dialogType.value = ['button']
    }
    parentId.value = row.id
    editData.value = null
    dialogVisible.value = true
  }

  /**
   * 编辑菜单
   * @param row 权限行数据
   */
  const handleEditAuth = (row: MeunListItem): void => {
    if (row.menuType === 1) {
      dialogType.value = ['catalog']
    } else if (row.menuType === 2) {
      dialogType.value = ['menu']
    } else if (row.menuType === 3) {
      dialogType.value = ['button']
    } else if (row.menuType === 4) {
      dialogType.value = ['externallinks']
    }
    editData.value = row
    parentId.value = row.parentId
    dialogVisible.value = true
  }

  /**
   * 提交表单数据
   * @param formData 表单数据
   */
  const handleSubmit = () => {
    dialogVisible.value = false
    getMenuList()
  }
  /**
   * 提交表单数据
   * @param formData 表单数据
   */
  const handleStatusChange = async (id: string, status: number): Promise<void> => {
    await fetchPostMenuEnableStatus({ id, status })
    getMenuList()
  }

  /**
   * 删除菜单
   */
  const handleDeleteAuth = async (row: MeunListItem): Promise<void> => {
    try {
      await ElMessageBox.confirm(
        `确定要删除该${menuTypeDict.getLabel(row.menuType)}吗？删除后无法恢复`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
      await fetchPostMenuRemove(row.id)
      ElMessage.success('删除成功')
      getMenuList()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('删除失败')
      }
    }
  }

  /**
   * 切换展开/收起所有菜单
   */
  const toggleExpand = (): void => {
    isExpanded.value = !isExpanded.value
    nextTick(() => {
      if (tableRef.value?.elTableRef && filteredTableData.value) {
        const processRows = (rows: MeunListItem[]) => {
          rows.forEach((row) => {
            if (row.children?.length) {
              tableRef.value.elTableRef.toggleRowExpansion(row, isExpanded.value)
              processRows(row.children)
            }
          })
        }
        processRows(filteredTableData.value)
      }
    })
  }
</script>
