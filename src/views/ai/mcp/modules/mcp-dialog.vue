<!--
  MCP 配置弹窗
  - SSE / StreamableHTTP：url + endpoint + headers（键值对）
  - STDIO：Claude Desktop JSON（等宽代码区 + 格式化）
  - 「连通性测试」只临时 listTools，不写入 McpManager
-->
<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加 MCP' : '编辑 MCP'"
    width="720px"
    align-center
    destroy-on-close
    class="mcp-dialog"
  >
    <ElForm
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-position="top"
      class="mcp-form"
      @submit.prevent
    >
      <!-- 基础信息 -->
      <section class="mcp-section">
        <div class="mcp-section__title">基础信息</div>
        <div class="mcp-grid">
          <ElFormItem label="名称" prop="name" class="mcp-grid__full">
            <ElInput
              v-model="formData.name"
              placeholder="如 my-filesystem（建议英文标识，创建后不可修改）"
              :disabled="dialogType === 'edit'"
              maxlength="100"
              show-word-limit
            />
          </ElFormItem>
          <ElFormItem label="传输类型" prop="type" class="mcp-grid__full">
            <div class="transport-cards">
              <button
                v-for="item in transportOptions"
                :key="item.value"
                type="button"
                class="transport-card"
                :class="{ 'is-active': formData.type === item.value }"
                @click="selectTransport(item.value)"
              >
                <span class="transport-card__name">{{ item.label }}</span>
                <span class="transport-card__desc">{{ item.desc }}</span>
              </button>
            </div>
          </ElFormItem>
          <ElFormItem label="描述" prop="remark" class="mcp-grid__full">
            <ElInput
              v-model="formData.remark"
              type="textarea"
              :rows="2"
              placeholder="可选，说明此 MCP 的用途"
              maxlength="500"
              show-word-limit
            />
          </ElFormItem>
        </div>
      </section>

      <!-- HTTP 连接 -->
      <section v-if="isHttpTransport" class="mcp-section">
        <div class="mcp-section__title">连接配置</div>
        <div class="mcp-grid">
          <ElFormItem label="Base URL" prop="url" :required="true" class="mcp-grid__full">
            <ElInput v-model="formData.url" placeholder="https://mcp.example.com" clearable>
              <template #prefix>
                <span class="input-prefix">URL</span>
              </template>
            </ElInput>
          </ElFormItem>
          <ElFormItem label="Endpoint" prop="endpoint">
            <ElInput
              v-model="formData.endpoint"
              :placeholder="formData.type === 'SSE' ? '默认 /sse' : '默认 /mcp'"
              clearable
            />
          </ElFormItem>
          <ElFormItem label="请求头" prop="headers" class="mcp-grid__full">
            <div class="kv-editor">
              <div v-if="headerRows.length === 0" class="kv-editor__empty">
                暂无请求头，可添加 Authorization 等
              </div>
              <div v-for="(row, index) in headerRows" :key="index" class="kv-editor__row">
                <ElInput v-model="row.key" placeholder="Header 名" class="kv-editor__key" />
                <ElInput v-model="row.value" placeholder="Header 值" class="kv-editor__value" />
                <ElButton
                  :icon="Delete"
                  text
                  type="danger"
                  class="kv-editor__remove"
                  @click="removeHeaderRow(index)"
                />
              </div>
              <ElButton type="primary" plain size="small" :icon="Plus" @click="addHeaderRow">
                添加请求头
              </ElButton>
            </div>
          </ElFormItem>
        </div>
      </section>

      <!-- STDIO -->
      <section v-if="formData.type === 'STDIO'" class="mcp-section">
        <div class="mcp-section__title">STDIO 配置</div>
        <ElFormItem label="Servers JSON" prop="stdioServersJson" :required="true">
          <div class="code-editor">
            <div class="code-editor__toolbar">
              <span class="code-editor__hint">Claude Desktop 格式，可含或不含 mcpServers 外壳</span>
              <div class="code-editor__actions">
                <ElButton size="small" text type="primary" @click="formatStdioJson">
                  格式化
                </ElButton>
                <ElButton size="small" text @click="fillStdioExample">示例</ElButton>
              </div>
            </div>
            <textarea
              v-model="formData.stdioServersJson"
              class="code-editor__textarea"
              spellcheck="false"
              :placeholder="STDIO_PLACEHOLDER"
              @blur="formRef?.validateField('stdioServersJson')"
            />
          </div>
        </ElFormItem>
      </section>

      <!-- 高级 -->
      <section class="mcp-section mcp-section--muted">
        <div class="mcp-section__title">
          高级选项
          <span class="mcp-section__sub">均可留空，使用默认值</span>
        </div>
        <div class="mcp-grid mcp-grid--3">
          <ElFormItem label="Client Name" prop="clientName">
            <ElInput v-model="formData.clientName" placeholder="spring-ai-mcp-client" clearable />
          </ElFormItem>
          <ElFormItem label="版本" prop="version">
            <ElInput v-model="formData.version" placeholder="1.0.0" clearable />
          </ElFormItem>
          <ElFormItem label="超时（秒）" prop="requestTimeoutSeconds">
            <ElInputNumber
              v-model="formData.requestTimeoutSeconds"
              :min="0"
              :max="600"
              controls-position="right"
              class="w-full"
              placeholder="30"
            />
          </ElFormItem>
        </div>
      </section>
    </ElForm>

    <!-- 连通性测试结果 -->
    <div v-if="testTools.length > 0" class="test-result">
      <div class="test-result__head">
        <span class="test-result__title">连通成功</span>
        <span class="test-result__count">{{ testTools.length }} 个工具</span>
      </div>
      <ul class="test-result__list">
        <li v-for="(tool, idx) in testTools" :key="idx" class="test-result__item">
          <span class="test-result__name">{{ tool.name || 'unnamed' }}</span>
          <span v-if="tool.description" class="test-result__desc">{{ tool.description }}</span>
        </li>
      </ul>
    </div>

    <template #footer>
      <div class="mcp-footer">
        <ElButton :loading="testing" @click="handleTest">连通性测试</ElButton>
        <div class="mcp-footer__right">
          <ElButton @click="dialogVisible = false">取消</ElButton>
          <ArtButtonDebounce type="primary" @click="handleSubmit">提交</ArtButtonDebounce>
        </div>
      </div>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { Delete, Plus } from '@element-plus/icons-vue'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { useDict } from '@/utils'
  import {
    fetchGetAiMcpDetail,
    fetchPostAiMcpEdit,
    fetchPostAiMcpSubmit,
    fetchPostAiMcpTest
  } from '@/api/ai/ai-mcp'

  const transportDict = useDict('aiMcpTransportType')

  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  type AiMcpFormData = Api.AiMcpManage.AiMcpFormData

  interface HeaderRow {
    key: string
    value: string
  }

  const TRANSPORT_DESC: Record<string, string> = {
    SSE: 'HTTP + Server-Sent Events',
    STREAMABLE_HTTP: 'HTTP Streamable 传输',
    STDIO: '本地子进程标准输入输出'
  }

  /** 真实换行；HTML attribute 里写 \\n 只会显示字面量 */
  const STDIO_PLACEHOLDER = `{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/tmp"]
    }
  }
}`

  const STDIO_EXAMPLE = STDIO_PLACEHOLDER

  const initFormDataParam: AiMcpFormData = markRaw({
    id: '',
    name: '',
    type: 'SSE',
    url: '',
    endpoint: '',
    headers: undefined,
    stdioServersJson: '',
    clientName: '',
    version: '',
    requestTimeoutSeconds: undefined,
    remark: ''
  })

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const dialogType = computed(() => props.type)
  const formRef = ref<FormInstance>()
  const formData = reactive({ ...initFormDataParam })
  const headerRows = ref<HeaderRow[]>([])
  const testing = ref(false)
  const testTools = ref<Api.AiMcpManage.AiMcpToolItem[]>([])

  const isHttpTransport = computed(
    () => formData.type === 'SSE' || formData.type === 'STREAMABLE_HTTP'
  )

  const transportOptions = computed(() =>
    transportDict.getFormOptions(formData.type).map((item) => ({
      ...item,
      desc: TRANSPORT_DESC[item.value] || ''
    }))
  )

  const rules = computed<FormRules>(() => ({
    name: [
      { required: true, message: '请输入名称', trigger: 'blur' },
      {
        pattern: /^[a-zA-Z][a-zA-Z0-9_-]*$/,
        message: '建议使用英文标识，如 my-mcp、filesystem',
        trigger: 'blur'
      }
    ],
    type: [{ required: true, message: '请选择传输类型', trigger: 'change' }],
    url: [
      {
        required: isHttpTransport.value,
        validator: (_rule, _value, callback) => {
          if (isHttpTransport.value && !formData.url?.trim()) {
            callback(new Error('请输入 Base URL'))
            return
          }
          callback()
        },
        trigger: 'blur'
      }
    ],
    stdioServersJson: [
      {
        required: formData.type === 'STDIO',
        validator: (_rule, _value, callback) => {
          if (formData.type !== 'STDIO') {
            callback()
            return
          }
          const text = formData.stdioServersJson?.trim()
          if (!text) {
            callback(new Error('请输入 STDIO JSON'))
            return
          }
          try {
            const parsed = JSON.parse(text)
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
              callback(new Error('STDIO JSON 必须是对象'))
              return
            }
            callback()
          } catch {
            callback(new Error('STDIO JSON 格式不正确'))
          }
        },
        trigger: 'blur'
      }
    ]
  }))

  const selectTransport = (type: string) => {
    formData.type = type
    nextTick(() => {
      formRef.value?.clearValidate(['url', 'stdioServersJson'])
    })
  }

  const addHeaderRow = () => {
    headerRows.value.push({ key: '', value: '' })
  }

  const removeHeaderRow = (index: number) => {
    headerRows.value.splice(index, 1)
  }

  /** 键值行 → headers Map；空行忽略 */
  const buildHeaders = (): Record<string, string> | undefined => {
    const map: Record<string, string> = {}
    for (const row of headerRows.value) {
      const key = row.key?.trim()
      if (!key) continue
      map[key] = row.value ?? ''
    }
    return Object.keys(map).length > 0 ? map : undefined
  }

  const headersToRows = (headers?: Record<string, string>) => {
    if (!headers || Object.keys(headers).length === 0) {
      headerRows.value = []
      return
    }
    headerRows.value = Object.entries(headers).map(([key, value]) => ({ key, value }))
  }

  const formatStdioJson = () => {
    const text = formData.stdioServersJson?.trim()
    if (!text) {
      ElMessage.warning('请先输入 JSON')
      return
    }
    try {
      formData.stdioServersJson = JSON.stringify(JSON.parse(text), null, 2)
      ElMessage.success('已格式化')
    } catch {
      ElMessage.error('JSON 格式不正确，无法格式化')
    }
  }

  const fillStdioExample = () => {
    formData.stdioServersJson = STDIO_EXAMPLE
  }

  const buildPayload = (): AiMcpFormData => ({
    id: formData.id,
    name: formData.name,
    type: formData.type,
    url: formData.url,
    endpoint: formData.endpoint,
    headers: isHttpTransport.value ? buildHeaders() : undefined,
    stdioServersJson: formData.type === 'STDIO' ? formData.stdioServersJson : undefined,
    clientName: formData.clientName,
    version: formData.version,
    requestTimeoutSeconds: formData.requestTimeoutSeconds,
    remark: formData.remark
  })

  const initFormData = () => {
    testTools.value = []
    const isEdit = props.type === 'edit' && props.dataId
    if (!isEdit) {
      Object.assign(formData, initFormDataParam)
      headerRows.value = []
      return
    }
    fetchGetAiMcpDetail(props.dataId).then((res) => {
      Object.assign(formData, {
        ...initFormDataParam,
        ...res
      })
      headersToRows(res.headers)
    })
  }

  watch(
    () => [props.visible, props.type, props.dataId],
    ([visible]) => {
      if (visible) {
        initFormData()
        nextTick(() => formRef.value?.clearValidate())
      }
    },
    { immediate: true }
  )

  const handleTest = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      try {
        testing.value = true
        const payload = buildPayload()
        testTools.value = (await fetchPostAiMcpTest(payload)) || []
        ElMessage.success(
          testTools.value.length > 0
            ? `连接成功，发现 ${testTools.value.length} 个工具`
            : '连接成功，但未返回工具'
        )
      } catch (e: any) {
        testTools.value = []
        ElMessage.error(e?.message || '连通性测试失败')
      } finally {
        testing.value = false
      }
    })
  }

  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      try {
        const payload = buildPayload()
        if (dialogType.value !== 'add' && formData.id) {
          await fetchPostAiMcpEdit(payload)
        } else {
          await fetchPostAiMcpSubmit(payload)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      } catch (e: any) {
        if (e?.message) ElMessage.warning(e.message)
      }
    })
  }
