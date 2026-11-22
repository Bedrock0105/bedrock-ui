import request from '@/utils/http'

/** 可清理缓存列表 */
export function fetchGetCacheList() {
  return request.get<Api.CacheManage.CacheItem[]>({
    url: '/bedrock-system/cache/list',
    crypto: true
  })
}

/** 按缓存名称清理（仅白名单） */
export function fetchPostCacheClear(cacheNames: string[]) {
  return request.post<null>({
    url: '/bedrock-system/cache/clear',
    data: cacheNames,
    crypto: true
  })
}

/** 清空白名单内全部缓存 */
export function fetchPostCacheClearAll() {
  return request.post<null>({
    url: '/bedrock-system/cache/clear-all',
    crypto: true
  })
}
