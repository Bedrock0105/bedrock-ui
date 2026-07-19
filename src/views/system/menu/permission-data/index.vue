<template>
  <div class="art-full-height">
    <!-- 搜索栏 -->
    <ArtSearchBar
      v-model="searchForm"
      :items="formItems"
      :showExpand="false"
      @reset="resetSearchParams"
      @search="handleSearch"
    />
    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton v-auth="'add'" @click="addPermissionData" v-ripple>新增权限</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
      </ArtTable>

      <!-- 字典弹窗 -->
      <permissionDialog
        v-model:visible="dialogVisible"
        :permissionDataId="permissionDataId"
        :menuId="menuId"
        @submit="handleDialogSubmit"
      />
    </ElCard>
  </div>
</template>
<script setup lang="ts">
  /**
   * 导入组件
   */
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import {
    fetchGetDataPermissionPage,
    fetchPostDataPermissionRemove
  } from '@/api/system/permission-datascope'
  import { useTable } from '@/hooks/core/useTable'
  import { useDict } from '@/utils'
  import permissionDialog from './modules/permission-dialog.vue'

  defineOptions({ name: 'PermissionData' })
  //字典相关
  const scopeType = useDict('scopeType')
  const route = useRoute()
  const menuId = computed(() => {
    const id = route.params.menuId
    return Array.isArray(id) ? id[0] : id
  })
  /**
   * 类型声明
   */
  type DataPermissionListItem = Api.DataPermission.DataPermissionListItem
  /**
   * 搜索条件
   */
  const searchForm = reactive<Api.DataPermission.DataPermissionSearchParams>({
    menuId: '',
    name: '',
    mapperId: ''
  })
  const formItems = [
    {
      label: '权限名称',
      key: 'name',
      type: 'input',
      props: { clearable: true }
    },
    {
      label: '权限标识',
      key: 'mapperId',
      type: 'input',
      props: { clearable: true }
    }
  ]
  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    getData,
    searchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    // 核心配置
    core: {
      apiFn: fetchGetDataPermissionPage,
      apiParams: {
        current: 1,
        size: 20,
        menuId: menuId.value
      },
      // 排除 apiParams 中的属性
      excludeParams: ['daterange'],
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' }, // 序号
        {
          prop: 'name',
          label: '权限名称',
          minWidth: 120
        },
        {
          prop: 'mapperId',
          label: '权限标识',
          minWidth: 120
        },
        {
          prop: 'scopeType',
          label: '权限范围',
          minWidth: 120,
          formatter: (row) => {
            return h(
              ElTag,
              { type: scopeType.getTagType(row.scopeType) },
              scopeType.getLabel(row.scopeType)
            )
          }
        },
        {
          prop: 'remark',
          label: '权限备注',
          minWidth: 150,
          showOverflowTooltip: true
        },
        {
          prop: 'createTime',
          label: '创建日期',
          width: 180,
          sortable: true
        },
        {
          prop: 'operation',
          label: '操作',
          width: 120,
          fixed: 'right',
          formatter: (row) => {
            const buttonStyle = { style: 'text-align: right' }
            return h('div', buttonStyle, [
              h(ArtButtonTable, {
                type: 'edit',
                auth: 'edit',
                title: '编辑',
                onClick: () => handleEditPermissionData(row)
              }),
              h(ArtButtonTable, {
                type: 'delete',
                auth: 'delete',
                title: '删除',
                onClick: () => handleDeletePermissionData(row.id)
              })
            ])
          }
        }
      ]
    }
  }) // 弹窗相关
  const dialogVisible = ref(false)
  const permissionDataId = ref<string>('')
  /**
   * 搜索处理
   */
  const handleSearch = (): void => {
    Object.assign(searchParams, searchForm)
    searchParams.menuId = menuId.value
    getData()
  }
  const resetSearchParams = (): void => {
    Object.assign(searchParams, {
      menuId: menuId.value,
      name: '',
      mapperId: ''
    })
    getData()
  }
  /** 添加弹窗 */
  const addPermissionData = (): void => {
    permissionDataId.value = ''
    dialogVisible.value = true
  }

  /**
   *
   * 保存权限
   */
  const handleDialogSubmit = async () => {
    dialogVisible.value = false
    getData()
  }
  const handleEditPermissionData = (row: DataPermissionListItem) => {
    permissionDataId.value = row.id
    dialogVisible.value = true
  }
  const handleDeletePermissionData = async (id: string) => {
    await ElMessageBox.confirm('确定要删除该数据权限吗？删除后无法恢复', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await fetchPostDataPermissionRemove(id)
    ElMessage.success('操作成功')
    getData()
  }
</script>
