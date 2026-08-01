<!-- AI 客服配置：租户单页；注释勿写在 template 根节点旁，否则 Transition out-in 切页会空白 -->
<template>
  <div class="art-full-height cs-config-page">
    <ElCard shadow="never" class="art-table-card cs-config-card">
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="text-base font-medium">AI 客服配置</div>
            <div class="mt-1 text-xs text-g-500">
              每个租户一条配置；启用后登录用户右下角显示客服浮窗
            </div>
          </div>
          <div class="flex shrink-0 items-center gap-3">
            <ElSwitch
              v-model="formData.status"
              :active-value="1"
              :inactive-value="0"
              inline-prompt
              active-text="启用"
              inactive-text="禁用"
            />
            <ArtButtonDebounce v-auth="'edit'" type="primary" @click="handleSave">
              保存配置
            </ArtButtonDebounce>
          </div>
        </div>
      </template>

      <ElForm
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="110px"
        class="cs-config-form max-w-3xl"
      >
        <ElFormItem label="客服头像" prop="uploadAvatar">
          <ArtUpload
            ref="artUploadRef"
            v-model:file-list="formData.uploadAvatar"
            accept=".jpg,.jpeg,.png"
            listType="picture-card"
            :hide-upload-btn="true"
          />
        </ElFormItem>
        <ElFormItem label="客服名称" prop="name">
          <ElInput v-model="formData.name" placeholder="如：智能客服助手" maxlength="100" />
        </ElFormItem>
        <ElFormItem label="描述" prop="remark">
          <ElInput
            v-model="formData.remark"
            type="textarea"
            :rows="2"
            placeholder="简要说明客服用途，可展示在浮窗欢迎区"
          />
        </ElFormItem>
        <ElFormItem label="默认模型" prop="modelId">
          <ElSelect v-model="formData.modelId" placeholder="请选择对话模型" clearable filterable>
            <ElOption
              v-for="item in modelOptions"
              :key="item.id"
              :label="item.modelName"
              :value="item.id"
            />
          </ElSelect>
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
          >
            <ElOption
              v-for="item in mcpOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="关联知识库" prop="knowledgeItems" required>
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
            <div v-else class="mt-1 text-xs text-g-500">请至少选择一个知识库（必选）</div>
          </div>
        </ElFormItem>
        <ElFormItem label="角色设定" prop="systemPrompt">
          <ElInput
            v-model="formData.systemPrompt"
            type="textarea"
            :rows="8"
            placeholder="系统提示词：定义客服语气、能力边界与拒答策略等"
          />
        </ElFormItem>
      </ElForm>
    </ElCard>

    <KnowledgeSelectDialog
      v-model:visible="knowledgeSelectVisible"
      v-model:model-value="knowledgeItems"
    />
  </div>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules, UploadUserFile } from 'element-plus'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtUpload from '@/components/core/forms/art-upload/index.vue'
  import { fetchGetAiCsConfigDetail, fetchPostAiCsConfigSave } from '@/api/ai/ai-cs-config'
  import { fetchGetAiModelSelectList } from '@/api/ai/ai-model'
  import { fetchGetAiToolOptions } from '@/api/ai/ai-tool'
  import { fetchGetAiMcpOptions } from '@/api/ai/ai-mcp'
  import { fetchGetAiKnowledgeSelectList } from '@/api/ai/ai-knowledge'
  import KnowledgeSelectDialog from '@/views/ai/knowledge/modules/knowledge-select-dialog.vue'
  import {
    parseKnowledgeConfig,
    buildChatOptions,
    validateKnowledgeConfig
  } from '@/views/ai/knowledge/utils/knowledge-config'

  defineOptions({ name: 'AiCsConfig' })

  type FormModel = Api.AiCsConfigManage.AiCsConfigSaveForm & {
    uploadAvatar: UploadUserFile[]
    toolNames: string[]
    mcpIds: string[]
    /** 仅用于表单校验，实际数据在 knowledgeItems */
    knowledgeItems: Api.AiKnowledgeManage.AiKnowledgeConfigItem[]
  }

  const formRef = ref<FormInstance>()
  const formData = reactive<FormModel>({
    id: '',
    name: '',
    avatar: '',
    remark: '',
    systemPrompt: '',
    modelId: '',
    status: 0,
    uploadAvatar: [],
    toolNames: [],
    mcpIds: [],
    knowledgeItems: []
  })

  /** 与弹窗双向绑定同一份列表，并同步到 form 模型供校验 */
  const knowledgeItems = computed({
    get: () => formData.knowledgeItems,
    set: (val) => {
      formData.knowledgeItems = val
      formRef.value?.validateField('knowledgeItems')
    }
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请输入客服名称', trigger: 'blur' }],
    modelId: [{ required: true, message: '请选择默认模型', trigger: 'change' }],
    systemPrompt: [{ required: true, message: '请输入角色设定', trigger: 'blur' }],
    knowledgeItems: [
      {
        validator: (_rule, value, callback) => {
          if (!value || value.length === 0) {
            callback(new Error('请至少选择一个知识库'))
            return
          }
          callback()
        },
        trigger: 'change'
      }
    ]
  }

  const modelOptions = ref<Api.AiModelManage.AiModelListItem[]>([])
  const toolOptions = ref<Api.AiToolManage.AiToolOption[]>([])
  const mcpOptions = ref<Api.AiMcpManage.AiMcpListItem[]>([])
  const knowledgeSelectVisible = ref(false)

  const loadOptions = async () => {
    const [models, tools, mcps] = await Promise.all([
      fetchGetAiModelSelectList({ status: 1, modelType: 'CHAT' }),
      fetchGetAiToolOptions(),
      fetchGetAiMcpOptions()
    ])
    modelOptions.value = models
    toolOptions.value = tools
    mcpOptions.value = mcps
  }

  /** 回填本租户已有配置；无配置保持空表单 */
  const loadDetail = async () => {
    const res = await fetchGetAiCsConfigDetail()
    if (!res?.id) return
    const knowledgeList = await fetchGetAiKnowledgeSelectList()
    const metaMap = new Map(knowledgeList.map((item) => [item.id, item]))
    formData.knowledgeItems = parseKnowledgeConfig(res.chatOptions, metaMap)
    Object.assign(formData, {
      id: res.id,
      name: res.name || '',
      avatar: res.avatar || '',
      remark: res.remark || '',
      systemPrompt: res.systemPrompt || '',
      modelId: res.modelId || '',
      status: res.status ?? 0,
      toolNames: res.chatOptions?.tools || [],
      mcpIds: res.chatOptions?.mcpIds || [],
      uploadAvatar: res.avatar
        ? [{ uid: res.id || '-1', url: res.avatar, name: 'avatar', status: 'success' }]
        : []
    })
  }

  const handleSave = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      const knowledgeError = validateKnowledgeConfig(formData.knowledgeItems)
      if (knowledgeError) {
        ElMessage.warning(knowledgeError)
        return
      }
      if (formData.uploadAvatar.length > 0) {
        formData.avatar = formData.uploadAvatar[0].url || ''
      }
      await fetchPostAiCsConfigSave({
        id: formData.id || undefined,
        name: formData.name,
        avatar: formData.avatar,
        remark: formData.remark,
        systemPrompt: formData.systemPrompt,
        modelId: formData.modelId,
        status: formData.status,
        chatOptions: buildChatOptions({
          tools: formData.toolNames,
          mcpIds: formData.mcpIds,
          knowledgeItems: formData.knowledgeItems
        })
      })
      ElMessage.success('保存成功')
      await loadDetail()
    })
  }

  onMounted(async () => {
    await loadOptions()
    await loadDetail()
  })
</script>

<style scoped lang="scss">
  .cs-config-page {
    min-height: 0;
  }

  .cs-config-card {
    margin-top: 0 !important;

    :deep(.el-card__header) {
      flex-shrink: 0;
    }

    /* 覆盖 art-table-card 的 overflow:hidden，表单在卡片体内滚动 */
    :deep(.el-card__body) {
      flex: 1;
      height: auto !important;
      min-height: 0;
      overflow-x: hidden;
      overflow-y: auto;
    }
  }

  .cs-config-form {
    padding-bottom: 8px;
  }
</style>
