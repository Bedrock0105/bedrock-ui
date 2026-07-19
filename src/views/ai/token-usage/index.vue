<!-- AI Token 用量管理：只读列表 + 详情查看 -->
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
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData" />

      <!-- 用量明细表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      />

      <!-- 详情弹窗 -->
      <TokenUsageDialog v-model:visible="dialogVisible" :dataId="dataId" />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import TokenUsageDialog from './modules/token-usage-dialog.vue'
  import { fetchGetAiTokenUsageList } from '@/api/ai/ai-token-usage'
  import { useDict } from '@/utils'

  defineOptions({ name: 'AiTokenUsage' })

  // 厂商平台字典
  const platformDict = useDict('aiPlatform')

  type AiTokenUsageListItem = Api.AiTokenUsageManage.AiTokenUsageListItem

  // 详情弹窗
  const dialogVisible = ref(false)
  const dataId = ref<string>('')

  /** 用量来源选项（与后端 TokenUsageSource 枚举对应） */
  const usageSourceOptions = [
    { label: '模型上报', value: 'MODEL_REPORTED' },
    { label: '本地估算', value: 'LOCAL_ESTIMATED' }
  ]

  // 搜索表单
  const searchForm = ref({
    model: undefined,
    apiKeyName: undefined,
    platform: undefined,
    usageSource: undefined,
    daterange: undefined
  })

  const formItems = computed(() => [
    { label: '模型标识', key: 'model', type: 'input', props: { clearable: true } },
    { label: 'API Key', key: 'apiKeyName', type: 'input', props: { clearable: true } },
    {
      label: '厂商平台',
      key: 'platform',
      type: 'select',
      props: { clearable: true, options: platformDict.getAll() }
    },
    {
      label: '数据来源',
      key: 'usageSource',
      type: 'select',
      props: { clearable: true, options: usageSourceOptions }
    },
    {
      label: '记录时间',
      key: 'daterange',
      type: 'datetime',
      props: {
        type: 'datetimerange',
        style: { width: '100%' },
        valueFormat: 'YYYY-MM-DD HH:mm:ss'
      }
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
    core: {
      apiFn: fetchGetAiTokenUsageList,
      apiParams: { current: 1, size: 20, ...searchForm.value },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' },
        { prop: 'model', label: '模型标识', minWidth: 120 },
        { prop: 'apiKeyName', label: 'API Key', minWidth: 120 },
        { prop: 'totalTokens', label: '总 Token', width: 100 },
        {
          prop: 'usageSource',
          label: '来源',
          width: 100,
          formatter: (row) =>
            usageSourceOptions.find((item) => item.value === row.usageSource)?.label ||
            row.usageSource
        },
        {
          prop: 'stream',
          label: '流式',
          width: 70,
          formatter: (row) => (row.stream ? '是' : '否')
        },
        { prop: 'totalLatencyMs', label: '耗时(ms)', width: 90 },
        {
          prop: 'platform',
          label: '平台',
          width: 120,
          formatter: (row) => platformDict.getLabel(row.platform)
        },
        { prop: 'createTime', label: '记录时间', minWidth: 160 },
        {
          prop: 'operation',
          label: '操作',
          width: 80,
          fixed: 'right',
          formatter: (row) =>
            h('div', [
              h(ArtButtonTable, {
                type: 'view',
                auth: 'view',
                onClick: () => showDialog(row)
              })
            ])
        }
      ]
    }
  })

  /**
   * 搜索：将日期区间 daterange 拆分为 startTime / endTime
   */
  const handleSearch = () => {
    const { daterange, ...filters } = searchForm.value
    const [startTime, endTime] = Array.isArray(daterange) ? daterange : [undefined, undefined]
    Object.assign(searchParams, { ...filters, startTime, endTime })
    getData()
  }

  /** 打开详情弹窗 */
  const showDialog = (row: AiTokenUsageListItem) => {
    dataId.value = row.id
    nextTick(() => {
      dialogVisible.value = true
    })
  }
</script>
