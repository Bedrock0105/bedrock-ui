<template>
  <ElForm label-position="top" class="article-form">
    <ElFormItem label="文章标题" required>
      <ElInput v-model="model.title" maxlength="200" show-word-limit placeholder="输入文章标题" />
    </ElFormItem>

    <ElFormItem label="字数区间" required>
      <ElSelect v-model="model.wordRange" class="w-full" placeholder="选择字数区间">
        <ElOption
          v-for="item in wordRangeDict.getFormOptions(model.wordRange)"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </ElSelect>
    </ElFormItem>

    <div class="mb-0 grid grid-cols-2 gap-3">
      <ElFormItem label="文体" required>
        <ElSelect v-model="model.genre" class="w-full" placeholder="选择文体">
          <ElOption
            v-for="item in genreDict.getFormOptions(model.genre)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="语气" required>
        <ElSelect v-model="model.tone" class="w-full" placeholder="选择语气">
          <ElOption
            v-for="item in toneDict.getFormOptions(model.tone)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </ElSelect>
      </ElFormItem>
    </div>

    <div class="mb-0 grid grid-cols-2 gap-3">
      <ElFormItem label="语言" required>
        <ElSelect v-model="model.language" class="w-full" placeholder="选择语言">
          <ElOption
            v-for="item in langDict.getFormOptions(model.language)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="格式" required>
        <ElSelect v-model="model.format" class="w-full" placeholder="选择格式">
          <ElOption
            v-for="item in formatDict.getFormOptions(model.format)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </ElSelect>
      </ElFormItem>
    </div>

    <ElFormItem label="关键词">
      <ElInput
        v-model="model.keywords"
        maxlength="200"
        show-word-limit
        placeholder="可选，多个用逗号分隔"
      />
    </ElFormItem>

    <ElFormItem label="提示词" required>
      <ElInput
        v-model="model.extraRequirements"
        type="textarea"
        :rows="6"
        maxlength="4000"
        show-word-limit
        placeholder="描述写作意图与要点；每次生成互不影响，可重新调整参数后再生成"
      />
    </ElFormItem>
  </ElForm>
</template>

<script setup lang="ts">
  /**
   * 文章参数表单：字典项传 value，展示用 label。
   * extraRequirements 即用户提示词（必填）。
   */
  import { useDict } from '@/utils'

  const model = defineModel<Api.AiArticle.AiArticleFormModel>({ required: true })

  // 字数区间 / 文体 / 语气 / 语言 / 格式 —— 均可在系统字典后台维护
  const wordRangeDict = useDict('aiArticleWordRange')
  const genreDict = useDict('aiArticleGenre')
  const toneDict = useDict('aiArticleTone')
  const langDict = useDict('aiArticleLang')
  const formatDict = useDict('aiArticleFormat')

  /** 字典异步加载完成后，为空的必填项补第一项可选默认值（排除封存） */
  watch(
    () => [
      wordRangeDict.getSelectable().length,
      genreDict.getSelectable().length,
      toneDict.getSelectable().length,
      langDict.getSelectable().length,
      formatDict.getSelectable().length
    ],
    () => {
      if (!model.value.wordRange && wordRangeDict.getSelectable()[0]) {
        model.value.wordRange = wordRangeDict.getSelectable()[0].value
      }
      if (!model.value.genre && genreDict.getSelectable()[0]) {
        model.value.genre = genreDict.getSelectable()[0].value
      }
      if (!model.value.tone && toneDict.getSelectable()[0]) {
        model.value.tone = toneDict.getSelectable()[0].value
      }
      if (!model.value.language && langDict.getSelectable()[0]) {
        model.value.language = langDict.getSelectable()[0].value
      }
      if (!model.value.format && formatDict.getSelectable()[0]) {
        model.value.format = formatDict.getSelectable()[0].value
      }
    },
    { immediate: true }
  )
</script>
