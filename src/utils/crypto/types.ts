/**
 * API 传输加解密相关类型
 */

/**
 * 前端已支持的算法（仅 crypto-js 内置，无需额外依赖）
 * - AES / DES：CBC + IV 前置
 * SM4 / SM2 / RSA 需 sm-crypto、jsencrypt 等，暂未接入
 */
export type CryptoAlgorithmType = 'AES' | 'DES'

/** 请求级加解密开关配置 */
export interface CryptoRequestOptions {
  /** 是否加密请求（body / params），默认 true */
  encryptRequest?: boolean
  /** 是否解密响应，默认 true */
  decryptResponse?: boolean
}

/** 运行时加解密配置（来自环境变量） */
export interface ApiCryptoConfig {
  /** 全局总开关 */
  enabled: boolean
  /** 算法 */
  algorithm: CryptoAlgorithmType
  /** 对称密钥 Hex（与后端 bedrock.crypto.key 一致） */
  key: string
  /** Query/Form 统一密文参数名 */
  paramName: string
}
