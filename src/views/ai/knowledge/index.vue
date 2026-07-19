<!-- 知识库管理 -->
<template>
  <div class="art-full-height">
    <ArtSearchBar
      v-model="searchForm"
      :items="formItems"
      labelWidth="110px"
      :showExpand="false"
      @reset="resetSearchParams"
      @search="handleSearch"
    />
    <ElCard class="art-table-card" shadow="never">
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton v-auth="'add'" @click="showDialog('add')" v-ripple>新增知识库</ElButton>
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

      <KnowledgeDialog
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
  import KnowledgeDialog from './modules/knowledge-dialog.vue'
  import { DialogType } from '@/types'
  import {
    fetchGetAiKnowledgeList,
    fetchPostAiKnowledgeRemove,
    fetchPostAiKnowledgeEnableStatus
  } from '@/api/ai/ai-knowledge'
  import { useDict } from '@/utils'

  const statusDict = useDict('status')

  defineOptions({ name: 'AiKnowledge' })

  type AiKnowledgeListItem = Api.AiKnowledgeManage.AiKnowledgeListItem

  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const dataId = ref<string>('')

  const searchForm = ref({
    knowledgeName: undefined,
    status: undefined
  })

  const formItems = computed(() => [
    { label: '知识库名称', key: 'knowledgeName', type: 'input', props: { clearable: true } },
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
      apiFn: fetchGetAiKnowledgeList,
      apiParams: { current: 1, size: 20, ...searchForm.value },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' },
        { prop: 'knowledgeName', label: '知识库名称', width: 160 },
        { prop: 'remark', label: '描述', minWidth: 140 },
        { prop: 'embeddingModelName', label: '向量模型', width: 140 },
        { prop: 'vectorDbName', label: '向量库', width: 140 },
        { prop: 'status', label: '状态', useSlot: true, width: 100 },
        {
          prop: 'operation',
          label: '操作',
          width: 220,
          fixed: 'right',
          formatter: (row) =>
            h('div', [
              h(ArtButtonTable, {
                icon: 'ri:file-list-3-line',
                iconClass: 'bg-info/12 text-info',
                auth: 'doc',
                onClick: () => goDocPage(row.id)
              }),
              h(ArtButtonTable, {
                icon: 'ri:search-eye-line',
                iconClass: 'bg-success/12 text-success',
                auth: 'search',
                onClick: () => goSearchPage(row.id)
              }),
              h(ArtButtonTable, {
                type: 'edit',
                auth: 'edit',
                onClick: () => showDialog('edit', row)
              }),
              h(ArtButtonTable, {
                type: 'delete',
                auth: 'delete',
                onClick: () => deleteKnowledge(row)
              })
            ])
        }
      ]
    }
  })

  const router = useRouter()

  const goDocPage = (id: string) => {
    router.push({ name: 'AiKnowledgeDoc', params: { knowledgeId: id } })
  }

  const goSearchPage = (id: string) => {
    router.push({ name: 'AiKnowledgeSearch', params: { knowledgeId: id } })
  }

  const handleSearch = () => {
    Object.assign(searchParams, searchForm.value)
    getData()
  }

  const handleStatusChange = async (id: string, status: number) => {
    await fetchPostAiKnowledgeEnableStatus({ id, status })
    getData()
  }

  const showDialog = (type: DialogType, row?: AiKnowledgeListItem) => {
    dialogType.value = type
    dataId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  const deleteKnowledge = (row: AiKnowledgeListItem) => {
    ElMessageBox.confirm(`确定要删除知识库「${row.knowledgeName}」吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostAiKnowledgeRemove(row.id)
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
