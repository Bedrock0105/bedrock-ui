<template>
  <ElForm label-position="top" class="image-form">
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

    <div class="mb-4 grid grid-cols-2 gap-3">
      <ElFormItem label="生成数量" class="!mb-0">
        <ElInputNumber v-model="model.number" :min="1" :max="4" class="!w-full" />
      </ElFormItem>
      <ElFormItem label="图片质量" class="!mb-0">
        <ElSelect v-model="model.quality" clearable placeholder="默认" class="w-full">
          <ElOption label="标准 (standard)" value="standard" />
          <ElOption label="高清 (hd)" value="hd" />
        </ElSelect>
      </ElFormItem>
    </div>

    <div class="mb-4 grid grid-cols-2 gap-3">
      <ElFormItem label="图片风格" class="!mb-0">
        <ElSelect v-model="model.style" clearable placeholder="默认" class="w-full">
          <ElOption label="生动 (vivid)" value="vivid" />
          <ElOption label="自然 (natural)" value="natural" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="用户标识" class="!mb-0">
        <ElInput v-model="extra.user" clearable placeholder="可选" />
      </ElFormItem>
    </div>
  </ElForm>
</template>

<script setup lang="ts">
  /** OpenAI 兼容协议图片表单（含质量、风格、user 等扩展字段） */
  import { SIZE_PRESETS, ensureExtra, type ImageFormModel } from './form-types'

  const model = defineModel<ImageFormModel>({ required: true })

  /** 厂商扩展参数挂在 extra 上 */
  const extra = computed(() => ensureExtra(model.value))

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
