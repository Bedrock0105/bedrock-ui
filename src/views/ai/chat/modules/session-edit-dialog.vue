<template>
  <ElDialog v-model="dialogVisible" title="编辑会话" width="520px" align-center>
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="120px">
      <ElFormItem label="会话名称" prop="title">
        <ElInput v-model="formData.title" placeholder="请输入会话名称" />
      </ElFormItem>
      <ElFormItem label="系统提示词" prop="systemPrompt">
        <ElInput
          v-model="formData.systemPrompt"
          type="textarea"
          :rows="5"
          placeholder="请输入系统提示词，定义 AI 的行为、语气、能力边界等"
        />
      </ElFormItem>
      <ElFormItem label="关联工具" prop="toolNames">
        <ElSelect
          v-model="formData.toolNames"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择关联工具"
          clearable
          filterable
          class="w-full"
        >
          <ElOption
            v-for="item in toolOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="关联 MCP" prop="mcpIds">
        <ElSelect
          v-model="formData.mcpIds"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择已启用的 MCP"
          clearable
          filterable
          class="w-full"
        >
          <ElOption v-for="item in mcpOptions" :key="item.id" :label="item.name" :value="item.id" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="关联 Skill" prop="skillIds">
        <ElSelect
          v-model="formData.skillIds"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请选择已启用的 Skill"
          clearable
          filterable
          class="w-full"
        >
          <ElOption
            v-for="item in skillOptions"
            :key="item.id"
            :label="item.label || item.name"
            :value="item.id"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem prop="temperature">
        <template #label>
          <component
            :is="
              createLabelTooltip(
                '温度',
                '控制输出随机性，取值 0-1 的小数。值越小越稳定，值越大越有创意'
              )
            "
          />
        </template>
        <ElInputNumber
          v-model="formData.chatOptions!.temperature"
          :min="0"
          :max="1"
          :step="0.1"
          :precision="2"
          class="w-full"
        />
      </ElFormItem>
      <ElFormItem prop="maxTokens">
        <template #label>
          <component
            :is="
              createLabelTooltip('Max Tokens', '单条回复允许的最大 Token 数量，影响回复长度上限')
            "
          />
        </template>
        <ElInputNumber
          v-model="formData.chatOptions!.maxTokens"
          :min="1"
          :max="128000"
          class="w-full"
        />
      </ElFormItem>
      <ElFormItem prop="maxMessages">
        <template #label>
          <component
            :is="createLabelTooltip('最大消息数', '上下文保留的最大消息数量，一问一答算一条')"
          />
        </template>
        <ElInputNumber
          v-model="formData.chatOptions!.maxMessages"
          :min="1"
          :max="100"
          class="w-full"
        />
      </ElFormItem>
      <!-- 会话级知识库配置 -->
      <ElFormItem label="关联知识库">
        <div class="w-full">
          <ElButton type="primary" plain size="small" @click="knowledgeSelectVisible = true">
            选择知识库
          </ElButton>
          <div v-if="knowledgeItems.length > 0" class="mt-2 flex flex-col gap-2">
            <div
              v-for="item in knowledgeItems"
              :key="item.id"
              class="flex items-center justify-between rounded-lg border border-g-300 px-3 py-2 text-sm"
            >
              <span class="font-medium">{{ item.knowledgeName }}</span>
              <span class="text-g-500 text-xs">
                相似度 {{ item.similarity }} · TopK {{ item.topK }}
              </span>
            </div>
          </div>
        </div>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ArtButtonDebounce type="primary" @click="handleSubmit">保存</ArtButtonDebounce>
    </template>

    <KnowledgeSelectDialog
      v-model:visible="knowledgeSelectVisible"
      v-model:model-value="knowledgeItems"
    />
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { fetchPutAiChatRecordEdit } from '@/api/ai/ai-chat'
  import { fetchGetAiToolOptions } from '@/api/ai/ai-tool'
  import { fetchGetAiMcpOptions } from '@/api/ai/ai-mcp'
  import { fetchGetAiSkillOptions } from '@/api/ai/ai-skill'
  import { fetchGetAiKnowledgeSelectList } from '@/api/ai/ai-knowledge'
  import KnowledgeSelectDialog from '@/views/ai/knowledge/modules/knowledge-select-dialog.vue'
  import { createLabelTooltip } from '@/utils/form'
  import {
    parseKnowledgeConfig,
    buildChatOptions,
    validateKnowledgeConfig
  } from '@/views/ai/knowledge/utils/knowledge-config'

  interface Props {
    visible: boolean
    data?: Api.AiChat.AiChatRecordDetail | null
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  type SessionEditForm = Api.AiChat.AiChatRecordEditForm & {
    toolNames: string[]
    mcpIds: string[]
    skillIds: string[]
    chatOptions: Api.AiChat.AiChatOptions
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const formRef = ref<FormInstance>()
  const toolOptions = ref<Api.AiToolManage.AiToolOption[]>([])
  const mcpOptions = ref<Api.AiMcpManage.AiMcpListItem[]>([])
  const skillOptions = ref<Api.AiSkillManage.AiSkillListItem[]>([])
  const knowledgeSelectVisible = ref(false)
  const knowledgeItems = ref<Api.AiKnowledgeManage.AiKnowledgeConfigItem[]>([])
  const formData = reactive<SessionEditForm>({
    id: '',
    title: '',
    systemPrompt: '',
    chatOptions: {
      temperature: 0.7,
      maxTokens: 2048,
      maxMessages: 40,
      tools: [],
      mcpIds: [],
      skillIds: []
    },
    toolNames: [],
    mcpIds: [],
    skillIds: []
  })

  const rules: FormRules = {
    title: [{ required: true, message: '请输入会话名称', trigger: 'blur' }]
  }

  /** 加载工具、MCP 与 Skill 下拉选项 */
  const loadToolOptions = async () => {
    const [tools, mcps, skills] = await Promise.all([
      fetchGetAiToolOptions(),
      fetchGetAiMcpOptions(),
      fetchGetAiSkillOptions()
    ])
    toolOptions.value = tools
    mcpOptions.value = mcps
    skillOptions.value = skills
  }

  /** 同步外部会话数据到表单 */
  const syncFormData = async () => {
    if (!props.data) return
    const knowledgeList = await fetchGetAiKnowledgeSelectList()
    const knowledgeMetaMap = new Map(knowledgeList.map((item) => [item.id, item]))
    knowledgeItems.value = parseKnowledgeConfig(props.data.chatOptions, knowledgeMetaMap)
    const options = props.data.chatOptions || {}
    Object.assign(formData, {
      id: props.data.id,
      title: props.data.title,
      systemPrompt: props.data.systemPrompt,
      chatOptions: {
        temperature: options.temperature ?? 0.7,
        maxTokens: options.maxTokens ?? 2048,
        maxMessages: options.maxMessages ?? 10,
        tools: options.tools || [],
        mcpIds: options.mcpIds || [],
        skillIds: options.skillIds || [],
        knowledgeParams: options.knowledgeParams || []
      },
      toolNames: options.tools || [],
      mcpIds: options.mcpIds || [],
      skillIds: options.skillIds || []
    })
  }

  watch(
    () => [props.visible, props.data],
    ([visible]) => {
      if (visible) {
        loadToolOptions()
        syncFormData()
        nextTick(() => formRef.value?.clearValidate())
      }
    },
    { immediate: true }
  )

  /** 提交编辑 */
  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      const knowledgeError = validateKnowledgeConfig(knowledgeItems.value)
      if (knowledgeError) {
        ElMessage.warning(knowledgeError)
        return
      }
      await fetchPutAiChatRecordEdit({
        id: formData.id,
        title: formData.title,
        systemPrompt: formData.systemPrompt,
        chatOptions: buildChatOptions({
          base: formData.chatOptions,
          tools: formData.toolNames,
          mcpIds: formData.mcpIds,
          skillIds: formData.skillIds,
          knowledgeItems: knowledgeItems.value
        })
      })
      ElMessage.success('保存成功')
      dialogVisible.value = false
      emit('submit')
    })
  }
</script>
