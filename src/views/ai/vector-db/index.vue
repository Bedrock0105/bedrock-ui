<!-- 向量数据库管理 -->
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
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton v-auth="'add'" @click="showDialog('add')" v-ripple>新增向量库</ElButton>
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

      <VectorDbDialog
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
  import VectorDbDialog from './modules/vector-db-dialog.vue'
  import { DialogType } from '@/types'
  import {
    fetchGetAiVectorDbList,
    fetchPostAiVectorDbRemove,
    fetchPostAiVectorDbEnableStatus
  } from '@/api/ai/ai-vector-db'
  import { useDict } from '@/utils'

  const statusDict = useDict('status')
  const vectorDbTypeDict = useDict('aiVectorDbType')

  defineOptions({ name: 'AiVectorDb' })

  type AiVectorDbListItem = Api.AiVectorDbManage.AiVectorDbListItem

  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const dataId = ref<string>('')

  const searchForm = ref({
    dbName: undefined,
    vectorDbType: undefined,
    status: undefined
  })

  const formItems = computed(() => [
    { label: '配置名称', key: 'dbName', type: 'input', props: { clearable: true } },
    {
      label: '类型',
      key: 'vectorDbType',
      type: 'select',
      props: { clearable: true, options: vectorDbTypeDict.getAll() }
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
      apiFn: fetchGetAiVectorDbList,
      apiParams: { current: 1, size: 20, ...searchForm.value },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' },
        { prop: 'dbName', label: '配置名称', width: 160 },
        {
          prop: 'vectorDbType',
          label: '向量库类型',
          width: 140,
          formatter: (row) =>
            h(ElTag, { type: vectorDbTypeDict.getTagType(row.vectorDbType) }, () =>
              vectorDbTypeDict.getLabel(row.vectorDbType)
            )
        },
        {
          prop: 'host',
          label: '连接地址',
          minWidth: 180,
          formatter: (row) => {
            if (row.vectorDbType === 'SIMPLE') {
              return row.databaseName || '默认本地目录'
            }
            return row.port ? `${row.host}:${row.port}` : row.host
          }
        },
        { prop: 'databaseName', label: '库/索引/目录', width: 140 },
        {
          prop: 'collectionName',
          label: '集合/前缀',
          width: 130,
          formatter: (row) => (row.vectorDbType === 'SIMPLE' ? '-' : row.collectionName || '-')
        },
        { prop: 'embeddingDimension', label: '向量维度', width: 100 },
        { prop: 'status', label: '状态', useSlot: true, width: 100 },
        { prop: 'remark', label: '描述', minWidth: 120 },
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
                onClick: () => deleteVectorDb(row)
              })
            ])
        }
      ]
    }
  })

  const handleSearch = () => {
    Object.assign(searchParams, searchForm.value)
    getData()
  }

  const handleStatusChange = async (id: string, status: number) => {
    await fetchPostAiVectorDbEnableStatus({ id, status })
    getData()
  }

  const showDialog = (type: DialogType, row?: AiVectorDbListItem) => {
    dialogType.value = type
    dataId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  const deleteVectorDb = (row: AiVectorDbListItem) => {
    ElMessageBox.confirm(`确定要删除向量库「${row.dbName}」吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostAiVectorDbRemove(row.id)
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
