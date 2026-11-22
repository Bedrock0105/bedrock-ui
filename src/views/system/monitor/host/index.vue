<!--
  主机监控统计看板：非表格列表。
  顶栏右侧下拉切换服务器；页签分「服务器 / JVM」。
  JVM 页签内再选实例（key = appName@ip:port）。
  滚动挂在 art-table-card 的 el-card__body 上（勿写在 ElCard 根节点）。
  支持定时自动刷新（默认 30s），保留手动刷新。
-->
<template>
  <div v-loading="loading" class="art-full-height host-metric-page">
    <ElCard shadow="never" class="art-table-card host-metric-card">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="text-base font-medium">主机监控</div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-sm text-[var(--el-text-color-secondary)] shrink-0">自动刷新</span>
            <ElSelect v-model="autoRefreshSec" class="!w-28" @change="restartAutoRefresh">
              <ElOption :value="10" label="10 秒" />
              <ElOption :value="30" label="30 秒" />
              <ElOption :value="60" label="60 秒" />
              <ElOption :value="0" label="关闭" />
            </ElSelect>
            <ElButton :loading="loading" @click="() => refreshAll(true)">刷新</ElButton>
            <span class="text-sm text-[var(--el-text-color-secondary)] shrink-0">服务器</span>
            <div class="server-select-wrap">
              <ElSelect
                v-model="selectedIp"
                filterable
                clearable
                placeholder="选择服务器"
                class="server-select"
                @change="onServerChange"
              >
                <ElOption v-for="h in hostRows" :key="h.ip" :label="serverLabel(h)" :value="h.ip" />
              </ElSelect>
            </div>
          </div>
        </div>
      </template>

      <ElTabs v-model="activeTab">
        <ElTabPane label="服务器" name="host">
          <HostPanel :ip="selectedIp" :metric="currentHostMetric" @remove="removeHost" />
        </ElTabPane>
        <ElTabPane label="JVM" name="jvm">
          <div class="mb-3 flex flex-wrap items-center justify-end gap-2">
            <span class="text-sm text-[var(--el-text-color-secondary)] shrink-0">JVM 实例</span>
            <div class="jvm-select-wrap">
              <ElSelect
                v-model="selectedJvmKey"
                filterable
                clearable
                placeholder="选择 JVM（当前服务器）"
                class="jvm-select"
              >
                <ElOption v-for="j in jvmsOnServer" :key="j.key" :label="j.key" :value="j.key" />
              </ElSelect>
            </div>
          </div>
          <JvmPanel :jvm-key="selectedJvmKey" :metric="currentJvmMetric" @remove="removeJvm" />
        </ElTabPane>
      </ElTabs>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import {
    fetchDeleteHostMetric,
    fetchDeleteJvmMetric,
    fetchGetHostMetricList,
    fetchGetJvmMetricList
  } from '@/api/system/monitor/host'
  import HostPanel from './modules/host-panel.vue'
  import JvmPanel from './modules/jvm-panel.vue'

  defineOptions({ name: 'SystemHostMetric' })

  type HostRow = Api.HostMetricManage.HostRow
  type JvmRow = Api.HostMetricManage.JvmRow

  const loading = ref(false)
  const activeTab = ref('host')
  const hostRows = ref<HostRow[]>([])
  const jvmRows = ref<JvmRow[]>([])
  const selectedIp = ref('')
  const selectedJvmKey = ref('')
  /** 自动刷新间隔（秒）；0 = 关闭。默认 30s，与后端采集间隔接近 */
  const autoRefreshSec = ref(30)
  let autoTimer: ReturnType<typeof setInterval> | null = null

  const serverLabel = (h: HostRow) => {
    const name = h.metric?.hostName
    return name ? `${name} (${h.ip})` : h.ip
  }

  const currentHostMetric = computed(
    () => hostRows.value.find((h) => h.ip === selectedIp.value)?.metric ?? null
  )

  /** 当前服务器 IP 下的 JVM 列表 */
  const jvmsOnServer = computed(() => {
    if (!selectedIp.value) return []
    return jvmRows.value.filter((j) => j.metric?.ip === selectedIp.value)
  })

  const currentJvmMetric = computed(
    () => jvmRows.value.find((j) => j.key === selectedJvmKey.value)?.metric ?? null
  )

  /** 服务器切换后，校正 JVM 下拉选中项 */
  const onServerChange = () => {
    const list = jvmsOnServer.value
    if (!list.length) {
      selectedJvmKey.value = ''
      return
    }
    if (!list.some((j) => j.key === selectedJvmKey.value)) {
      selectedJvmKey.value = list[0].key
    }
  }

  const pickDefaults = () => {
    if (!selectedIp.value && hostRows.value.length) {
      selectedIp.value = hostRows.value[0].ip
    } else if (selectedIp.value && !hostRows.value.some((h) => h.ip === selectedIp.value)) {
      selectedIp.value = hostRows.value[0]?.ip || ''
    }
    onServerChange()
  }

  /**
   * 拉取 hosts + jvms。
   * @param showLoading 手动刷新时显示 loading；自动刷新静默更新，避免整页闪烁
   */
  const refreshAll = async (showLoading = false) => {
    if (showLoading) {
      loading.value = true
    }
    try {
      const [hosts, jvms] = await Promise.all([fetchGetHostMetricList(), fetchGetJvmMetricList()])
      hostRows.value = hosts || []
      jvmRows.value = jvms || []
      pickDefaults()
    } finally {
      if (showLoading) {
        loading.value = false
      }
    }
  }

  const stopAutoRefresh = () => {
    if (autoTimer != null) {
      clearInterval(autoTimer)
      autoTimer = null
    }
  }

  /** 按当前间隔重启定时器；页面隐藏时不刷，回到前台再刷一次 */
  const restartAutoRefresh = () => {
    stopAutoRefresh()
    if (autoRefreshSec.value <= 0) {
      return
    }
    autoTimer = setInterval(() => {
      if (document.hidden) {
        return
      }
      refreshAll(false)
    }, autoRefreshSec.value * 1000)
  }

  const onVisibilityChange = () => {
    if (!document.hidden && autoRefreshSec.value > 0) {
      refreshAll(false)
    }
  }

  const removeHost = () => {
    if (!selectedIp.value) return
    const ip = selectedIp.value
    ElMessageBox.confirm(
      `确定从汇总中移除主机「${ip}」吗？若该机仍在上报会再次出现。`,
      '删除确认',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    ).then(async () => {
      await fetchDeleteHostMetric(ip)
      ElMessage.success('已删除')
      await refreshAll(true)
    })
  }

  const removeJvm = () => {
    if (!selectedJvmKey.value) return
    const key = selectedJvmKey.value
    ElMessageBox.confirm(`确定从汇总中移除「${key}」吗？若进程仍在上报会再次出现。`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      await fetchDeleteJvmMetric(key)
      ElMessage.success('已删除')
      await refreshAll(true)
    })
  }

  onMounted(async () => {
    await refreshAll(true)
    restartAutoRefresh()
    document.addEventListener('visibilitychange', onVisibilityChange)
  })

  onUnmounted(() => {
    stopAutoRefresh()
    document.removeEventListener('visibilitychange', onVisibilityChange)
  })
</script>

<style scoped lang="scss">
  .host-metric-page {
    min-height: 0;
  }

  .host-metric-card {
    margin-top: 0 !important;

    :deep(.el-card__header) {
      flex-shrink: 0;
      padding: 12px 16px;
    }

    /* 覆盖 art-table-card 的 overflow:hidden，看板内容在卡片体内滚动 */
    :deep(.el-card__body) {
      flex: 1;
      height: auto !important;
      min-height: 0;
      overflow-x: hidden;
      overflow-y: auto;
    }
  }

  .server-select-wrap,
  .jvm-select-wrap {
    width: 360px;
    max-width: 100%;
  }

  .server-select,
  .jvm-select {
    width: 100%;

    :deep(.el-select__selected-item) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
