<!-- 知识库召回测试：左侧查询参数 + 右侧命中分片 -->
<template>
  <div class="page-content flex flex-col !p-0 h-full min-h-0 recall-lab">
    <div class="flex-cb px-4 py-3 border-b border-g-300 shrink-0">
      <div class="flex-c min-w-0">
        <ElButton link type="primary" @click="handleBack">
          <ArtSvgIcon icon="ri:arrow-left-line" class="mr-1" />
          返回
        </ElButton>
        <div class="ml-2 min-w-0">
          <div class="text-base font-medium truncate">召回测试</div>
          <div class="text-xs text-g-500 truncate mt-0.5">
            {{ knowledgeName || '知识库' }}
            <template v-if="knowledgeRemark"> · {{ knowledgeRemark }}</template>
          </div>
        </div>
      </div>
      <div class="text-xs text-g-500 shrink-0 hidden sm:block"
        >验证向量检索效果 · 不写入业务对话</div
      >
    </div>

    <div class="flex-1 min-h-0 flex max-md:flex-col">
      <!-- 左侧：查询面板 -->
      <aside
        class="recall-aside box-border w-[320px] shrink-0 h-full border-r border-g-300 flex flex-col min-h-0 max-md:w-full max-md:h-auto max-md:border-r-0 max-md:border-b"
      >
        <div class="px-4 pt-4 pb-2 shrink-0">
          <div class="recall-eyebrow">QUERY</div>
          <div class="text-sm font-medium mt-1">测试问句</div>
        </div>
        <div class="px-4 pb-3 shrink-0">
          <ElInput
            v-model="query"
            type="textarea"
            :rows="5"
            resize="none"
            placeholder="输入一段与知识库内容相关的问题，例如：退款流程是怎样的？"
            class="recall-query"
          />
        </div>

        <div class="px-4 pb-2 shrink-0">
          <div class="recall-eyebrow">PARAMS</div>
          <div class="text-sm font-medium mt-1 mb-3">检索参数</div>
          <div class="space-y-4">
            <div>
              <div class="flex-cb text-xs text-g-500 mb-1">
                <span>相似度阈值</span>
                <span class="font-mono text-g-700">{{ similarity.toFixed(2) }}</span>
              </div>
              <ElSlider v-model="similarity" :min="0" :max="1" :step="0.01" :show-tooltip="false" />
            </div>
            <div>
              <div class="flex-cb text-xs text-g-500 mb-1">
                <span>TopK</span>
                <span class="font-mono text-g-700">{{ topK }}</span>
              </div>
              <ElSlider v-model="topK" :min="1" :max="20" :step="1" :show-tooltip="false" />
            </div>
          </div>
        </div>

        <div class="mt-auto px-4 py-4 border-t border-g-300 shrink-0 space-y-2">
          <ArtButtonDebounce
            type="primary"
            class="!w-full"
            :disabled="!canSearch"
            :on-click="handleSearch"
          >
            <ArtSvgIcon icon="ri:search-eye-line" class="mr-1" />
            开始召回
          </ArtButtonDebounce>
          <ElButton
            class="w-full"
            :disabled="!hasSearched && results.length === 0"
            @click="resetResults"
          >
            清空结果
          </ElButton>
        </div>
      </aside>

      <!-- 右侧：结果 -->
      <section class="flex-1 min-w-0 min-h-0 flex flex-col bg-[var(--el-bg-color)]">
        <div class="flex-cb px-5 py-3 border-b border-g-300 shrink-0">
          <div>
            <div class="text-sm font-medium">召回结果</div>
            <div class="text-xs text-g-500 mt-0.5">
              <template v-if="hasSearched">命中 {{ results.length }} 条分片</template>
              <template v-else>提交问句后，按相似度展示命中分片</template>
            </div>
          </div>
          <ElTag v-if="hasSearched" size="small" type="info" effect="plain">
            similarity ≥ {{ lastSimilarity.toFixed(2) }} · topK {{ lastTopK }}
          </ElTag>
        </div>

        <ElScrollbar v-loading="searching" class="flex-1 min-h-0">
          <div v-if="results.length" class="p-5 space-y-3">
            <article
              v-for="(item, index) in results"
              :key="item.id || index"
              class="recall-card group"
            >
              <header class="flex items-start gap-3 mb-2">
                <div class="recall-rank">{{ index + 1 }}</div>
                <div class="flex-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-sm font-medium">分片命中</span>
                    <ElTag v-if="getScore(item) != null" size="small" type="success" effect="plain">
                      score {{ formatScore(getScore(item)!) }}
                    </ElTag>
                    <ElTag v-if="getMeta(item, 'docId')" size="small" effect="plain">
                      doc {{ getMeta(item, 'docId') }}
                    </ElTag>
                    <ElTag v-if="getMeta(item, 'chunkId')" size="small" effect="plain">
                      chunk {{ getMeta(item, 'chunkId') }}
                    </ElTag>
                  </div>
                </div>
              </header>
              <div class="recall-body">{{ getText(item) || '（空内容）' }}</div>
            </article>
          </div>

          <div v-else class="h-full min-h-[280px] flex-c flex-col text-center px-6 py-16">
            <div class="recall-empty-icon mb-4">
              <ArtSvgIcon icon="ri:radar-line" class="text-3xl" />
            </div>
            <div class="text-sm font-medium text-g-700">
              {{ hasSearched ? '未召回到分片' : '等待一次检索' }}
            </div>
            <div class="text-xs text-g-500 mt-2 max-w-sm leading-relaxed">
              {{
                hasSearched
                  ? '可尝试降低相似度阈值，或检查知识库分片是否已向量化入库'
                  : '在左侧输入问句并调整 similarity / TopK，结果会按相关度排列在这里'
              }}
            </div>
          </div>
        </ElScrollbar>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
  /**
   * 知识库召回测试页
   * 独立于对话流程，直接调用向量检索接口验证召回效果
   */
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { fetchGetAiKnowledgeDetail } from '@/api/ai/ai-knowledge'
  import { fetchPostAiKnowledgeChunkSearch } from '@/api/ai/ai-knowledge-chunk'
  import { getSeparateDocText } from '@/views/ai/knowledge/utils/slice-config'

  defineOptions({ name: 'AiKnowledgeSearch' })

  const route = useRoute()
  const router = useRouter()

  const knowledgeId = computed(() => String(route.params.knowledgeId || ''))
  const knowledgeName = ref('')
  const knowledgeRemark = ref('')

  const query = ref('')
  const similarity = ref(0.6)
  const topK = ref(4)
  const searching = ref(false)
  const hasSearched = ref(false)
  const lastSimilarity = ref(0.6)
  const lastTopK = ref(4)
  const results = ref<Api.AiKnowledgeChunkManage.AiKnowledgeChunkSearchResult[]>([])

  const canSearch = computed(() => query.value.trim().length > 0 && !searching.value)

  const handleBack = () => router.push({ name: 'aiKnowledge' })

  const loadKnowledge = async () => {
    const detail = await fetchGetAiKnowledgeDetail(knowledgeId.value)
    knowledgeName.value = detail.knowledgeName || ''
    knowledgeRemark.value = detail.remark || ''
  }

  const getText = (item: Api.AiKnowledgeChunkManage.AiKnowledgeChunkSearchResult) =>
    getSeparateDocText(item)

  const getMeta = (item: Api.AiKnowledgeChunkManage.AiKnowledgeChunkSearchResult, key: string) => {
    const value = item.metadata?.[key]
    return value == null ? '' : String(value)
  }

  const getScore = (item: Api.AiKnowledgeChunkManage.AiKnowledgeChunkSearchResult) => {
    if (typeof item.score === 'number') return item.score
    const metaScore = item.metadata?.score ?? item.metadata?.distance
    return typeof metaScore === 'number' ? metaScore : null
  }

  const formatScore = (score: number) => score.toFixed(4)

  const handleSearch = async () => {
    const q = query.value.trim()
    if (!q) return
    searching.value = true
    try {
      results.value = await fetchPostAiKnowledgeChunkSearch({
        knowledgeParam: {
          knowledgeId: knowledgeId.value,
          similarity: similarity.value,
          topK: topK.value
        },
        query: q
      })
      hasSearched.value = true
      lastSimilarity.value = similarity.value
      lastTopK.value = topK.value
    } finally {
      searching.value = false
    }
  }

  const resetResults = () => {
    results.value = []
    hasSearched.value = false
  }

  onMounted(loadKnowledge)
