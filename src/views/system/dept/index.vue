<template>
  <div class="art-full-height">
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
      </ArtTable>

      <!-- 组织弹窗 -->
      <DeptDialog
        v-model:visible="dialogVisible"
        :dialogType="dialogType"
        :dataId="dataId"
        :parentId="parentId"
        @submit="handleSubmit"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTableColumns } from '@/hooks/core/useTableColumns'
  import { deepClone } from '@/utils'
  import DeptDialog from './modules/dept-dialog.vue'
  import { fetchGetDeptTree, fetchPostDeptRemove } from '@/api/system/dept'
  import { DialogType } from '@/types'
  defineOptions({ name: 'Dept' })

  // 状态管理
  const loading = ref(false)
  const isExpanded = ref(false)
  const tableRef = ref()

  type DeptListItem = Api.DeptManage.DeptListItem

  // 弹窗相关
  const dialogVisible = ref(false)
  const dialogType = ref<DialogType>('add')
  const dataId = ref<string>('')
  const parentId = ref<string>('0')

  // 搜索相关
  const initialSearchState = {
    deptName: ''
  }

  const formFilters = reactive({ ...initialSearchState })
  const appliedFilters = reactive({ ...initialSearchState })

  const formItems = computed(() => [
    {
      label: '部门名称',
      key: 'deptName',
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
      const list = await fetchGetDeptTree()
      tableData.value = list
    } catch (error) {
      throw error instanceof Error ? error : new Error('获取菜单失败')
    } finally {
      loading.value = false
    }
  }

  // 表格列配置
  const { columnChecks, columns } = useTableColumns(() => [
    {
      prop: 'deptName',
      label: '部门名称',
      minWidth: 120,
      formatter: (row: DeptListItem) => row.deptName
    },
    {
      prop: 'deptCode',
      label: '部门编号',
      minWidth: 120,
      formatter: (row: DeptListItem) => row.deptCode
    },
    {
      prop: 'sort',
      label: '排序',
      sortable: true,
      minWidth: 120
    },
    {
      prop: 'remark',
      label: '描述',
      showOverflowTooltip: true
    },
    {
      prop: 'createTime',
      label: '创建时间'
    },
    {
      prop: 'operation',
      label: '操作',
      width: 210,
      align: 'right',
      formatter: (row: DeptListItem) => {
        const buttonStyle = { style: 'text-align: right' }
        return h('div', buttonStyle, [
          h(ArtButtonTable, {
            type: 'add',
            auth: 'add',
            title: '添加下级',
            onClick: () => handleAddDept(row)
          }),
          h(ArtButtonTable, {
            type: 'edit',
            auth: 'edit',
            title: '编辑权限',
            onClick: () => handleEditDept(row)
          }),
          row.parentId === '0'
            ? null
            : h(ArtButtonTable, {
                type: 'delete',
                auth: 'delete',
                title: '删除权限',
                onClick: () => handleDeleteDept(row.id)
              })
        ])
      }
    }
  ])

  // 数据相关
  const tableData = ref<DeptListItem[]>([])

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
   */
  const searchMenu = (items: DeptListItem[]): DeptListItem[] => {
    const results: DeptListItem[] = []

    for (const item of items) {
      const searchName = appliedFilters.deptName?.toLowerCase().trim() || ''
      const deptName = item.deptName.toLowerCase()
      const nameMatch = !searchName || deptName.includes(searchName)
      if (nameMatch) {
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
  const handleAddDept = (row: DeptListItem): void => {
    dialogType.value = 'add'
    dataId.value = ''
    parentId.value = row.id
    dialogVisible.value = true
  }

  /**
   * 编辑部门
   * @param row 部门行数据
   */
  const handleEditDept = (row: DeptListItem): void => {
    dialogType.value = 'edit'
    dataId.value = row.id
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
   * 删除菜单
   */
  const handleDeleteDept = async (id: string): Promise<void> => {
    try {
      await ElMessageBox.confirm('确定要删除该组织吗？删除后无法恢复', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await fetchPostDeptRemove(id)
      ElMessage.success('删除成功')
      getMenuList()
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('删除失败')
      }
    }
  }

  /**
   * 切换展开/收起所有组织机构
   */
  const toggleExpand = (): void => {
    isExpanded.value = !isExpanded.value
    nextTick(() => {
      if (tableRef.value?.elTableRef && filteredTableData.value) {
        const processRows = (rows: DeptListItem[]) => {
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
