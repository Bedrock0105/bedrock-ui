/**
 * CBC + IV 前置拼接的通用加解密（对齐后端 *Util.encryptIv / decryptIv）
 */

import CryptoJS from 'crypto-js'

/**
 * CryptoJS WordArray → 精确字节数组（crypto-js 无 toArrayBuffer）
 */
function wordArrayToUint8Array(wordArray: any): Uint8Array {
  const { words, sigBytes } = wordArray
  const bytes = new Uint8Array(sigBytes)
  for (let i = 0; i < sigBytes; i++) {
    bytes[i] = (words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff
  }
  return bytes
}

/**
 * 字节数组 → CryptoJS WordArray（按 sigBytes 截断，避免 TypedArray 被当成 words）
 */
function uint8ArrayToWordArray(bytes: Uint8Array): any {
  const words: number[] = []
  for (let i = 0; i < bytes.length; i++) {
    words[i >>> 2] |= bytes[i] << (24 - (i % 4) * 8)
  }
  return CryptoJS.lib.WordArray.create(words, bytes.length)
}

/**
 * CBC 加密：随机 IV 前置，输出 Base64(IV + ciphertext)
 *
 * @param cipher    CryptoJS.AES / CryptoJS.DES
 * @param plainText 明文
 * @param keyHex    密钥 Hex
 * @param ivLength  IV 字节数（AES=16，DES=8）
 */
export function encryptCbcIv(
  cipher: any,
  plainText: string,
  keyHex: string,
  ivLength: number
): string {
  if (!keyHex) {
    throw new Error('[api-crypto] 对称密钥未配置（VITE_CRYPTO_KEY）')
  }
  const key = CryptoJS.enc.Hex.parse(keyHex)
  const iv = CryptoJS.lib.WordArray.random(ivLength)
  const encrypted = cipher.encrypt(CryptoJS.enc.Utf8.parse(plainText), key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  })
  const combined = iv.concat(encrypted.ciphertext)
  return CryptoJS.enc.Base64.stringify(combined)
}

/**
 * CBC 解密：从 Base64(IV + ciphertext) 拆 IV 后解密
 * 【重要】使用 Uint8Array 按字节精确分割，修复 words.slice 偶发解密失败BUG
 *
 * @param cipher       CryptoJS.AES / CryptoJS.DES
 * @param cipherBase64 Base64 密文
 * @param keyHex       密钥 Hex
 * @param ivLength     IV 字节数
 */
export function decryptCbcIv(
  cipher: any,
  cipherBase64: string,
  keyHex: string,
  ivLength: number
): string {
  if (!keyHex) {
    throw new Error('[api-crypto] 对称密钥未配置（VITE_CRYPTO_KEY）')
  }
  if (!cipherBase64?.trim()) {
    throw new Error('[api-crypto] 密文不能为空')
  }

  const key = CryptoJS.enc.Hex.parse(keyHex)
  const combined = CryptoJS.enc.Base64.parse(cipherBase64)
  if (combined.sigBytes <= ivLength) {
    throw new Error('[api-crypto] 密文长度非法，无法拆分 IV')
  }

  // 字节级分割 IV 与密文（crypto-js WordArray 无 toArrayBuffer）
  const fullBytes = wordArrayToUint8Array(combined)
  const iv = uint8ArrayToWordArray(fullBytes.subarray(0, ivLength))
  const ciphertext = uint8ArrayToWordArray(fullBytes.subarray(ivLength))

  const cipherParams = { ciphertext }
  const decrypted = cipher.decrypt(cipherParams, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  })
  const plainText = decrypted.toString(CryptoJS.enc.Utf8)
  if (!plainText) {
    throw new Error('[api-crypto] 解密失败，请检查算法、密钥或密文')
  }
  return plainText
}
