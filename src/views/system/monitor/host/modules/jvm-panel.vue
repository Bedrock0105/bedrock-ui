<!--
  JVM 页签：按 JvmMetric 分区全量展示；key 为 appName@ip:port
-->
<template>
  <div v-if="metric" class="flex flex-col gap-4">
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div class="stat-card">
        <div class="stat-label">堆内存</div>
        <div class="stat-value">
          {{ formatBytes(metric.heap?.used) }} / {{ formatBytes(metric.heap?.max) }}
        </div>
        <ElProgress
          :percentage="usedPercent(metric.heap?.used, metric.heap?.max)"
          :stroke-width="8"
        />
      </div>
      <div class="stat-card">
        <div class="stat-label">非堆内存</div>
        <div class="stat-value">
          {{ formatBytes(metric.nonHeap?.used) }} / {{ formatBytes(metric.nonHeap?.max) }}
        </div>
        <ElProgress
          :percentage="usedPercent(metric.nonHeap?.used, metric.nonHeap?.max)"
          :stroke-width="8"
        />
      </div>
      <div class="stat-card">
        <div class="stat-label">进程 CPU</div>
        <div class="stat-value">{{ formatRatio(metric.processCpu) }}</div>
        <ElProgress :percentage="ratioPercent(metric.processCpu)" :stroke-width="8" />
      </div>
      <div class="stat-card">
        <div class="stat-label">线程 live / peak</div>
        <div class="stat-value">{{ dash(metric.threadLive) }} / {{ dash(metric.threadPeak) }}</div>
      </div>
    </div>

    <ElCard shadow="never" header="基本信息">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="Key" :span="2">{{ dash(jvmKey) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="应用名">{{ dash(metric.appName) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="地址">{{ dash(metric.address) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="IP">{{ dash(metric.ip) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="端口">{{ dash(metric.port) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="采集时间" :span="2">
          {{ formatTime(metric.collectTime) }}
        </ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <ElCard shadow="never" header="Runtime">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="VM 名称">{{ dash(metric.vmName) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="VM 版本">{{ dash(metric.vmVersion) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="VM 厂商">{{ dash(metric.vmVendor) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="Java 版本">{{ dash(metric.javaVersion) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="PID">{{
          metric.pid != null && metric.pid >= 0 ? metric.pid : '-'
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="运行用户">{{ dash(metric.userName) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="启动时间">{{
          formatTime(metric.startTimeMs)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="运行时长">{{
          formatDurationMs(metric.uptimeMs)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="JAVA_HOME" :span="2">{{
          dash(metric.javaHome)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="运行目录" :span="2">{{
          dash(metric.userDir)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="启动参数" :span="2">
          <div
            v-if="metric.inputArgs?.length"
            class="max-h-40 overflow-auto whitespace-pre-wrap text-xs"
          >
            {{ metric.inputArgs.join('\n') }}
          </div>
          <span v-else>-</span>
        </ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <ElCard shadow="never" header="内存（堆 / 非堆）">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="堆 used">{{
          formatBytes(metric.heap?.used)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="堆 committed">{{
          formatBytes(metric.heap?.committed)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="堆 max">{{ formatBytes(metric.heap?.max) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="堆占用">
          <ElProgress
            :percentage="usedPercent(metric.heap?.used, metric.heap?.max)"
            :stroke-width="10"
          />
        </ElDescriptionsItem>
        <ElDescriptionsItem label="非堆 used">{{
          formatBytes(metric.nonHeap?.used)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="非堆 committed">{{
          formatBytes(metric.nonHeap?.committed)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="非堆 max">{{
          formatBytes(metric.nonHeap?.max)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="非堆占用">
          <ElProgress
            :percentage="usedPercent(metric.nonHeap?.used, metric.nonHeap?.max)"
            :stroke-width="10"
          />
        </ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <ElCard shadow="never" header="内存池">
      <div v-if="!metric.memoryPools?.length" class="text-[var(--el-text-color-secondary)] text-sm"
        >-</div
      >
      <ElTable v-else :data="metric.memoryPools" border size="small" stripe>
        <ElTableColumn prop="name" label="池名称" min-width="160" show-overflow-tooltip />
        <ElTableColumn label="used" width="110">
          <template #default="{ row }">{{ formatBytes(row.used) }}</template>
        </ElTableColumn>
        <ElTableColumn label="committed" width="110">
          <template #default="{ row }">{{ formatBytes(row.committed) }}</template>
        </ElTableColumn>
        <ElTableColumn label="max" width="110">
          <template #default="{ row }">{{ formatBytes(row.max) }}</template>
        </ElTableColumn>
      </ElTable>
    </ElCard>

    <ElCard shadow="never" header="类加载">
      <ElDescriptions :column="3" border>
        <ElDescriptionsItem label="当前已加载">{{
          dash(metric.classLoading?.loadedClassCount)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="累计卸载">{{
          dash(metric.classLoading?.unloadedClassCount)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="累计加载">{{
          dash(metric.classLoading?.totalLoadedClassCount)
        }}</ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <ElCard shadow="never" header="JIT 编译">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="编译器">{{ dash(metric.compilation?.name) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="累计编译耗时">
          {{
            metric.compilation?.totalCompilationTimeMs != null &&
            metric.compilation.totalCompilationTimeMs >= 0
              ? `${metric.compilation.totalCompilationTimeMs} ms`
              : '-'
          }}
        </ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <ElCard shadow="never" header="Buffer 池">
      <div v-if="!metric.bufferPools?.length" class="text-[var(--el-text-color-secondary)] text-sm"
        >-</div
      >
      <ElTable v-else :data="metric.bufferPools" border size="small" stripe>
        <ElTableColumn prop="name" label="名称" min-width="100" />
        <ElTableColumn prop="count" label="数量" width="90" />
        <ElTableColumn label="已用" width="120">
          <template #default="{ row }">{{ formatBytes(row.memoryUsed) }}</template>
        </ElTableColumn>
        <ElTableColumn label="容量" width="120">
          <template #default="{ row }">{{ formatBytes(row.totalCapacity) }}</template>
        </ElTableColumn>
      </ElTable>
    </ElCard>

    <ElCard shadow="never" header="线程">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="存活">{{ dash(metric.threadLive) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="守护">{{ dash(metric.threadDaemon) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="峰值">{{ dash(metric.threadPeak) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="累计启动">{{
          dash(metric.threadTotalStarted)
        }}</ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <ElCard shadow="never" header="进程 CPU">
      <ElDescriptions :column="1" border>
        <ElDescriptionsItem label="使用率">{{ formatRatio(metric.processCpu) }}</ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <ElCard shadow="never" header="GC">
      <div v-if="!metric.gcList?.length" class="text-[var(--el-text-color-secondary)] text-sm"
        >-</div
      >
      <ElTable v-else :data="metric.gcList" border size="small" stripe>
        <ElTableColumn prop="name" label="收集器" min-width="160" />
        <ElTableColumn prop="collectionCount" label="次数" width="100" />
        <ElTableColumn prop="collectionTimeMs" label="耗时(ms)" width="120" />
      </ElTable>
    </ElCard>

    <div class="flex justify-end">
      <ElButton v-auth="'delete'" type="danger" plain @click="$emit('remove')"
        >从汇总中移除</ElButton
      >
    </div>
  </div>
  <ElEmpty v-else description="暂无该 JVM 指标" />
</template>

<script setup lang="ts">
  import {
    dash,
    formatBytes,
    formatDurationMs,
    formatRatio,
    formatTime,
    ratioPercent,
    usedPercent
  } from './format'

  defineProps<{
    jvmKey: string
    metric?: Api.HostMetricManage.JvmMetric | null
  }>()

  defineEmits<{ remove: [] }>()
</script>

<style scoped>
  .stat-card {
    border: 1px solid var(--el-border-color);
    border-radius: 8px;
    padding: 12px 14px;
  }
  .stat-label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    margin-bottom: 6px;
  }
  .stat-value {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 8px;
    word-break: break-all;
  }
</style>
