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
            <ElButton v-auth="'add'" @click="addPermissionApi" v-ripple>新增权限</ElButton>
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
        :permissionApiId="permissionApiId"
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
    fetchGetApiPermissionPage,
    fetchPostApiPermissionRemove
  } from '@/api/system/permission-api'
  import { useTable } from '@/hooks/core/useTable'
  import { useDict } from '@/utils'
  import permissionDialog from './modules/permission-dialog.vue'
  defineOptions({ name: 'PermissionApi' })
  //字典相关
  const httpMethodDict = useDict('httpMethod')
  const route = useRoute()
  const menuId = computed(() => {
    const id = route.params.menuId
    return Array.isArray(id) ? id[0] : id
  })
  /**
   * 类型声明
   */
  type ApiPermissionListItem = Api.ApiPermission.ApiPermissionListItem
  /**
   * 搜索条件
   */
  const searchForm = reactive<Api.ApiPermission.ApiPermissionSearchParams>({
    menuId: '',
    name: '',
    permission: ''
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
      key: 'permission',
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
      apiFn: fetchGetApiPermissionPage,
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
          prop: 'permission',
          label: '权限标识',
          minWidth: 120
        },
        {
          prop: 'path',
          label: '接口路径',
          minWidth: 120
        },
        {
          prop: 'method',
          label: '请求方式',
          minWidth: 120,
          formatter: (row) => {
            return h(ElTag, { type: httpMethodDict.getTagType(row.method) }, () =>
              httpMethodDict.getLabel(row.method)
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
                onClick: () => handleEditPermissionApi(row)
              }),
              h(ArtButtonTable, {
                type: 'delete',
                auth: 'delete',
                title: '删除',
                onClick: () => handleDeletePermissionApi(row.id)
              })
            ])
          }
        }
      ]
    }
  }) // 弹窗相关
  const dialogVisible = ref(false)
  const permissionApiId = ref<string>('')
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
  const addPermissionApi = (): void => {
    permissionApiId.value = ''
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
  const handleEditPermissionApi = (row: ApiPermissionListItem) => {
    permissionApiId.value = row.id
    dialogVisible.value = true
  }
  const handleDeletePermissionApi = async (id: string) => {
    await ElMessageBox.confirm('确定要删除该接口权限吗？删除后无法恢复', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await fetchPostApiPermissionRemove(id)
    ElMessage.success('操作成功')
    getData()
  }
</script>
