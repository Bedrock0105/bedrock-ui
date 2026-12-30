<template>
  <div class="slice-config-panel h-full min-h-0 flex flex-col overflow-hidden">
    <!-- 分片策略 -->
    <div class="shrink-0 px-4 pt-4 pb-3 border-b border-g-300">
      <div class="text-sm font-medium mb-3">分片策略</div>
      <ElRadioGroup v-model="localConfig.mode" class="slice-mode-group">
        <ElRadio
          v-for="item in sliceModeDict.getFormOptions(localConfig.mode)"
          :key="item.value"
          :value="item.value"
        >
          <span class="inline-flex items-center gap-1">
            {{ item.label }}
            <ElTooltip
              v-if="SLICE_MODE_TIPS[item.value as SliceModeUi]"
              :content="SLICE_MODE_TIPS[item.value as SliceModeUi]"
              placement="right"
              :show-after="200"
            >
              <ArtSvgIcon
                icon="ri:question-line"
                class="text-g-400 hover:text-g-600 text-sm"
                @click.stop
              />
            </ElTooltip>
          </span>
        </ElRadio>
      </ElRadioGroup>
    </div>

    <!-- 参数配置 -->
    <ElScrollbar v-if="showParams" class="flex-1 min-h-0">
      <div class="px-4 py-4 space-y-4">
        <div class="text-sm font-medium">参数配置</div>
        <div v-if="showChunkSize" class="param-row">
          <span class="param-label">{{ chunkSizeLabel }}</span>
          <ElInputNumber
            v-model="localConfig.chunkSize"
            :min="1"
            :step="50"
            controls-position="right"
            class="!w-full"
          />
        </div>
        <div v-if="showChunkOverlap" class="param-row">
          <span class="param-label">重叠长度</span>
          <ElInputNumber
            v-model="localConfig.chunkOverlap"
            :min="0"
            :step="10"
            controls-position="right"
            class="!w-full"
          />
        </div>
        <div v-if="localConfig.mode === 'SEMANTIC'" class="param-row">
          <span class="param-label">相似度阈值</span>
          <ElInputNumber
            v-model="localConfig.similarityThreshold"
            :min="0"
            :max="1"
            :step="0.1"
            :precision="2"
            controls-position="right"
            class="!w-full"
          />
        </div>
        <div v-if="localConfig.mode === 'DELIMITER'" class="param-row">
          <span class="param-label">分隔符</span>
          <ElInput v-model="localConfig.delimiter" placeholder="留空则默认使用双换行符（\n\n）" />
        </div>
      </div>
    </ElScrollbar>
    <div v-else class="flex-1 flex-c px-4 text-sm text-g-500"> 当前模式无需额外参数 </div>
  </div>
</template>

<script setup lang="ts">
  /** 上传向导 Step2 左侧：分片策略选择与参数配置 */
  import { useDict } from '@/utils'
  import type { SliceConfigForm, SliceModeUi } from '@/views/ai/knowledge/utils/slice-config'
  import { DEFAULT_SLICE_CONFIG, SLICE_MODE_TIPS } from '@/views/ai/knowledge/utils/slice-config'

  interface Props {
    modelValue: SliceConfigForm
  }

  interface Emits {
    (e: 'update:modelValue', value: SliceConfigForm): void
    (e: 'change', value: SliceConfigForm): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()
  const sliceModeDict = useDict('aiDocumentSliceMode')

  /** 本地分片配置（双向绑定中间层） */
  const localConfig = reactive<SliceConfigForm>({ ...DEFAULT_SLICE_CONFIG, ...props.modelValue })

  watch(
    () => props.modelValue,
    (val) => Object.assign(localConfig, val),
    { deep: true }
  )

  watch(
    localConfig,
    (val) => {
      emit('update:modelValue', { ...val })
      emit('change', { ...val })
    },
    { deep: true }
  )

  watch(
    () => localConfig.mode,
    (mode: SliceModeUi) => {
      if (mode === 'FIXED_LENGTH') localConfig.chunkSize = 800
      if (mode === 'SEMANTIC') {
        localConfig.chunkSize = 1000
        localConfig.chunkOverlap = 200
        localConfig.similarityThreshold = 0.5
      }
      if (mode === 'HIERARCHY') {
        localConfig.chunkSize = 1200
        localConfig.chunkOverlap = 200
      }
      if (mode === 'DELIMITER' || mode === 'RECURSIVE_CHAR' || mode === 'PARAGRAPH') {
        localConfig.chunkSize = 1000
        localConfig.chunkOverlap = 200
      }
    }
  )

  /** 是否需要展示参数配置区域 */
  const showParams = computed(() => localConfig.mode !== 'WHOLE_DOC')
  /** 是否展示分段长度 */
  const showChunkSize = computed(() => localConfig.mode !== 'WHOLE_DOC')
  /** 是否展示重叠长度 */
  const showChunkOverlap = computed(
    () => localConfig.mode !== 'WHOLE_DOC' && localConfig.mode !== 'FIXED_LENGTH'
  )
  const chunkSizeLabel = computed(() =>
    localConfig.mode === 'FIXED_LENGTH' ? '分段 Token 数' : '分段字符数'
  )
</script>

<style scoped>
  .slice-mode-group {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    width: 100%;
  }

  .slice-mode-group :deep(.el-radio) {
    width: 100%;
    margin-right: 0;
    height: auto;
    white-space: normal;
    padding: 6px 8px;
    border-radius: 8px;
    transition: background-color 0.2s;
  }

  .slice-mode-group :deep(.el-radio:hover) {
    background-color: var(--el-fill-color-light);
  }

  .param-row {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .param-label {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
</style>
