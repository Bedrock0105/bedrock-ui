/**
 * 图片表单公共类型与默认值。
 * ImageFormModel 对齐后端 AiImageParam；extra 存放各厂商扩展字段。
 */

export type ImageFormModel = Api.AiPainting.AiImageParam

/** 默认响应格式：Base64，便于服务端统一落 OSS */
export const DEFAULT_RESPONSE_FORMAT = 'b64_json'

/** 常用尺寸快捷项；选「自定义」时由宽高输入框接管 */
export const SIZE_PRESETS = [
  { label: '512 × 512', width: 512, height: 512 },
  { label: '768 × 768', width: 768, height: 768 },
  { label: '1024 × 1024', width: 1024, height: 1024 },
  { label: '1024 × 1792', width: 1024, height: 1792 },
  { label: '1792 × 1024', width: 1792, height: 1024 },
  { label: '自定义', width: 0, height: 0 }
] as const

/** 创建空白表单（默认 1024×1024、1 张） */
export function createDefaultImageForm(modelId = ''): ImageFormModel {
  return {
    modelId,
    content: '',
    width: 1024,
    height: 1024,
    number: 1,
    style: undefined,
    quality: undefined,
    extra: {
      responseFormat: DEFAULT_RESPONSE_FORMAT
    }
  }
}

/** 确保 extra 存在且带有 responseFormat，返回可写引用 */
export function ensureExtra(model: ImageFormModel): Record<string, any> {
  if (!model.extra) {
    model.extra = { responseFormat: DEFAULT_RESPONSE_FORMAT }
  } else if (!model.extra.responseFormat) {
    model.extra.responseFormat = DEFAULT_RESPONSE_FORMAT
  }
  return model.extra
}
