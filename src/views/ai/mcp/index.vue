<!--
  AI MCP 管理页
  - 列表 / 启停 / CRUD；启用后才会注册到后端 McpManager
  - 新增默认禁用；name 创建后不可改（对话侧用 id，业务展示用 name）
-->
<template>
  <div class="art-full-height">
    <!-- 按名称、传输类型、启停状态筛选 -->
    <ArtSearchBar
      v-model="searchForm"
      :items="formItems"
      :showExpand="false"
      @reset="resetSearchParams"
      @search="handleSearch"
    />
    <ElCard class="art-table-card" shadow="never">
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton v-auth="'add'" @click="showDialog('add')" v-ripple>新增 MCP</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
        <!-- 启用 → register；禁用 → unregister -->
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

      <McpDialog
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
  import McpDialog from './modules/mcp-dialog.vue'
  import { DialogType } from '@/types'
  import {
    fetchGetAiMcpList,
    fetchPostAiMcpRemove,
    fetchPostAiMcpEnableStatus
  } from '@/api/ai/ai-mcp'
  import { useDict } from '@/utils'

  const statusDict = useDict('status')
  /** SSE / STREAMABLE_HTTP / STDIO */
  const transportDict = useDict('aiMcpTransportType')

  defineOptions({ name: 'AiMcp' })

  type AiMcpListItem = Api.AiMcpManage.AiMcpListItem

  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const dataId = ref<string>('')

  const searchForm = ref({
    name: undefined,
    type: undefined,
    status: undefined
  })

  const formItems = computed(() => [
    { label: '名称', key: 'name', type: 'input', props: { clearable: true } },
    {
      label: '传输类型',
      key: 'type',
      type: 'select',
      props: { clearable: true, options: transportDict.getAll() }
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
    core: {
      apiFn: fetchGetAiMcpList,
      apiParams: { current: 1, size: 20, ...searchForm.value },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' },
        { prop: 'name', label: '名称', width: 180 },
        {
          prop: 'type',
          label: '传输类型',
          width: 160,
          formatter: (row) => transportDict.getLabel(row.type) || row.type
        },
        { prop: 'url', label: 'URL', minWidth: 200 },
        { prop: 'status', label: '状态', useSlot: true, width: 100 },
        { prop: 'remark', label: '描述', minWidth: 160 },
        {
          prop: 'operation',
          label: '操作',
          width: 120,
          fixed: 'right',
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
                onClick: () => deleteMcp(row)
              })
            ])
        }
      ]
    }
  })

  /** 将搜索条件写回表格查询参数并刷新 */
  const handleSearch = () => {
    Object.assign(searchParams, searchForm.value)
    getData()
  }

  /** 启停：后端同步 register / unregister */
  const handleStatusChange = async (id: string, status: number) => {
    await fetchPostAiMcpEnableStatus({ id, status })
    getData()
  }

  const showDialog = (type: DialogType, row?: AiMcpListItem) => {
    dialogType.value = type
    dataId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  /** 删除前先 unregister，再逻辑删除 */
  const deleteMcp = (row: AiMcpListItem) => {
    ElMessageBox.confirm(`确定要删除 MCP「${row.name}」吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostAiMcpRemove(row.id)
      getData()
      ElMessage.success('删除成功')
    })
  }

  const handleDialogSubmit = () => {
    dialogVisible.value = false
    dataId.value = ''
    getData()
  }
</script>
