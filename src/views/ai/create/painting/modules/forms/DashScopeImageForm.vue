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

    <ElFormItem label="负向提示词">
      <ElInput
        v-model="extra.negativePrompt"
        type="textarea"
        :rows="2"
        maxlength="500"
        show-word-limit
        placeholder="不希望出现的元素"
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
        <ElInputNumber v-model="model.width" :min="512" :max="1440" :step="64" class="!w-full" />
      </ElFormItem>
      <ElFormItem label="高度" class="!mb-0">
        <ElInputNumber v-model="model.height" :min="512" :max="1440" :step="64" class="!w-full" />
      </ElFormItem>
    </div>

    <div class="mb-4 grid grid-cols-2 gap-3">
      <ElFormItem label="生成数量" class="!mb-0">
        <ElInputNumber v-model="model.number" :min="1" :max="4" class="!w-full" />
      </ElFormItem>
      <ElFormItem label="图片风格" class="!mb-0">
        <ElSelect v-model="model.style" clearable placeholder="默认" class="w-full">
          <ElOption label="摄影" value="<photography>" />
          <ElOption label="人像" value="<portrait>" />
          <ElOption label="3D 卡通" value="<3d cartoon>" />
          <ElOption label="动漫" value="<anime>" />
          <ElOption label="油画" value="<oil painting>" />
          <ElOption label="水彩" value="<watercolor>" />
          <ElOption label="素描" value="<sketch>" />
          <ElOption label="中国画" value="<chinese painting>" />
          <ElOption label="扁平插画" value="<flat illustration>" />
        </ElSelect>
      </ElFormItem>
    </div>

    <div class="mb-4 grid grid-cols-3 gap-3">
      <ElFormItem label="随机种子" class="!mb-0">
        <ElInputNumber
          v-model="extra.seed"
          :min="0"
          :max="4294967290"
          controls-position="right"
          class="!w-full"
          placeholder="可选"
        />
      </ElFormItem>
      <ElFormItem label="水印" class="!mb-0">
        <ElSwitch v-model="extra.watermark" />
      </ElFormItem>
      <ElFormItem label="扩展提示词" class="!mb-0">
        <ElSwitch v-model="extra.promptExtend" />
      </ElFormItem>
    </div>

    <ElCollapse>
      <ElCollapseItem title="高级选项" name="advanced">
        <ElFormItem label="参考图 URL">
          <ElInput v-model="extra.refImg" clearable placeholder="可选" />
        </ElFormItem>
        <div class="mb-4 grid grid-cols-2 gap-3">
          <ElFormItem label="参考模式" class="!mb-0">
            <ElSelect v-model="extra.refMode" clearable placeholder="可选" class="w-full">
              <ElOption label="风格 (style)" value="style" />
              <ElOption label="内容 (content)" value="content" />
              <ElOption label="风格+内容" value="style-content" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="参考强度" class="!mb-0">
            <ElInputNumber
              v-model="extra.refStrength"
              :min="0"
              :max="1"
              :step="0.1"
              class="!w-full"
            />
          </ElFormItem>
        </div>
      </ElCollapseItem>
    </ElCollapse>
  </ElForm>
</template>

<script setup lang="ts">
  /** 通义千问 DashScope 图片表单（含负向提示词等平台字段） */
  import { SIZE_PRESETS, ensureExtra, type ImageFormModel } from './form-types'

  const model = defineModel<ImageFormModel>({ required: true })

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
