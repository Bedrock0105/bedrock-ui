import request from '@/utils/http'
import { useUserStore } from '@/store/modules/user'
import { encryptPayload, getCryptoParamName, resolveCryptoOptions } from '@/utils/crypto'
import FileSaver from 'file-saver'

/** Skill 分页列表 */
export function fetchGetAiSkillList(params: Api.AiSkillManage.AiSkillSearchPageParams) {
  return request.get<Api.AiSkillManage.AiSkillPage>({
    url: '/bedrock-ai/ai-skill/list-page',
    params,
    crypto: true
  })
}

/** 获取已启用的 Skill 列表（角色/会话下拉） */
export function fetchGetAiSkillOptions() {
  return request.get<Api.AiSkillManage.AiSkillListItem[]>({
    url: '/bedrock-ai/ai-skill/list',
    params: { status: 1 },
    crypto: true
  })
}

/** Skill 详情（含文件树） */
export function fetchGetAiSkillDetail(id: string) {
  return request.get<Api.AiSkillManage.AiSkillDetail>({
    url: '/bedrock-ai/ai-skill/detail',
    params: { id },
    crypto: true
  })
}

/** 新增 Skill */
export function fetchPostAiSkillSubmit(data: Api.AiSkillManage.AiSkillFormData) {
  return request.post<null>({
    url: '/bedrock-ai/ai-skill/submit',
    data,
    crypto: true
  })
}

/** 修改 Skill */
export function fetchPutAiSkillEdit(data: Api.AiSkillManage.AiSkillFormData) {
  return request.put<null>({
    url: '/bedrock-ai/ai-skill/edit',
    data,
    crypto: true
  })
}

/** 删除 Skill */
export function fetchDelAiSkillRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-skill/remove',
    params: { id },
    crypto: true
  })
}

/** 启用 / 禁用 */
export function fetchPutAiSkillEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-skill/enable-status',
    params,
    crypto: true
  })
}

/** 解析单文件为树节点（不落库） */
export function fetchPostAiSkillParseFile(file: File) {
  const data = new FormData()
  data.append('file', file, file.name)
  return request.post<Api.AiSkillManage.AiSkillFileNode>({
    url: '/bedrock-ai/ai-skill/parse-file',
    data,
    crypto: true,
    timeout: 120000
  })
}

/** 解析 Skill zip 为详情预览（不落库，整树替换用） */
export function fetchPostAiSkillParseZip(file: File) {
  const data = new FormData()
  data.append('file', file, file.name)
  return request.post<Api.AiSkillManage.AiSkillDetail>({
    url: '/bedrock-ai/ai-skill/parse-zip',
    data,
    crypto: true,
    timeout: 180000
  })
}

/**
 * 下载 Skill zip：原生 fetch + blob + FileSaver。
 * 不用 axios/request，避免统一 JSON 响应拦截器把二进制流当 JSON 解析。
 */
export async function fetchDownloadAiSkillZip(id: string, fileName?: string) {
  const userStore = useUserStore()
  const { VITE_API_URL } = import.meta.env
  const cryptoOpts = resolveCryptoOptions(true)
  let query = `id=${encodeURIComponent(id)}`
  if (cryptoOpts?.encryptRequest) {
    const paramName = getCryptoParamName()
    query = `${paramName}=${encodeURIComponent(encryptPayload(JSON.stringify({ id })))}`
  }
  const headers: Record<string, string> = {
    'X-Tenant-Id': String(userStore.getTenantID ?? '')
  }
  const { accessToken, tokenType, getUserInfo } = userStore
  if (accessToken && tokenType) {
    headers.Authorization = `${tokenType} ${accessToken}`
    if (getUserInfo?.username) {
      headers['X-User-Account-Id'] = getUserInfo.username
    }
  }
  const res = await fetch(`${VITE_API_URL}/bedrock-ai/ai-skill/download-skill-zip?${query}`, {
    method: 'GET',
    headers
  })
  if (!res.ok) {
    throw new Error('下载失败')
  }
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    const json = await res.json()
    throw new Error(json?.msg || '下载失败')
  }
  const blob = await res.blob()
  let downloadName = fileName || 'skill.zip'
  const disposition = res.headers.get('content-disposition')
  if (disposition) {
    const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i)
    const plainMatch = disposition.match(/filename="?([^";]+)"?/i)
    if (utf8Match?.[1]) {
      downloadName = decodeURIComponent(utf8Match[1])
    } else if (plainMatch?.[1]) {
      downloadName = plainMatch[1]
    }
  }
  FileSaver.saveAs(blob, downloadName)
}
