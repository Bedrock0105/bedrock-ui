<!-- 工作台页面 -->
<template>
  <div>
    <!-- <CardList></CardList> -->

    <!-- AI Token 用量统计（调用次数、Token 用量、模型 TOP10、近 7 日趋势） -->
    <AiTokenStats />

    <!-- <ElRow :gutter="20">
      <ElCol :sm="24" :md="12" :lg="10">
        <ActiveUser />
      </ElCol>
      <ElCol :sm="24" :md="12" :lg="14">
        <SalesOverview />
      </ElCol>
    </ElRow>

    <ElRow :gutter="20">
      <ElCol :sm="24" :md="24" :lg="12">
        <NewUser />
      </ElCol>
      <ElCol :sm="24" :md="12" :lg="6">
        <Dynamic />
      </ElCol>
      <ElCol :sm="24" :md="12" :lg="6">
        <TodoList />
      </ElCol>
    </ElRow> -->

    <!-- <AboutProject /> -->
  </div>
</template>

<script setup lang="ts">
  // import CardList from './modules/card-list.vue'
  import AiTokenStats from './modules/ai-token-stats.vue'
  // import ActiveUser from './modules/active-user.vue'
  // import SalesOverview from './modules/sales-overview.vue'
  // import NewUser from './modules/new-user.vue'
  // import Dynamic from './modules/dynamic-stats.vue'
  // import TodoList from './modules/todo-list.vue'
  // import AboutProject from './modules/about-project.vue'

  defineOptions({ name: 'Console' })
</script>
