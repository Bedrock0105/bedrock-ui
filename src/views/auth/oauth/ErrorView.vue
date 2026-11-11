<!-- OAuth 授权错误页（Element Plus 风格） -->
<template>
  <div class="oauth-error-page">
    <ElCard class="oauth-error-card" shadow="always">
      <div class="oauth-error-head">
        <ElIcon class="oauth-error-icon" :size="44" color="#ef4444"><CircleClose /></ElIcon>
        <div>
          <h2 class="oauth-error-title">授权失败</h2>
          <p v-if="code" class="oauth-error-code"
            >错误码：<span>{{ code }}</span></p
          >
        </div>
      </div>

      <ElAlert
        v-if="message"
        class="oauth-error-message"
        type="error"
        :show-icon="false"
        :title="message"
        description=""
      />

      <div class="oauth-error-actions">
        <ElButton size="small" @click="goBack">返回上一页</ElButton>
        <ElButton size="small" type="primary" @click="goHome">返回首页</ElButton>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'OAuthError' })

  import { CircleClose } from '@element-plus/icons-vue'

  const route = useRoute()
  const router = useRouter()

  const code = computed(() => {
    return (route.query.code as string) || ''
  })
  const message = computed(() => {
    return (route.query.error as string) || (route.query.message as string) || '未知错误'
  })

  const goBack = () => {
    router.back()
  }

  const goHome = () => {
    router.push('/')
  }
</script>

<style scoped lang="scss">
  .oauth-error-page {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    padding: 24px;
    background: var(--el-bg-color-page, #f5f7fa);
  }

  .oauth-error-card {
    width: min(420px, 100%);
    text-align: center;
    border-radius: 16px;
    border: 1px solid var(--el-border-color-lighter);
  }

  .oauth-error-head {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 14px;
    flex-wrap: wrap;

    .oauth-error-icon {
      border-radius: 50%;
    }

    .oauth-error-title {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .oauth-error-code {
      margin: 2px 0 0;
      font-size: 12px;
      color: var(--el-text-color-secondary);

      span {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        color: var(--el-text-color-regular);
      }
    }
  }

  .oauth-error-message {
    margin-bottom: 22px;
    text-align: left;
  }

  .oauth-error-actions {
    display: flex;
    justify-content: center;
    gap: 10px;
  }
</style>
