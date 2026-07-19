<template>
  <ElDialog
    v-model="dialogVisible"
    title="选择知识库"
    width="720px"
    align-center
    class="knowledge-select-dialog"
    @closed="handleClosed"
  >
    <!-- 弹窗头部说明 -->
    <div class="kb-select-header">
      <div class="kb-select-header__info">
        <ArtSvgIcon icon="ri:book-2-line" class="kb-select-header__icon" />
        <div>
          <div class="kb-select-header__title">选择知识库</div>
          <div class="kb-select-header__desc">为 AI 助手注入领域知识，支持多选组合检索</div>
        </div>
      </div>
    </div>

    <!-- 工具栏：已选数量 + 搜索 -->
    <div class="kb-select-toolbar">
      <div class="kb-select-toolbar__count">
        <span class="kb-select-toolbar__dot" />
        已选择 {{ selectedItems.length }} 个知识库
      </div>
      <ElInput
        v-model="keyword"
        placeholder="搜索 name"
        prefix-icon="Search"
        clearable
        class="kb-select-toolbar__search"
      />
    </div>

    <!-- 知识库卡片网格 -->
    <ElScrollbar max-height="420px" v-loading="loading">
      <div v-if="filteredList.length > 0" class="kb-select-grid">
        <div
          v-for="item in filteredList"
          :key="item.id"
          class="kb-select-card"
          :class="{ 'is-selected': isSelected(item.id) }"
          @click="toggleSelect(item)"
        >
          <div class="kb-select-card__main">
            <div class="kb-select-card__content">
              <div class="kb-select-card__name">{{ item.knowledgeName }}</div>
              <div class="kb-select-card__remark">{{ item.remark || '暂无描述' }}</div>
              <div v-if="item.createTime" class="kb-select-card__time">{{ item.createTime }}</div>
            </div>
            <div class="kb-select-card__icon-wrap">
              <ArtSvgIcon icon="ri:database-2-line" class="kb-select-card__icon" />
            </div>
          </div>

          <!-- 选中后展示相似度与 TopK 配置 -->
          <div v-if="isSelected(item.id)" class="kb-select-card__params" @click.stop>
            <div class="kb-select-card__param">
              <span class="kb-select-card__param-label">相似度</span>
              <ElInputNumber
                :model-value="getSelectedItem(item.id)?.similarity"
                :min="0"
                :max="1"
                :step="0.1"
                :precision="2"
                size="small"
                controls-position="right"
                @update:model-value="(val) => updateParam(item.id, 'similarity', val)"
              />
            </div>
            <div class="kb-select-card__param">
              <span class="kb-select-card__param-label">TopK</span>
              <ElInputNumber
                :model-value="getSelectedItem(item.id)?.topK"
                :min="1"
                :max="100"
                :step="1"
                size="small"
                controls-position="right"
                @update:model-value="(val) => updateParam(item.id, 'topK', val)"
              />
            </div>
          </div>
        </div>
      </div>
      <ElEmpty v-else description="暂无可用知识库" />
    </ElScrollbar>

    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ArtButtonDebounce type="primary" @click="handleConfirm">确定</ArtButtonDebounce>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { fetchGetAiKnowledgeSelectList } from '@/api/ai/ai-knowledge'
  import { validateKnowledgeConfig } from '../utils/knowledge-config'

  type KnowledgeConfigItem = Api.AiKnowledgeManage.AiKnowledgeConfigItem
  type KnowledgeListItem = Api.AiKnowledgeManage.AiKnowledgeListItem

  interface Props {
    visible: boolean
    /** 已选知识库配置（含相似度、TopK） */
    modelValue?: KnowledgeConfigItem[]
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'update:modelValue', value: KnowledgeConfigItem[]): void
    (e: 'confirm', value: KnowledgeConfigItem[]): void
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: () => []
  })
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const loading = ref(false)
  const keyword = ref('')
  const knowledgeList = ref<KnowledgeListItem[]>([])
  /** 弹窗内临时选中状态，确认后才同步到外部 */
  const selectedItems = ref<KnowledgeConfigItem[]>([])

  /** 按名称过滤知识库列表 */
  const filteredList = computed(() => {
    const key = keyword.value.trim().toLowerCase()
    if (!key) return knowledgeList.value
    return knowledgeList.value.filter((item) => item.knowledgeName.toLowerCase().includes(key))
  })

  /** 判断知识库是否已选中 */
  const isSelected = (id: string) => selectedItems.value.some((item) => item.id === id)

  /** 获取已选知识库配置项 */
  const getSelectedItem = (id: string) => selectedItems.value.find((item) => item.id === id)

  /** 加载启用状态的知识库列表 */
  const loadKnowledgeList = async () => {
    loading.value = true
    try {
      knowledgeList.value = await fetchGetAiKnowledgeSelectList({ status: 1 })
    } finally {
      loading.value = false
    }
  }

  /** 打开弹窗时同步外部已选配置 */
  const syncSelectedItems = () => {
    selectedItems.value = props.modelValue.map((item) => ({ ...item }))
  }

  watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        keyword.value = ''
        syncSelectedItems()
        loadKnowledgeList()
      }
    }
  )

  /** 切换知识库选中状态 */
  const toggleSelect = (item: KnowledgeListItem) => {
    const index = selectedItems.value.findIndex((s) => s.id === item.id)
    if (index >= 0) {
      selectedItems.value.splice(index, 1)
      return
    }
    // 新选中时设置默认检索参数
    selectedItems.value.push({
      id: item.id,
      knowledgeName: item.knowledgeName,
      remark: item.remark,
      createTime: item.createTime,
      similarity: 0.7,
      topK: 5
    })
  }

  /** 更新已选知识库的相似度或 TopK */
  const updateParam = (id: string, field: 'similarity' | 'topK', value?: number) => {
    const target = selectedItems.value.find((item) => item.id === id)
    if (target) {
      target[field] = value
    }
  }

  /** 确认选择，校验相似度与 TopK 必填 */
  const handleConfirm = () => {
    const error = validateKnowledgeConfig(selectedItems.value)
    if (error) {
      ElMessage.warning(error)
      return
    }
    const result = selectedItems.value.map((item) => ({ ...item }))
    emit('update:modelValue', result)
    emit('confirm', result)
    dialogVisible.value = false
  }

  const handleClosed = () => {
    keyword.value = ''
  }
