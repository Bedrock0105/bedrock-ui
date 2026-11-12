<!-- AI API Key 管理 -->
<!-- art-full-height 自动计算出页面剩余高度 -->
<!-- art-table-card 一个符合系统样式的 class，同时自动撑满剩余高度 -->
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
            <ElButton v-auth="'add'" @click="showDialog('add')" v-ripple>新增 API Key</ElButton>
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

      <!-- API Key 弹窗 -->
      <ApiKeyDialog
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
  import ApiKeyDialog from './modules/api-key-dialog.vue'
  import { DialogType } from '@/types'
  import {
    fetchGetAiApiKeyList,
    fetchPostAiApiKeyRemove,
    fetchPostAiApiKeyEnableStatus
  } from '@/api/ai/ai-api-key'
  import { useDict } from '@/utils'

  // 字典相关
  const statusDict = useDict('status')
  const platformDict = useDict('aiPlatform')

  defineOptions({ name: 'AiApiKey' })

  type AiApiKeyListItem = Api.AiApiKeyManage.AiApiKeyListItem

  // 弹窗相关
  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const dataId = ref<string>('')

  // 搜索表单
  const searchForm = ref({
    keyName: undefined,
    platform: undefined,
    status: undefined
  })

  const formItems = computed(() => [
    { label: '名称', key: 'keyName', type: 'input', props: { clearable: true } },
    {
      label: '厂商平台',
      key: 'platform',
      type: 'select',
      props: { clearable: true, options: platformDict.getAll() }
    },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      props: { clearable: true, options: statusDict.getAll() }
    }
  ])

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
      apiFn: fetchGetAiApiKeyList,
      apiParams: { current: 1, size: 20, ...searchForm.value },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' },
        { prop: 'keyName', label: '名称', width: 120 },
        {
          prop: 'platform',
          label: '厂商平台',
          width: 200,
          formatter: (row) => platformDict.getLabel(row.platform) || row.platform
        },
        { prop: 'baseUrl', label: 'Base URL', minWidth: 180 },
        // { prop: 'apiPath', label: 'API PATH', minWidth: 160 },
        { prop: 'status', label: '状态', useSlot: true, width: 100 },
        { prop: 'remark', label: '描述', minWidth: 160 },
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
                onClick: () => deleteApiKey(row)
              })
            ])
        }
      ]
    }
  })

  /**
   * 搜索处理
   */
  const handleSearch = () => {
    // 搜索参数赋值
    Object.assign(searchParams, searchForm.value)
    getData()
  }

  /**
   * 启用禁用状态切换
   */
  const handleStatusChange = async (id: string, status: number) => {
    await fetchPostAiApiKeyEnableStatus({ id, status })
    getData()
  }

  /**
   * 显示 API Key 弹窗
   */
  const showDialog = (type: DialogType, row?: AiApiKeyListItem) => {
    dialogType.value = type
    dataId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  /**
   * 删除 API Key 配置
   */
  const deleteApiKey = (row: AiApiKeyListItem) => {
    ElMessageBox.confirm(`确定要删除 API Key「${row.keyName}」吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostAiApiKeyRemove(row.id)
      getData()
      ElMessage.success('删除成功')
    })
  }

  /**
   * 处理弹窗提交事件
   */
  const handleDialogSubmit = () => {
    dialogVisible.value = false
    dataId.value = ''
    getData()
  }
</script>
