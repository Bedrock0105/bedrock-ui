<!--
  管理端：租户内全员聊天会话列表（只读）
  - 详情抽屉展示会话元数据 + 历史消息
-->
<template>
  <div class="art-full-height">
    <ArtSearchBar
      v-model="searchForm"
      :items="formItems"
      :showExpand="false"
      @reset="resetSearchParams"
      @search="handleSearch"
    />
    <ElCard class="art-table-card" shadow="never">
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData" />

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      />

      <ChatHistoryDialog v-model:visible="dialogVisible" :dataId="dataId" />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import { useDict } from '@/utils'
  import ChatHistoryDialog from './modules/chat-history-dialog.vue'
  import { fetchGetAiChatRecordAdminListPage } from '@/api/ai/ai-chat'

  defineOptions({ name: 'AiChatHistory' })

  type AiChatRecordListItem = Api.AiChatHistoryManage.AiChatRecordAdminListItem

  const chatTypeDict = useDict('aiChatType')

  const dialogVisible = ref(false)
  const dataId = ref<string>('')

  const searchForm = ref({
    title: undefined as string | undefined,
    nickname: undefined as string | undefined,
    chatType: undefined as string | undefined,
    daterange: undefined as string[] | undefined
  })

  const formItems = computed(() => [
    { label: '会话标题', key: 'title', type: 'input', props: { clearable: true } },
    {
      label: '用户',
      key: 'nickname',
      type: 'input',
      props: { clearable: true, placeholder: '昵称/用户名' }
    },
    {
      label: '会话类型',
      key: 'chatType',
      type: 'select',
      props: {
        clearable: true,
        options: chatTypeDict.getAll()
      }
    },
    {
      label: '更新时间',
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
      apiFn: fetchGetAiChatRecordAdminListPage,
      apiParams: { current: 1, size: 20, ...searchForm.value },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' },
        { prop: 'title', label: '会话标题', minWidth: 180 },
        {
          prop: 'chatType',
          label: '会话类型',
          width: 120,
          formatter: (row) => {
            const chatType = (row as AiChatRecordListItem).chatType
            return h(
              ElTag,
              { type: chatTypeDict.getTagType(chatType) },
              () => chatTypeDict.getLabel(chatType) || chatType || '-'
            )
          }
        },
        {
          prop: 'nickname',
          label: '用户',
          width: 140,
          formatter: (row: AiChatRecordListItem) => row.nickname || row.userId || '-'
        },
        { prop: 'modelName', label: '模型', width: 140 },
        { prop: 'roleName', label: '角色', width: 120 },
        { prop: 'totalTokens', label: '总 Token', width: 100 },
        { prop: 'updateTime', label: '更新时间', minWidth: 160 },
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

  const handleSearch = () => {
    const { daterange, ...filters } = searchForm.value
    const [startTime, endTime] = Array.isArray(daterange) ? daterange : [undefined, undefined]
    Object.assign(searchParams, { ...filters, startTime, endTime })
    getData()
  }

  const showDialog = (row: AiChatRecordListItem) => {
    dataId.value = row.id
    nextTick(() => {
      dialogVisible.value = true
    })
  }
</script>
