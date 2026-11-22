<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加 AI 角色' : '编辑 AI 角色'"
    width="50%"
    align-center
  >
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <ElFormItem label="角色头像" prop="uploadRoleAvatar">
        <ArtUpload
          ref="artUploadRef"
          v-model:file-list="formData.uploadRoleAvatar"
          accept=".jpg,.jpeg,.png"
          listType="picture-card"
          :hide-upload-btn="true"
        />
      </ElFormItem>
      <ElFormItem label="角色名称" prop="roleName">
        <ElInput v-model="formData.roleName" placeholder="请输入角色名称，如编程助手" />
      </ElFormItem>
      <ElFormItem label="角色设定" prop="systemPrompt">
        <ElInput
          v-model="formData.systemPrompt"
          type="textarea"
          :rows="6"
          placeholder="请输入系统提示词，定义 AI 的角色行为、语气、能力边界等"
        />
      </ElFormItem>
      <ElFormItem label="角色描述" prop="remark">
        <ElInput
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入角色描述，简要说明该角色的用途"
        />
      </ElFormItem>
      <ElFormItem label="默认模型" prop="modelId">
        <ElSelect v-model="formData.modelId" placeholder="请选择默认模型" clearable filterable>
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
        >
          <ElOption
            v-for="item in skillOptions"
            :key="item.id"
            :label="item.label || item.name"
            :value="item.id"
          />
        </ElSelect>
      </ElFormItem>
      <!-- 关联知识库：支持多选，每个知识库需配置相似度与 TopK -->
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
          <div v-else class="mt-1 text-xs text-g-500">未选择知识库，可多选并分别配置检索参数</div>
        </div>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ArtButtonDebounce type="primary" @click="handleSubmit">提交</ArtButtonDebounce>
    </template>

    <KnowledgeSelectDialog
      v-model:visible="knowledgeSelectVisible"
      v-model:model-value="knowledgeItems"
    />
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules, UploadUserFile } from 'element-plus'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtUpload from '@/components/core/forms/art-upload/index.vue'
  import {
    fetchGetAiRoleDetail,
    fetchPostAiRoleEdit,
    fetchPostAiRoleSubmit
  } from '@/api/ai/ai-role'
  import { fetchGetAiModelSelectList } from '@/api/ai/ai-model'
  import { fetchGetAiToolOptions } from '@/api/ai/ai-tool'
  import { fetchGetAiMcpOptions } from '@/api/ai/ai-mcp'
  import { fetchGetAiSkillOptions } from '@/api/ai/ai-skill'
  import { fetchGetAiKnowledgeSelectList } from '@/api/ai/ai-knowledge'
  import KnowledgeSelectDialog from '@/views/ai/knowledge/modules/knowledge-select-dialog.vue'
  import {
    parseKnowledgeConfig,
    buildChatOptions,
    validateKnowledgeConfig
  } from '@/views/ai/knowledge/utils/knowledge-config'

  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  type AiRoleFormData = Api.AiRoleManage.AiRoleFormData & {
    uploadRoleAvatar: UploadUserFile[]
    toolNames: string[]
    mcpIds: string[]
    skillIds: string[]
  }

  const initFormDataParam: AiRoleFormData = markRaw({
    id: '',
    roleName: '',
    roleAvatar: '',
    remark: '',
    systemPrompt: '',
    modelId: '',
    chatOptions: { tools: [], mcpIds: [], skillIds: [] },
    toolNames: [],
    mcpIds: [],
    skillIds: [],
    uploadRoleAvatar: []
  })

  /** 可用模型选项 */
  const modelOptions = ref<Api.AiModelManage.AiModelListItem[]>([])

  /** 可用工具选项 */
  const toolOptions = ref<Api.AiToolManage.AiToolOption[]>([])

  /** 可用 MCP 选项 */
  const mcpOptions = ref<Api.AiMcpManage.AiMcpListItem[]>([])

  /** 可用 Skill 选项 */
  const skillOptions = ref<Api.AiSkillManage.AiSkillListItem[]>([])

  /** 知识库选择弹窗显隐 */
  const knowledgeSelectVisible = ref(false)
  /** 已选知识库配置（含相似度、TopK） */
  const knowledgeItems = ref<Api.AiKnowledgeManage.AiKnowledgeConfigItem[]>([])
  /** 知识库元数据映射，用于编辑回填时还原名称 */
  const knowledgeMetaMap = ref(new Map<string, Api.AiKnowledgeManage.AiKnowledgeListItem>())

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  // 对话框显示控制
  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const dialogType = computed(() => props.type)

  // 表单实例
  const formRef = ref<FormInstance>()

  // 表单数据
  const formData = reactive({ ...initFormDataParam })

  // 表单验证规则
  const rules: FormRules = {
    roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
    systemPrompt: [{ required: true, message: '请输入角色设定（系统提示词）', trigger: 'blur' }]
  }

  /**
   * 加载可用模型、工具、MCP 与 Skill 列表
   */
  const loadOptions = async () => {
    const [models, tools, mcps, skills] = await Promise.all([
      fetchGetAiModelSelectList({
        status: 1,
        modelType: 'CHAT'
      }),
      fetchGetAiToolOptions(),
      fetchGetAiMcpOptions(),
      fetchGetAiSkillOptions()
    ])
    modelOptions.value = models
    toolOptions.value = tools
    mcpOptions.value = mcps
    skillOptions.value = skills
  }

  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.dataId
    if (!isEdit) {
      Object.assign(formData, initFormDataParam)
      knowledgeItems.value = []
      return
    }
    fetchGetAiRoleDetail(props.dataId).then(async (res) => {
      // 加载知识库元数据，用于回填已选配置的名称
      const knowledgeList = await fetchGetAiKnowledgeSelectList()
      knowledgeMetaMap.value = new Map(knowledgeList.map((item) => [item.id, item]))
      knowledgeItems.value = parseKnowledgeConfig(res.chatOptions, knowledgeMetaMap.value)
      Object.assign(formData, {
        ...res,
        toolNames: res.chatOptions?.tools || [],
        mcpIds: res.chatOptions?.mcpIds || [],
        skillIds: res.chatOptions?.skillIds || [],
        uploadRoleAvatar: res.roleAvatar
          ? [{ uid: res.id || '-1', url: res.roleAvatar, name: 'avatar', status: 'success' }]
          : []
      })
    })
  }

  /**
   * 监听对话框状态变化
   * 当对话框打开时初始化表单数据并清除验证状态
   */
  watch(
    () => [props.visible, props.type, props.dataId],
    ([visible]) => {
      if (visible) {
        loadOptions()
        initFormData()
        nextTick(() => {
          formRef.value?.clearValidate()
        })
      }
    },
    { immediate: true }
  )

  /**
   * 提交表单
   * 验证通过后触发提交事件
   */
  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (valid) {
        // 校验知识库检索参数
        const knowledgeError = validateKnowledgeConfig(knowledgeItems.value)
        if (knowledgeError) {
          ElMessage.warning(knowledgeError)
          return
        }
        // 从上传组件中提取头像 URL
        if (formData.uploadRoleAvatar.length > 0) {
          formData.roleAvatar = formData.uploadRoleAvatar[0].url || ''
        }
        const submitData: Api.AiRoleManage.AiRoleFormData = {
          id: formData.id,
          roleName: formData.roleName,
          roleAvatar: formData.roleAvatar,
          remark: formData.remark,
          systemPrompt: formData.systemPrompt,
          modelId: formData.modelId,
          chatOptions: buildChatOptions({
            tools: formData.toolNames,
            mcpIds: formData.mcpIds,
            skillIds: formData.skillIds,
            knowledgeItems: knowledgeItems.value
          })
        }
        if (dialogType.value !== 'add' && formData.id) {
          await fetchPostAiRoleEdit(submitData)
        } else {
          await fetchPostAiRoleSubmit(submitData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