</script>

<style scoped lang="scss">
  .mcp-form {
    max-height: min(68vh, 640px);
    overflow-y: auto;
    padding-right: 4px;
  }

  .mcp-section {
    margin-bottom: 20px;
    padding-bottom: 4px;

    &--muted {
      margin-bottom: 0;
      padding: 14px 14px 4px;
      border-radius: 10px;
      background: var(--el-fill-color-lighter);
    }

    &__title {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 12px;
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      letter-spacing: 0.02em;

      &::before {
        content: '';
        width: 3px;
        height: 12px;
        border-radius: 2px;
        background: var(--el-color-primary);
      }
    }

    &__sub {
      font-size: 12px;
      font-weight: 400;
      color: var(--el-text-color-secondary);
    }
  }

  .mcp-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0 16px;

    &--3 {
      grid-template-columns: 1fr 1fr 1fr;
    }

    &__full {
      grid-column: 1 / -1;
    }
  }

  .transport-cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    width: 100%;
  }

  .transport-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 12px 14px;
    border: 1px solid var(--el-border-color);
    border-radius: 10px;
    background: var(--el-bg-color);
    text-align: left;
    cursor: pointer;
    transition:
      border-color 0.2s ease,
      background-color 0.2s ease,
      box-shadow 0.2s ease;

    &:hover {
      border-color: var(--el-color-primary-light-5);
    }

    &.is-active {
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
      box-shadow: inset 0 0 0 1px var(--el-color-primary);
    }

    &__name {
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    &__desc {
      font-size: 11px;
      line-height: 1.4;
      color: var(--el-text-color-secondary);
    }
  }

  .input-prefix {
    font-size: 11px;
    font-weight: 600;
    color: var(--el-text-color-secondary);
    letter-spacing: 0.04em;
  }

  .kv-editor {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;

    &__empty {
      padding: 10px 12px;
      border: 1px dashed var(--el-border-color);
      border-radius: 8px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    &__row {
      display: grid;
      grid-template-columns: minmax(120px, 0.4fr) 1fr 36px;
      gap: 8px;
      align-items: center;
    }

    &__remove {
      justify-self: center;
    }
  }

  .code-editor {
    width: 100%;
    border: 1px solid var(--el-border-color);
    border-radius: 10px;
    overflow: hidden;
    background: #0f1419;

    &__toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 10px;
      background: #161b22;
      border-bottom: 1px solid #30363d;
    }

    &__hint {
      font-size: 11px;
      color: #8b949e;
    }

    &__actions {
      display: flex;
      gap: 2px;
      flex-shrink: 0;
    }

    &__textarea {
      display: block;
      width: 100%;
      min-height: 180px;
      max-height: 280px;
      padding: 12px 14px;
      border: 0;
      outline: none;
      resize: vertical;
      background: transparent;
      color: #e6edf3;
      font-family:
        ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New',
        monospace;
      font-size: 12.5px;
      line-height: 1.55;
      tab-size: 2;
      white-space: pre;
      overflow: auto;

      &::placeholder {
        color: #6e7681;
        white-space: pre;
      }
    }
  }

  .test-result {
    margin-top: 4px;
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid var(--el-color-success-light-5);
    background: var(--el-color-success-light-9);

    &__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    &__title {
      font-size: 13px;
      font-weight: 600;
      color: var(--el-color-success-dark-2);
    }

    &__count {
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    &__list {
      margin: 0;
      padding: 0;
      list-style: none;
      max-height: 120px;
      overflow: auto;
    }

    &__item {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 6px 0;
      border-top: 1px solid rgb(0 0 0 / 6%);
    }

    &__name {
      font-size: 12px;
      font-weight: 600;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      color: var(--el-text-color-primary);
    }

    &__desc {
      font-size: 11px;
      color: var(--el-text-color-secondary);
      line-height: 1.4;
    }
  }

  .mcp-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;

    &__right {
      display: flex;
      gap: 8px;
    }
  }

  @media (max-width: 768px) {
    .transport-cards,
    .mcp-grid,
    .mcp-grid--3 {
      grid-template-columns: 1fr;
    }

    .kv-editor__row {
      grid-template-columns: 1fr;
    }
  }
</style>
