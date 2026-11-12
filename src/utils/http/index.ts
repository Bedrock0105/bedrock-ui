/**
 * HTTP 请求封装模块
 * 基于 Axios 封装的 HTTP 请求工具，提供统一的请求/响应处理
 *
 * ## 主要功能
 *
 * - 请求/响应拦截器（自动添加 Token、统一错误处理）
 * - 401 未授权自动登出（带防抖机制）
 * - 请求失败自动重试（可配置）
 * - 统一的成功/错误消息提示
 * - 支持 GET/POST/PUT/DELETE 等常用方法
 * - 可选 API 加解密（crypto: true，对齐后端 bedrock-common-crypto）
 *
 * @module utils/http
 * @author Art Design Pro Team
 */

import axios, { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { useUserStore } from '@/store/modules/user'
import { ApiStatus } from './status'
import AppConfig from '@/config'
import { HttpError, handleError, showError, showSuccess } from './error'
import { $t } from '@/locales'
import { BaseResponse } from '@/types'
import {
  decryptPayload,
  encryptPayload,
  getCryptoParamName,
  resolveCryptoOptions,
  type CryptoRequestOptions
} from '@/utils/crypto'

/** 请求配置常量 */
const REQUEST_TIMEOUT = 15000
const LOGOUT_DELAY = 500
const MAX_RETRIES = 0
const RETRY_DELAY = 1000
const UNAUTHORIZED_DEBOUNCE_TIME = 3000
const BASIC_AUTH_HEADER = 'Basic ' + AppConfig.global.basic
const CONTENT_TYPE_JSON = 'application/json'
const HEADER_TENANT_ID = 'X-Tenant-Id'
const HEADER_USER_ACCOUNT_ID = 'X-User-Account-Id'
const HEADER_AUTHORIZATION = 'Authorization'

/** 401防抖状态 */
let isUnauthorizedErrorShown = false
let unauthorizedTimer: NodeJS.Timeout | null = null

/** 扩展 AxiosRequestConfig */
export interface ExtendedAxiosRequestConfig extends AxiosRequestConfig {
  showErrorMessage?: boolean
  showSuccessMessage?: boolean
  isLogin?: boolean
  /**
   * API 加解密开关（需 VITE_CRYPTO_ENABLED=true）
   * - true：请求加密 + 响应解密
   * - 对象：可分别控制 encryptRequest / decryptResponse
   */
  crypto?: boolean | CryptoRequestOptions
}

const { VITE_API_URL, VITE_WITH_CREDENTIALS } = import.meta.env

/** Axios实例 */
const axiosInstance = axios.create({
  timeout: REQUEST_TIMEOUT,
  baseURL: VITE_API_URL,
  withCredentials: VITE_WITH_CREDENTIALS === 'true',
  validateStatus: (status) => status >= 200 && status < 300,
  transformRequest: [
    function (data, headers) {
      const contentType =
        (headers?.get?.('Content-Type') ??
          headers?.['Content-Type'] ??
          headers?.['content-type'] ??
          '') + ''
      if (typeof data === 'string' && contentType.includes('application/json')) {
        return data
      }
      const defaults = axios.defaults.transformRequest
      const list = Array.isArray(defaults) ? defaults : defaults ? [defaults] : []
      return list.reduce((acc, tr) => tr.call(this, acc, headers), data)
    }
  ],
  transformResponse: [
    (data, headers) => {
      // const contentType = headers['content-type']
      const contentType = headers['content-type']
      if (typeof contentType === 'string' && contentType?.includes(CONTENT_TYPE_JSON)) {
        try {
          return JSON.parse(data)
        } catch {
          return data
        }
      }
      return data
    }
  ]
})

/** 请求拦截器 */
axiosInstance.interceptors.request.use(
  (request: InternalAxiosRequestConfig) => {
    const userStore = useUserStore()
    const extended = request as InternalAxiosRequestConfig & ExtendedAxiosRequestConfig
    const { isLogin } = extended
    if (isLogin) {
      request.headers.set(HEADER_AUTHORIZATION, BASIC_AUTH_HEADER)
    } else {
      const { accessToken, tokenType, getUserInfo } = userStore
      if (accessToken && tokenType) {
        // 增加tokenType非空校验
        request.headers.set(HEADER_AUTHORIZATION, `${tokenType} ${accessToken}`)
        // 避免设置空的用户账号ID头
        if (getUserInfo?.username) {
          request.headers.set(HEADER_USER_ACCOUNT_ID, getUserInfo.username)
        }
      }
    }
    // 规范Headers存在性判断
    if (!request.headers.has(HEADER_TENANT_ID)) {
      // 确保租户ID有效再设置
      request.headers.set(HEADER_TENANT_ID, userStore.getTenantID)
    }

    if (request.data) {
      // FormData由浏览器自动设置Content-Type，无需手动处理
      const isFormData = request.data instanceof FormData
      const hasContentType = request.headers.has('Content-Type')

      if (!isFormData && !hasContentType) {
        request.headers.set('Content-Type', CONTENT_TYPE_JSON)
        // 非FormData且非JSON格式时才序列化（避免重复序列化）
        if (typeof request.data !== 'string') {
          request.data = JSON.stringify(request.data)
        }
      }
    }

    // API 加解密：在 body 序列化之后加密
    applyRequestCrypto(extended)

    return request
  },
  (error) => {
    showError(createHttpError($t('httpMsg.requestConfigError'), ApiStatus.error))
    return Promise.reject(error)
  }
)

/** 响应拦截器 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // 密文响应先解密为 BaseResponse
    const data = applyResponseCrypto(response)
    const { code, msg } = data
    if (code === ApiStatus.success) {
      response.data = data
      return response
    }
    if (code === ApiStatus.unauthorized) handleUnauthorizedError(msg)
    throw createHttpError(msg || $t('httpMsg.requestFailed'), code)
  },
  (error) => {
    if (error.response?.status === ApiStatus.unauthorized) handleUnauthorizedError()
    return Promise.reject(handleError(error))
  }
)

/**
 * 按 crypto 配置加密请求 body / params
 */
function applyRequestCrypto(request: InternalAxiosRequestConfig & ExtendedAxiosRequestConfig) {
  const options = resolveCryptoOptions(request.crypto)
  if (!options?.encryptRequest) {
    return
  }

  // body：JSON 字符串 → 密文
  if (request.data && !(request.data instanceof FormData)) {
    const plain = typeof request.data === 'string' ? request.data : JSON.stringify(request.data)
    request.data = encryptPayload(plain)
  }
  // Query/Form：整包 params 加密到统一参数名
  if (request.params && typeof request.params === 'object') {
    const paramName = getCryptoParamName()
    const plain = JSON.stringify(request.params)
    request.params = { [paramName]: encryptPayload(plain) }
  }
}

/**
 * 按 crypto 配置解密响应；返回业务 BaseResponse
 */
function applyResponseCrypto(response: AxiosResponse): BaseResponse {
  const config = response.config as ExtendedAxiosRequestConfig
  const options = resolveCryptoOptions(config.crypto)
  let data = response.data

  if (options?.decryptResponse && typeof data === 'string') {
    const plain = decryptPayload(data)
    try {
      data = JSON.parse(plain)
    } catch {
      throw createHttpError($t('httpMsg.requestFailed'), ApiStatus.error)
    }
  }

  return data as BaseResponse
}

/** 统一创建HttpError */
function createHttpError(message: string, code: number) {
  return new HttpError(message, code)
}

/** 处理401错误（带防抖） */
function handleUnauthorizedError(message?: string): never {
  const error = createHttpError(message || $t('httpMsg.unauthorized'), ApiStatus.unauthorized)

  if (!isUnauthorizedErrorShown) {
    isUnauthorizedErrorShown = true
    logOut()

    unauthorizedTimer = setTimeout(resetUnauthorizedError, UNAUTHORIZED_DEBOUNCE_TIME)

    showError(error, true)
    throw error
  }

  throw error
}

/** 重置401防抖状态 */
function resetUnauthorizedError() {
  isUnauthorizedErrorShown = false
  if (unauthorizedTimer) clearTimeout(unauthorizedTimer)
  unauthorizedTimer = null
}

/** 退出登录函数 */
function logOut() {
  setTimeout(() => {
    useUserStore().logOut()
  }, LOGOUT_DELAY)
}

/** 是否需要重试 */
function shouldRetry(statusCode: number) {
  return [
    ApiStatus.requestTimeout,
    ApiStatus.internalServerError,
    ApiStatus.badGateway,
    ApiStatus.serviceUnavailable,
    ApiStatus.gatewayTimeout
  ].includes(statusCode)
}

/** 请求重试逻辑 */
async function retryRequest<T>(
  config: ExtendedAxiosRequestConfig,
  retries: number = MAX_RETRIES
): Promise<T> {
  try {
    return await request<T>(config)
  } catch (error) {
    if (retries > 0 && error instanceof HttpError && shouldRetry(error.code)) {
      await delay(RETRY_DELAY)
      return retryRequest<T>(config, retries - 1)
    }
    throw error
  }
}

/** 延迟函数 */
function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** 请求函数 */
async function request<T = any>(config: ExtendedAxiosRequestConfig): Promise<T> {
  try {
    const res = await axiosInstance.request<BaseResponse<T>>(config)

    // 显示成功消息
    if (config.showSuccessMessage && res.data.msg) {
      showSuccess(res.data.msg)
    }

    return res.data.data as T
  } catch (error) {
    if (error instanceof HttpError && error.code !== ApiStatus.unauthorized) {
      const showMsg = config.showErrorMessage !== false
      showError(error, showMsg)
    }
    return Promise.reject(error)
  }
}

/** API方法集合 */
const api = {
  get<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>({ ...config, method: 'GET' })
  },
  post<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>({ ...config, method: 'POST' })
  },
  put<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>({ ...config, method: 'PUT' })
  },
  del<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>({ ...config, method: 'DELETE' })
  },
  request<T>(config: ExtendedAxiosRequestConfig) {
    return retryRequest<T>(config)
  }
}

export default api
