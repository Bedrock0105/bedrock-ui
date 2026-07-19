<template>
  <ElForm label-position="top" class="image-form">
    <ElAlert
      type="info"
      :closable="false"
      show-icon
      class="mb-4"
      title="当前平台使用通用参数；未适配的高级字段请通过模型默认配置处理。"
    />
    <ElFormItem label="提示词" required>
      <ElInput
        v-model="model.content"
        type="textarea"
        :rows="5"
        maxlength="2000"
        show-word-limit
        placeholder="描述你想生成的图片"
      />
    </ElFormItem>

    <ElFormItem label="图片尺寸">
      <ElSelect v-model="sizePreset" class="w-full" @change="handlePresetChange">
        <ElOption
          v-for="item in SIZE_PRESETS"
          :key="item.label"
          :label="item.label"
          :value="item.label"
        />
      </ElSelect>
    </ElFormItem>
    <div v-if="sizePreset === '自定义'" class="mb-4 grid grid-cols-2 gap-3">
      <ElFormItem label="宽度" class="!mb-0">
        <ElInputNumber v-model="model.width" :min="256" :max="2048" :step="64" class="!w-full" />
      </ElFormItem>
      <ElFormItem label="高度" class="!mb-0">
        <ElInputNumber v-model="model.height" :min="256" :max="2048" :step="64" class="!w-full" />
      </ElFormItem>
    </div>

    <ElFormItem label="生成数量">
      <ElInputNumber v-model="model.number" :min="1" :max="4" class="!w-full" />
    </ElFormItem>
  </ElForm>
</template>

<script setup lang="ts">
  /** 通用图片表单：未适配厂商的兜底（尺寸预设 + 数量） */
  import { SIZE_PRESETS, type ImageFormModel } from './form-types'

  const model = defineModel<ImageFormModel>({ required: true })

  const sizePreset = ref('1024 × 1024')

  /** 根据当前宽高反推预设项，对不上则视为「自定义」 */
  const syncPresetFromModel = () => {
    const matched = SIZE_PRESETS.find(
      (item) => item.width === model.value.width && item.height === model.value.height
    )
    sizePreset.value = matched?.label || '自定义'
  }

  /** 选中非自定义预设时写回宽高 */
  const handlePresetChange = (label: string) => {
    const preset = SIZE_PRESETS.find((item) => item.label === label)
    if (!preset || preset.label === '自定义') return
    model.value.width = preset.width
    model.value.height = preset.height
  }

  watch(
    () => [model.value.width, model.value.height],
    () => syncPresetFromModel(),
    { immediate: true }
  )
</script>
