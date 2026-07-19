<!-- AI 模型管理 -->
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
            <ElButton v-auth="'add'" @click="showDialog('add')" v-ripple>新增模型</ElButton>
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

      <!-- 模型弹窗 -->
      <ModelDialog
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
  import ModelDialog from './modules/model-dialog.vue'
  import { DialogType } from '@/types'
  import {
    fetchGetAiModelList,
    fetchPostAiModelRemove,
    fetchPostAiModelEnableStatus
  } from '@/api/ai/ai-model'
  import { useDict } from '@/utils'

  // 字典相关
  const statusDict = useDict('status')
  const modelTypeDict = useDict('aiModelType')
  const platformDict = useDict('aiPlatform')

  defineOptions({ name: 'AiModel' })

  type AiModelListItem = Api.AiModelManage.AiModelListItem

  // 弹窗相关
  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const dataId = ref<string>('')

  // 搜索表单
  const searchForm = ref({
    modelName: undefined,
    model: undefined,
    platform: undefined,
    modelType: undefined,
    status: undefined
  })

  const formItems = computed(() => [
    { label: '模型名称', key: 'modelName', type: 'input', props: { clearable: true } },
    { label: '模型标识', key: 'model', type: 'input', props: { clearable: true } },
    {
      label: '厂商平台',
      key: 'platform',
      type: 'select',
      props: { clearable: true, options: platformDict.getAll() }
    },
    {
      label: '模型类型',
      key: 'modelType',
      type: 'select',
      props: { clearable: true, options: modelTypeDict.getAll() }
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
      apiFn: fetchGetAiModelList,
      apiParams: { current: 1, size: 20, ...searchForm.value },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' },
        { prop: 'modelName', label: '模型名称', width: 160 },
        { prop: 'model', label: '模型标识', width: 160 },
        { prop: 'apiKeyName', label: 'API Key', width: 140 },
        {
          prop: 'platform',
          label: '厂商平台',
          formatter: (row) => platformDict.getLabel(row.platform) || row.platform
        },
        {
          prop: 'modelType',
          label: '模型类型',
          formatter: (row) =>
            h(ElTag, { type: modelTypeDict.getTagType(row.modelType) }, () =>
              modelTypeDict.getLabel(row.modelType)
            )
        },
        {
          prop: 'supportMultimodal',
          label: '多模态',
          width: 90,
          formatter: (row) =>
            row.modelType === 'CHAT'
              ? row.supportMultimodal === 1
                ? h(ElTag, { type: 'success' }, () => '支持')
                : h(ElTag, { type: 'info' }, () => '否')
              : h('span', '-')
        },
        // { prop: 'temperature', label: '温度', width: 80 },
        // { prop: 'maxTokens', label: 'Max Tokens', width: 110 },
        // { prop: 'maxMessages', label: '最大消息数', width: 110 },
        // { prop: 'sortOrder', label: '排序', width: 80 },
        {
          prop: 'isDefault',
          label: '默认',
          width: 80,
          formatter: (row) =>
            row.isDefault === 1 ? h(ElTag, { type: 'success' }, () => '是') : h('span', '-')
        },
        { prop: 'status', label: '状态', useSlot: true, width: 100 },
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
                onClick: () => deleteModel(row)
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
    await fetchPostAiModelEnableStatus({ id, status })
    getData()
  }

  /**
   * 显示模型弹窗
   */
  const showDialog = (type: DialogType, row?: AiModelListItem) => {
    dialogType.value = type
    dataId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  /**
   * 删除 AI 模型
   */
  const deleteModel = (row: AiModelListItem) => {
    ElMessageBox.confirm(`确定要删除模型「${row.modelName}」吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostAiModelRemove(row.id)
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
