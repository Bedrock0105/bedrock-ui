import request from '@/utils/http'

/**
 * 主机 / JVM 监控 API。
 * 数据来自 system 进程内存汇总（EventBus），删除只清展示项，对端仍上报会再次出现。
 */

/** 主机指标列表 */
export function fetchGetHostMetricList() {
  return request.get<Api.HostMetricManage.HostRow[]>({
    url: '/bedrock-system/host-metric/hosts',
    crypto: true
  })
}

/** JVM 指标列表（key = appName@ip:port） */
export function fetchGetJvmMetricList() {
  return request.get<Api.HostMetricManage.JvmRow[]>({
    url: '/bedrock-system/host-metric/jvms',
    crypto: true
  })
}

/** 主机详情 */
export function fetchGetHostMetricDetail(ip: string) {
  return request.get<Api.HostMetricManage.HostRow>({
    url: '/bedrock-system/host-metric/host',
    params: { ip },
    crypto: true
  })
}

/** JVM 详情 */
export function fetchGetJvmMetricDetail(key: string) {
  return request.get<Api.HostMetricManage.JvmRow>({
    url: '/bedrock-system/host-metric/jvm',
    params: { key },
    crypto: true
  })
}

/** 删除主机汇总条目 */
export function fetchDeleteHostMetric(ip: string) {
  return request.del<null>({
    url: '/bedrock-system/host-metric/host',
    params: { ip },
    crypto: true
  })
}

/** 删除 JVM 汇总条目（传完整 key） */
export function fetchDeleteJvmMetric(key: string) {
  return request.del<null>({
    url: '/bedrock-system/host-metric/jvm',
    params: { key },
    crypto: true
  })
}