</script>

<style scoped>
  .page-content {
    height: calc(var(--art-full-height, 100vh) - 24px);
  }

  .recall-lab {
    --recall-ink: #1c2430;
    --recall-accent: #0f766e;
    --recall-panel: color-mix(in srgb, var(--el-fill-color-blank) 92%, #0f766e 8%);
  }

  .recall-aside {
    background:
      linear-gradient(
        180deg,
        color-mix(in srgb, var(--el-bg-color) 94%, #0f766e 6%),
        transparent 180px
      ),
      var(--el-bg-color);
  }

  .recall-eyebrow {
    font-size: 11px;
    letter-spacing: 0.14em;
    font-weight: 600;
    color: var(--recall-accent);
  }

  .recall-query :deep(textarea) {
    font-size: 14px;
    line-height: 1.6;
  }

  .recall-card {
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;
    padding: 14px 16px;
    background: var(--el-bg-color);
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }

  .recall-card:hover {
    border-color: color-mix(in srgb, var(--recall-accent) 45%, var(--el-border-color));
    box-shadow: 0 8px 24px color-mix(in srgb, #0f766e 10%, transparent);
  }

  .recall-rank {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    color: #fff;
    background: linear-gradient(135deg, #0f766e, #134e4a);
    flex-shrink: 0;
  }

  .recall-body {
    margin-left: 40px;
    padding: 12px 14px;
    border-radius: 10px;
    background: color-mix(in srgb, var(--el-fill-color-light) 80%, #0f766e 6%);
    font-size: 13px;
    line-height: 1.7;
    white-space: pre-wrap;
    word-break: break-word;
    color: var(--el-text-color-primary);
  }

  .recall-empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--recall-accent);
    background: color-mix(in srgb, #0f766e 12%, var(--el-bg-color));
  }
</style>