</script>

<style scoped>
  .kb-select-header {
    margin-bottom: 16px;
  }

  .kb-select-header__info {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  .kb-select-header__icon {
    font-size: 28px;
    color: var(--el-color-primary);
    margin-top: 2px;
  }

  .kb-select-header__title {
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .kb-select-header__desc {
    margin-top: 4px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .kb-select-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
  }

  .kb-select-toolbar__count {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--el-color-primary);
    white-space: nowrap;
  }

  .kb-select-toolbar__dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--el-color-primary);
  }

  .kb-select-toolbar__search {
    width: 220px;
  }

  .kb-select-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    padding: 2px;
  }

  .kb-select-card {
    border: 1px solid var(--el-border-color-light);
    border-radius: 10px;
    padding: 14px;
    cursor: pointer;
    transition:
      border-color 0.2s,
      box-shadow 0.2s;
    background: var(--el-bg-color);
  }

  .kb-select-card:hover {
    border-color: var(--el-color-primary-light-5);
  }

  .kb-select-card.is-selected {
    border-color: var(--el-color-primary);
    box-shadow: 0 0 0 1px var(--el-color-primary-light-7);
  }

  .kb-select-card__main {
    display: flex;
    justify-content: space-between;
    gap: 10px;
  }

  .kb-select-card__content {
    flex: 1;
    min-width: 0;
  }

  .kb-select-card__name {
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    margin-bottom: 4px;
  }

  .kb-select-card__remark {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .kb-select-card__time {
    display: inline-block;
    margin-top: 8px;
    padding: 2px 8px;
    font-size: 11px;
    color: var(--el-text-color-secondary);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 4px;
  }

  .kb-select-card__icon-wrap {
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--el-color-primary-light-9);
    border-radius: 8px;
  }

  .kb-select-card__icon {
    font-size: 24px;
    color: var(--el-color-primary);
  }

  .kb-select-card__params {
    display: flex;
    gap: 12px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px dashed var(--el-border-color-lighter);
  }

  .kb-select-card__param {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .kb-select-card__param-label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .kb-select-card__param :deep(.el-input-number) {
    width: 100%;
  }
</style>

<style>
  .knowledge-select-dialog .el-dialog__header {
    display: none;
  }
</style>
