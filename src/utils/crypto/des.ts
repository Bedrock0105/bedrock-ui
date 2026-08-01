/**
 * DES-CBC 加解密（与后端 DesUtil.encryptIv / decryptIv 对齐）
 * IV 长度 8 字节，前置拼接后 Base64
 */

import CryptoJS from 'crypto-js'
import { decryptCbcIv, encryptCbcIv } from './cbc'

/** DES IV 长度，与 DesUtil.IV_LENGTH 一致 */
const IV_LENGTH = 8

/**
 * DES-CBC 加密
 */
export function encryptDesCbcIv(plainText: string, keyHex: string): string {
  return encryptCbcIv(CryptoJS.DES, plainText, keyHex, IV_LENGTH)
}

/**
 * DES-CBC 解密
 */
export function decryptDesCbcIv(cipherBase64: string, keyHex: string): string {
  return decryptCbcIv(CryptoJS.DES, cipherBase64, keyHex, IV_LENGTH)
}
