<!-- 工作台 AI Token 用量统计：卡片 + 模型调用柱状图 + 近 7 日 Token 折线图 -->
<template>
  <div>
    <!-- 累计/今日指标卡片 -->
    <ElRow :gutter="20" class="flex">
      <ElCol v-for="(item, index) in cardList" :key="index" :sm="12" :md="6" :lg="6">
        <div class="art-card relative flex flex-col justify-center h-35 px-5 mb-5 max-sm:mb-4">
          <span class="text-g-700 text-sm">{{ item.des }}</span>
          <ArtCountTo class="text-[26px] font-medium mt-2" :target="item.num" :duration="1300" />
          <div
            class="absolute top-0 bottom-0 right-5 m-auto size-12.5 rounded-xl flex-cc bg-theme/10"
          >
            <ArtSvgIcon :icon="item.icon" class="text-xl text-theme" />
          </div>
        </div>
      </ElCol>
    </ElRow>

    <ElRow :gutter="20">
      <!-- 按模型调用次数 TOP10 -->
      <ElCol :sm="24" :md="12" :lg="12">
        <div class="art-card h-105 p-5 mb-5 max-sm:mb-4">
          <div class="art-card-header">
            <div class="title">
              <h4>模型调用次数 TOP10</h4>
            </div>
          </div>
          <ArtBarChart
            height="calc(100% - 56px)"
            :data="modelCallData"
            :xAxisData="modelCallLabels"
            :showAxisLine="false"
          />
        </div>
      </ElCol>
      <!-- 近 7 日 Token 用量趋势 -->
      <ElCol :sm="24" :md="12" :lg="12">
        <div class="art-card h-105 p-5 mb-5 max-sm:mb-4">
          <div class="art-card-header">
            <div class="title">
              <h4>近 7 日 Token 用量</h4>
            </div>
          </div>
          <ArtLineChart
            height="calc(100% - 56px)"
            :data="trendTokenData"
            :xAxisData="trendLabels"
            :showAreaColor="true"
            :showAxisLine="false"
          />
        </div>
      </ElCol>
    </ElRow>
  </div>
</template>

<script setup lang="ts">
  import { fetchGetAiTokenUsageStats } from '@/api/ai/ai-token-usage'

  defineOptions({ name: 'AiTokenStats' })

  /** 顶部统计卡片项 */
  interface CardItem {
    des: string
    icon: string
    num: number
  }

  /** 累计/今日四项核心指标 */
  const cardList = reactive<CardItem[]>([
    { des: '累计调用次数', icon: 'ri:flashlight-line', num: 0 },
    { des: '累计 Token', icon: 'ri:coin-line', num: 0 },
    { des: '今日调用次数', icon: 'ri:calendar-check-line', num: 0 },
    { des: '今日 Token', icon: 'ri:fire-line', num: 0 }
  ])

  // 模型调用柱状图数据
  const modelCallLabels = ref<string[]>([])
  const modelCallData = ref<number[]>([])
  // 近 7 日 Token 折线图数据
  const trendLabels = ref<string[]>([])
  const trendTokenData = ref<number[]>([])

  /** 从 /ai-token-usage/stats 加载统计数据 */
  const loadStats = async () => {
    const stats = await fetchGetAiTokenUsageStats()
    cardList[0].num = Number(stats.totalCalls || 0)
    cardList[1].num = Number(stats.totalTokens || 0)
    cardList[2].num = Number(stats.todayCalls || 0)
    cardList[3].num = Number(stats.todayTokens || 0)

    modelCallLabels.value = (stats.modelStats || []).map((item) => item.model || '-')
    modelCallData.value = (stats.modelStats || []).map((item) => Number(item.callCount || 0))

    trendLabels.value = (stats.trends || []).map((item) => item.statDate || '')
    trendTokenData.value = (stats.trends || []).map((item) => Number(item.totalTokens || 0))
  }

  onMounted(() => {
    loadStats()
  })
</script>
