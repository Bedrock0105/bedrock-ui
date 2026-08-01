/**
 * API 加解密环境配置
 * 对应后端 bedrock.crypto.*
 */

import type { ApiCryptoConfig, CryptoAlgorithmType } from './types'

const SUPPORTED: CryptoAlgorithmType[] = ['AES', 'DES']

/**
 * 读取 Vite 环境变量中的加解密配置
 */
export function getApiCryptoConfig(): ApiCryptoConfig {
  const { VITE_CRYPTO_ENABLED, VITE_CRYPTO_ALGORITHM, VITE_CRYPTO_KEY, VITE_CRYPTO_PARAM_NAME } =
    import.meta.env

  const raw = (VITE_CRYPTO_ALGORITHM || 'AES').toUpperCase()
  const algorithm: CryptoAlgorithmType = SUPPORTED.includes(raw as CryptoAlgorithmType)
    ? (raw as CryptoAlgorithmType)
    : 'AES'

  return {
    enabled: VITE_CRYPTO_ENABLED === 'true',
    algorithm,
    key: VITE_CRYPTO_KEY || '',
    paramName: VITE_CRYPTO_PARAM_NAME || 'params'
  }
}
