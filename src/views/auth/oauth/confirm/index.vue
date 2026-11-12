<!-- OAuth 授权确认页（Element Plus 风格，与登录页视觉一致） -->
<template>
  <div class="oauth-page">
    <ElCard class="oauth-card" shadow="always">
      <div class="oauth-head">
        <div class="oauth-logo">
          <ElIcon :size="26"><Lock /></ElIcon>
        </div>
        <div>
          <h2 class="oauth-title">授权确认</h2>
          <p class="oauth-sub">请确认以下信息并选择要授予的权限</p>
        </div>
      </div>

      <div v-if="clientId" class="oauth-trail">
        <span class="oauth-trail-text">客户端</span>
        <ElTag type="primary" effect="light" round>{{ clientId }}</ElTag>
      </div>

      <div class="oauth-trail">
        <span class="oauth-trail-text">名称</span>
        <ElTag type="info" effect="light" round>{{ nickname }}</ElTag>
      </div>

      <div class="oauth-trail">
        <span class="oauth-trail-text">账号</span>
        <ElTag type="info" effect="light" round>{{ username }}</ElTag>
      </div>

      <template v-if="!loading && approvals.length">
        <p class="oauth-section-label">请求的权限范围</p>
        <div class="oauth-scopes">
          <ElCheckbox
            v-for="item in approvals"
            :key="item.scope"
            v-model="item.approved"
            :label="item.scope"
            border
            class="oauth-scope"
          />
        </div>

        <div class="oauth-actions">
          <ElButton class="oauth-btn" size="large" @click="submit(false)" :loading="submitting">
            拒绝
          </ElButton>
          <ElButton
            class="oauth-btn"
            size="large"
            type="primary"
            @click="submit(true)"
            :loading="submitting"
          >
            同意授权
          </ElButton>
        </div>
      </template>

      <ElEmpty v-else-if="!loading" description="没有可授权的权限范围" />

      <div v-else class="oauth-loading">
        <ElIcon class="is-loading" :size="24"><Loading /></ElIcon>
        <span>加载中...</span>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { Lock, Loading } from '@element-plus/icons-vue'
  import { fetchOAuthAuthorizeParam, getOAuthAuthorizeRedirectUrl } from '@/api/auth'
  import { useUserStore } from '@/store/modules/user'

  defineOptions({ name: 'OAuthConfirm' })

  const route = useRoute()
  const userStore = useUserStore()

  const loading = ref(true)
  const submitting = ref(false)
  const approvals = ref<Api.Auth.OAuth2Approval[]>([])

  const clientId = computed(() => {
    return (
      (route.query.client_id as string) ||
      (route.query.clientId as string) ||
      (new URLSearchParams(window.location.search).get('client_id') as string) ||
      ''
    )
  })

  // 用户信息由动态路由初始化时写入 store，此处只读
  const nickname = computed(() => userStore.getUserInfo?.nickname || '—')
  const username = computed(() => userStore.getUserInfo?.username || '—')

  onMounted(async () => {
    try {
      const param = await fetchOAuthAuthorizeParam()
      approvals.value = param?.approvals ?? []
    } catch (error) {
      console.error('[OAuthConfirm] load authorize param failed:', error)
      ElMessage.error('获取授权信息失败，请返回重试')
    } finally {
      loading.value = false
    }
  })

  // 提交授权决定：以表单 POST 复用会话，由后端 302 回客户端
  const submit = (approved: boolean) => {
    if (submitting.value) return

    const selected = approvals.value.filter((item) => item.approved).map((item) => item.scope)
    if (approved && selected.length === 0) {
      ElMessage.warning('请至少选择一个权限')
      return
    }

    submitting.value = true

    const form = document.createElement('form')
    form.method = 'POST'
    form.action = getOAuthAuthorizeRedirectUrl()
    form.style.display = 'none'

    const approvedField = document.createElement('input')
    approvedField.type = 'hidden'
    approvedField.name = 'approved'
    approvedField.value = approved ? 'true' : 'false'
    form.appendChild(approvedField)

    if (approved) {
      selected.forEach((scope) => {
        const scopeField = document.createElement('input')
        scopeField.type = 'hidden'
        scopeField.name = 'scope'
        scopeField.value = scope
        form.appendChild(scopeField)
      })
    }

    document.body.appendChild(form)
    form.submit()
  }
</script>

<style scoped lang="scss">
  .oauth-page {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 24px;
    background:
      radial-gradient(
        1200px 600px at 0% 0%,
        var(--el-color-primary-light-9, #eef2ff),
        transparent 60%
      ),
      radial-gradient(
        1000px 500px at 100% 100%,
        var(--el-color-primary-light-9, #eef2ff),
        transparent 55%
      ),
      var(--el-bg-color-page, #f5f7fa);
  }

  .oauth-card {
    width: min(440px, 100%);
    border-radius: 16px;
    border: 1px solid var(--el-border-color-lighter);
    padding: 8px 8px 16px;
  }

  .oauth-head {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 18px;

    .oauth-logo {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      border-radius: 12px;
      color: #fff;
      background: var(--el-color-primary);
      box-shadow: 0 8px 18px -8px var(--el-color-primary);
    }

    .oauth-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .oauth-sub {
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--el-text-color-secondary);
    }
  }

  .oauth-trail {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    margin-bottom: 18px;
    border-radius: 10px;
    background: var(--el-fill-color-light);

    .oauth-trail-text {
      font-size: 13px;
      color: var(--el-text-color-secondary);
    }
  }

  .oauth-section-label {
    margin: 0 0 10px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-regular);
  }

  .oauth-scopes {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 22px;

    .oauth-scope {
      width: 100%;
      margin-right: 0;
    }
  }

  .oauth-actions {
    display: flex;
    gap: 12px;

    .oauth-btn {
      flex: 1;
    }
  }

  .oauth-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 24px 0;
    color: var(--el-text-color-secondary);
  }
</style>
