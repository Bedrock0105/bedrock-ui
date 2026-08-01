/**
 * API 传输层加解密统一入口
 * 与后端 bedrock-common-crypto 对齐
 *
 * 已支持（crypto-js，无额外依赖）：AES、DES（CBC + IV 前置）
 * 未接入（需额外依赖）：SM4 / SM2（sm-crypto）、RSA（jsencrypt 等）
 */

import { decryptAesCbcIv, encryptAesCbcIv } from './aes'
import { getApiCryptoConfig } from './config'
import { decryptDesCbcIv, encryptDesCbcIv } from './des'
import type { CryptoRequestOptions } from './types'

export type { ApiCryptoConfig, CryptoAlgorithmType, CryptoRequestOptions } from './types'
export { getApiCryptoConfig } from './config'

/**
 * 解析请求级 crypto 配置。
 * - 全局未开启时返回 null
 * - crypto === true 时请求加密 + 响应解密均开启
 */
export function resolveCryptoOptions(
  crypto?: boolean | CryptoRequestOptions
): { encryptRequest: boolean; decryptResponse: boolean } | null {
  const config = getApiCryptoConfig()
  if (!config.enabled || crypto === undefined || crypto === false) {
    return null
  }
  if (crypto === true) {
    return { encryptRequest: true, decryptResponse: true }
  }
  return {
    encryptRequest: crypto.encryptRequest !== false,
    decryptResponse: crypto.decryptResponse !== false
  }
}

/**
 * 加密明文（按配置算法分发）
 *
 * @param plainText 明文
 * @returns Base64 密文
 */
export function encryptPayload(plainText: string): string {
  const { algorithm, key } = getApiCryptoConfig()
  switch (algorithm) {
    case 'DES':
      return encryptDesCbcIv(plainText, key)
    case 'AES':
    default:
      return encryptAesCbcIv(plainText, key)
  }
}

/**
 * 解密密文（按配置算法分发）
 *
 * @param cipherText Base64 密文
 * @returns 明文
 */
export function decryptPayload(cipherText: string): string {
  const { algorithm, key } = getApiCryptoConfig()
  switch (algorithm) {
    case 'DES':
      return decryptDesCbcIv(cipherText, key)
    case 'AES':
    default:
      return decryptAesCbcIv(cipherText, key)
  }
}

/**
 * Query/Form 统一密文参数名
 */
export function getCryptoParamName(): string {
  return getApiCryptoConfig().paramName
}
