<!--
  服务器页签：按 HostMetric 分区全量展示
-->
<template>
  <div v-if="metric" class="flex flex-col gap-4">
    <!-- 摘要卡 -->
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div class="stat-card">
        <div class="stat-label">CPU 使用率</div>
        <div class="stat-value">{{ formatRatio(metric.cpu?.systemUsage) }}</div>
        <ElProgress :percentage="ratioPercent(metric.cpu?.systemUsage)" :stroke-width="8" />
      </div>
      <div class="stat-card">
        <div class="stat-label">内存占用</div>
        <div class="stat-value">
          {{ formatBytes(metric.memory?.used) }} / {{ formatBytes(metric.memory?.total) }}
        </div>
        <ElProgress
          :percentage="usedPercent(metric.memory?.used, metric.memory?.total)"
          :stroke-width="8"
        />
      </div>
      <div class="stat-card">
        <div class="stat-label">磁盘占用摘要</div>
        <div class="stat-value">{{ diskSummary }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">系统运行时长</div>
        <div class="stat-value">{{ formatDurationSec(metric.os?.uptime) }}</div>
      </div>
    </div>

    <!-- 基本 + 机型 -->
    <ElCard shadow="never" header="基本信息">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="IP">{{ dash(ip) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="主机名">{{ dash(metric.hostName) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="机型厂商">{{
          dash(metric.hardware?.manufacturer)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="机型型号">{{ dash(metric.hardware?.model) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="序列号">{{
          dash(metric.hardware?.serialNumber)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="采集时间">
          {{ formatTime(metric.collectTime) }}
        </ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <!-- OS -->
    <ElCard shadow="never" header="操作系统">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="厂商">{{ dash(metric.os?.manufacturer) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="家族">{{ dash(metric.os?.family) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="版本" :span="2">{{
          dash(metric.os?.version)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="位数">{{ dash(metric.os?.bitness) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="启动时间(Unix秒)">{{
          dash(metric.os?.bootTime)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="运行时长">{{
          formatDurationSec(metric.os?.uptime)
        }}</ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <!-- CPU -->
    <ElCard shadow="never" header="CPU">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="物理核">{{
          dash(metric.cpu?.physicalCores)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="逻辑核">{{ dash(metric.cpu?.logicalCores) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="型号" :span="2">{{ dash(metric.cpu?.name) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="厂商">{{ dash(metric.cpu?.vendor) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="系统使用率">{{
          formatRatio(metric.cpu?.systemUsage)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="Load 1/5/15" :span="2">
          {{ dash(metric.cpu?.load1) }} / {{ dash(metric.cpu?.load5) }} /
          {{ dash(metric.cpu?.load15) }}
        </ElDescriptionsItem>
      </ElDescriptions>
      <div v-if="metric.cpu?.perCoreUsage?.length" class="mt-3 flex flex-col gap-2">
        <div class="text-sm font-medium">各逻辑核使用率</div>
        <div
          v-for="(u, i) in metric.cpu.perCoreUsage"
          :key="i"
          class="flex items-center gap-2 text-xs"
        >
          <span class="w-12 shrink-0">核 {{ i }}</span>
          <ElProgress class="flex-1" :percentage="ratioPercent(u)" :stroke-width="10" />
          <span class="w-14 text-right">{{ formatRatio(u) }}</span>
        </div>
      </div>
    </ElCard>

    <!-- 内存 -->
    <ElCard shadow="never" header="内存与交换区">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="物理总量">{{
          formatBytes(metric.memory?.total)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="物理可用">{{
          formatBytes(metric.memory?.available)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="物理已用">{{
          formatBytes(metric.memory?.used)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="物理占用">
          <ElProgress
            :percentage="usedPercent(metric.memory?.used, metric.memory?.total)"
            :stroke-width="10"
          />
        </ElDescriptionsItem>
        <ElDescriptionsItem label="交换总量">{{
          formatBytes(metric.memory?.swapTotal)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="交换已用">{{
          formatBytes(metric.memory?.swapUsed)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="交换可用">{{
          formatBytes(metric.memory?.swapAvailable)
        }}</ElDescriptionsItem>
        <ElDescriptionsItem label="交换占用">
          <ElProgress
            :percentage="usedPercent(metric.memory?.swapUsed, metric.memory?.swapTotal)"
            :stroke-width="10"
          />
        </ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <!-- 磁盘 -->
    <ElCard shadow="never" header="磁盘 / 挂载点">
      <div v-if="!metric.disks?.length" class="text-[var(--el-text-color-secondary)] text-sm"
        >-</div
      >
      <div v-else class="flex flex-col gap-4">
        <div
          v-for="(d, i) in metric.disks"
          :key="i"
          class="rounded border border-[var(--el-border-color)] p-3"
        >
          <div class="mb-2 text-sm font-medium">{{ d.mount || d.name || `磁盘 ${i + 1}` }}</div>
          <ElDescriptions :column="2" border size="small">
            <ElDescriptionsItem label="名称">{{ dash(d.name) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="挂载点">{{ dash(d.mount) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="类型">{{ dash(d.type) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="总量">{{ formatBytes(d.total) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="可用">{{ formatBytes(d.usable) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="已用">{{ formatBytes(d.used) }}</ElDescriptionsItem>
          </ElDescriptions>
          <ElProgress class="mt-2" :percentage="usedPercent(d.used, d.total)" :stroke-width="10" />
        </div>
      </div>
    </ElCard>

    <!-- 网卡 -->
    <ElCard shadow="never" header="网卡">
      <div v-if="!metric.networks?.length" class="text-[var(--el-text-color-secondary)] text-sm"
        >-</div
      >
      <div v-else class="flex flex-col gap-4">
        <div
          v-for="(n, i) in metric.networks"
          :key="i"
          class="rounded border border-[var(--el-border-color)] p-3"
        >
          <div class="mb-2 text-sm font-medium">{{
            n.displayName || n.name || `网卡 ${i + 1}`
          }}</div>
          <ElDescriptions :column="2" border size="small">
            <ElDescriptionsItem label="名称">{{ dash(n.name) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="显示名">{{ dash(n.displayName) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="MAC">{{ dash(n.mac) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="速率">{{ formatSpeed(n.speed) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="IPv4" :span="2">{{ joinList(n.ipv4) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="IPv6" :span="2">{{ joinList(n.ipv6) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="接收字节">{{ formatBytes(n.bytesRecv) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="发送字节">{{ formatBytes(n.bytesSent) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="接收包">{{ dash(n.packetsRecv) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="发送包">{{ dash(n.packetsSent) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="接收错误">{{ dash(n.inErrors) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="发送错误">{{ dash(n.outErrors) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="接收丢包">{{ dash(n.inDrops) }}</ElDescriptionsItem>
            <ElDescriptionsItem label="冲突/出站丢包">{{ dash(n.outDrops) }}</ElDescriptionsItem>
          </ElDescriptions>
        </div>
      </div>
    </ElCard>

    <!-- 磁盘 IO（物理盘差分速率，首轮可能为 -） -->
    <ElCard shadow="never" header="磁盘 IO">
      <div v-if="!metric.diskIos?.length" class="text-[var(--el-text-color-secondary)] text-sm"
        >-</div
      >
      <ElTable v-else :data="metric.diskIos" border size="small" stripe>
        <ElTableColumn prop="name" label="磁盘" min-width="120" show-overflow-tooltip />
        <ElTableColumn prop="model" label="型号" min-width="120" show-overflow-tooltip />
        <ElTableColumn label="容量" width="100">
          <template #default="{ row }">{{ formatBytes(row.size) }}</template>
        </ElTableColumn>
        <ElTableColumn label="读速率" width="110">
          <template #default="{ row }">{{ formatIoRate(row.readBytesPerSec) }}</template>
        </ElTableColumn>
        <ElTableColumn label="写速率" width="110">
          <template #default="{ row }">{{ formatIoRate(row.writeBytesPerSec) }}</template>
        </ElTableColumn>
        <ElTableColumn label="累计读" width="110">
          <template #default="{ row }">{{ formatBytes(row.readBytes) }}</template>
        </ElTableColumn>
        <ElTableColumn label="累计写" width="110">
          <template #default="{ row }">{{ formatBytes(row.writeBytes) }}</template>
        </ElTableColumn>
        <ElTableColumn prop="transferTimeMs" label="传输耗时(ms)" width="120" />
      </ElTable>
    </ElCard>

    <!-- 传感器 -->
    <ElCard shadow="never" header="传感器">
      <ElDescriptions :column="2" border>
        <ElDescriptionsItem label="CPU 温度">
          {{ metric.sensor?.cpuTemperature != null ? `${metric.sensor.cpuTemperature} °C` : '-' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="CPU 电压">
          {{ metric.sensor?.cpuVoltage != null ? `${metric.sensor.cpuVoltage} V` : '-' }}
        </ElDescriptionsItem>
        <ElDescriptionsItem label="风扇转速" :span="2">
          {{
            metric.sensor?.fanSpeeds?.length
              ? metric.sensor.fanSpeeds.map((f) => `${f} RPM`).join(', ')
              : '-'
          }}
        </ElDescriptionsItem>
      </ElDescriptions>
    </ElCard>

    <div class="flex justify-end">
      <ElButton v-auth="'delete'" type="danger" plain @click="$emit('remove')"
        >从汇总中移除</ElButton
      >
    </div>
  </div>
  <ElEmpty v-else description="暂无该服务器指标" />
</template>

<script setup lang="ts">
  import {
    dash,
    formatBytes,
    formatDurationSec,
    formatRatio,
    formatTime,
    ratioPercent,
    usedPercent
  } from './format'

  const props = defineProps<{
    ip: string
    metric?: Api.HostMetricManage.HostMetric | null
  }>()

  defineEmits<{ remove: [] }>()

  const diskSummary = computed(() => {
    const disks = props.metric?.disks
    if (!disks?.length) return '-'
    let used = 0
    let total = 0
    for (const d of disks) {
      used += d.used ?? 0
      total += d.total ?? 0
    }
    if (total <= 0) return `${disks.length} 块盘`
    return `${formatBytes(used)} / ${formatBytes(total)}（${disks.length} 块）`
  })

  const joinList = (arr?: string[]) => (arr?.length ? arr.join(', ') : '-')

  const formatSpeed = (bps?: number) => {
    if (bps == null || bps <= 0) return '-'
    return formatBytes(bps) + '/s'
  }

  /** 磁盘 IO 速率；-1 表示尚无差分基准 */
  const formatIoRate = (bps?: number) => {
    if (bps == null || bps < 0) return '-'
    return formatBytes(bps) + '/s'
  }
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
