/**
 * AES-CBC 加解密（与后端 AesUtil.encryptIv / decryptIv 对齐）
 * IV 长度 16 字节，前置拼接后 Base64
 */

import CryptoJS from 'crypto-js'
import { decryptCbcIv, encryptCbcIv } from './cbc'

/** AES IV 长度，与 AesUtil.IV_LENGTH 一致 */
const IV_LENGTH = 16

/**
 * AES-CBC 加密
 */
export function encryptAesCbcIv(plainText: string, keyHex: string): string {
  return encryptCbcIv(CryptoJS.AES, plainText, keyHex, IV_LENGTH)
}

/**
 * AES-CBC 解密
 */
export function decryptAesCbcIv(cipherBase64: string, keyHex: string): string {
  return decryptCbcIv(CryptoJS.AES, cipherBase64, keyHex, IV_LENGTH)
}
