import type { Component } from 'vue'
import OpenAiCompatImageForm from './OpenAiCompatImageForm.vue'
import DashScopeImageForm from './DashScopeImageForm.vue'
import ZhiPuImageForm from './ZhiPuImageForm.vue'
import AzureOpenAiImageForm from './AzureOpenAiImageForm.vue'
import GenericImageForm from './GenericImageForm.vue'

/**
 * 走 OpenAI 兼容图片协议的厂商集合。
 * 这些平台共用 OpenAiCompatImageForm（尺寸/数量/质量等）。
 */
const OPENAI_COMPAT_PLATFORMS = new Set(['OPENAI', 'QIAN_FAN', 'VOLCENGINE', 'SILICON_FLOW', 'XAI'])

/**
 * 按厂商平台解析图片配置表单组件。
 * 未识别平台回落 GenericImageForm。
 */
export function resolveImageFormComponent(platform?: string): Component {
  if (!platform) {
    return GenericImageForm
  }
  if (OPENAI_COMPAT_PLATFORMS.has(platform)) {
    return OpenAiCompatImageForm
  }
  switch (platform) {
    case 'DASH_SCOPE':
      return DashScopeImageForm
    case 'ZHI_PU':
      return ZhiPuImageForm
    case 'AZURE_OPENAI':
      return AzureOpenAiImageForm
    default:
      return GenericImageForm
  }
}
