<!-- 用户管理 -->
<!-- art-full-height 自动计算出页面剩余高度 -->
<!-- art-table-card 一个符合系统样式的 class，同时自动撑满剩余高度 -->
<!-- 更多 useTable 使用示例请移步至 功能示例 下面的 高级表格示例或者查看官方文档 -->
<!-- useTable 文档：https://www.artd.pro/docs/zh/guide/hooks/use-table.html -->
<template>
  <div class="art-full-height">
    <!-- 搜索栏 -->
    <TenantSearch v-model="searchForm" @reset="resetSearchParams" @search="handleSearch" />
    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton v-auth="'add'" @click="showDialog('add')" v-ripple>新增租户</ElButton>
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

      <!-- 新增弹窗 -->
      <TenantDialog
        v-model:visible="dialogVisible"
        :type="dialogType"
        :dataId="dataId"
        @submit="handleDialogSubmit"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import TenantSearch from './modules/tenant-search.vue'
  import TenantDialog from './modules/tenant-dialog.vue'
  import {
    fetchGetTenantList,
    fetchPostTenantRemove,
    fetchPostTenantEnableStatus
  } from '@/api/system/tenant'
  import { DialogType } from '@/types'
  import { useDict } from '@/utils'
  defineOptions({ name: 'Tenant' })

  type TeanntListItem = Api.TenantManage.TeanntListItem
  //字典相关
  const statusDict = useDict('status')
  // 弹窗相关
  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const dataId = ref<string>('')

  // 搜索表单
  const searchForm = ref({
    clientId: undefined
  })
  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    getData,
    searchParams,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    // 核心配置
    core: {
      apiFn: fetchGetTenantList,
      apiParams: {
        current: 1,
        size: 20,
        ...searchForm.value
      },
      // 自定义分页字段映射，未设置时将使用全局配置 tableConfig.ts 中的 paginationKey
      // paginationKey: {
      //   current: 'pageNum',
      //   size: 'pageSize'
      // },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号', fixed: 'left' }, // 序号
        {
          prop: 'tenantId',
          label: '租户ID',
          width: 120,
          fixed: 'left'
        },
        { prop: 'tenantName', label: '企业名称' },
        { prop: 'tenantShortName', label: '企业简称' },

        {
          prop: 'status',
          label: '状态',
          useSlot: true
        },
        { prop: 'contactPerson', label: '联系人姓名' },
        { prop: 'contactPhone', label: '联系人手机号' },
        { prop: 'contactEmail', width: 180, label: '联系人邮箱' },
        { prop: 'expireTime', width: 180, label: '过期时间' },
        {
          prop: 'operation',
          label: '操作',
          width: 120,
          fixed: 'right', // 固定列
          formatter: (row) =>
            h('div', [
              h(ArtButtonTable, {
                type: 'edit',
                auth: 'edit',
                onClick: () => showDialog('edit', row)
              }),
              h(ArtButtonTable, {
                type: 'delete',
                auth: 'delete',
                onClick: () => deleteClient(row)
              })
            ])
        }
      ]
    }
  })

  /**
   * 搜索处理
   * @param params 参数
   */
  const handleSearch = (params: Record<string, any>) => {
    // 搜索参数赋值
    Object.assign(searchParams, params)
    getData()
  }
  /**
   * 显示用户弹窗
   */
  const showDialog = (type: DialogType, row?: TeanntListItem): void => {
    dialogType.value = type
    dataId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }
  /**
   * 提交表单数据
   */
  const handleStatusChange = async (id: string, status: number): Promise<void> => {
    await fetchPostTenantEnableStatus({ id, status })
    getData()
  }

  /**
   * 删除用户
   */
  const deleteClient = (row: TeanntListItem) => {
    ElMessageBox.confirm(`确定要删除租户吗？`, '删除租户', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostTenantRemove(row.id)
      getData()
      ElMessage.success('删除成功')
    })
  }

  /**
   * 处理弹窗提交事件
   */
  const handleDialogSubmit = async () => {
    try {
      dialogVisible.value = false
      dataId.value = ''
      getData()
    } catch (error) {
      console.error('提交失败:', error)
    }
  }
</script>
