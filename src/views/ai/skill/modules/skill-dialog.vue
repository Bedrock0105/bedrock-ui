<!--
  Skill 新增 / 编辑 / 导入统一大弹窗
  - 顶栏：label/remark 可编；name/description 只读（来自根级 SKILL.md）
  - 左树：新建文件夹/文件、上传；右栏：文本编辑或图片预览
  - 导入 zip = 整树替换；列表可通过 ref 调用 handleImportClick
-->
<template>
  <ElDialog
    v-model="dialogVisible"
    width="90%"
    align-center
    destroy-on-close
    class="skill-dialog"
    append-to-body
    :before-close="handleBeforeClose"
  >
    <template #header="{ titleId, titleClass }">
      <div class="skill-dialog-header flex items-center justify-between gap-3 pr-6">
        <span :id="titleId" :class="titleClass">{{ dialogTitle }}</span>
        <ElButton
          size="small"
          :loading="importing"
          :disabled="importing"
          @click="handleImportClick()"
        >
          导入
        </ElButton>
      </div>
    </template>

    <div
      v-loading="importing"
      class="skill-dialog-body flex flex-col"
      element-loading-text="正在解析 Skill 压缩包…"
    >
      <div class="shrink-0 border-b border-g-300 px-1 pb-2">
        <ElForm
          label-position="top"
          size="small"
          class="skill-meta-form grid grid-cols-1 md:grid-cols-2 gap-x-3"
        >
          <ElFormItem>
            <template #label>
              <component
                :is="createLabelTooltip('展示名称', '用户可见的 Skill 名称，可与技能标识不同')"
              />
            </template>
            <ElInput v-model="form.label" placeholder="请输入展示名称" maxlength="100" clearable />
          </ElFormItem>
          <ElFormItem>
            <template #label>
              <component :is="createLabelTooltip('备注', '内部备注，不对模型暴露')" />
            </template>
            <ElInput v-model="form.remark" placeholder="可选备注" maxlength="500" clearable />
          </ElFormItem>
          <ElFormItem>
            <template #label>
              <component
                :is="
                  createLabelTooltip(
                    '技能标识',
                    '来自根目录 SKILL.md frontmatter 的 name，保存时由服务端解析覆盖'
                  )
                "
              />
            </template>
            <ElInput :model-value="form.name" disabled placeholder="编辑 SKILL.md 后自动更新" />
          </ElFormItem>
          <ElFormItem>
            <template #label>
              <component
                :is="
                  createLabelTooltip(
                    '技能描述',
                    '来自 SKILL.md frontmatter 的 description，供模型语义匹配'
                  )
                "
              />
            </template>
            <ElInput
              :model-value="form.description"
              type="textarea"
              :rows="1"
              disabled
              placeholder="编辑 SKILL.md 后自动更新"
            />
          </ElFormItem>
        </ElForm>
      </div>

      <div
        class="flex flex-1 min-h-0 max-md:flex-col border border-g-300 rounded mt-2 overflow-hidden"
      >
        <div
          class="box-border w-56 shrink-0 h-full p-2 border-r border-g-300 max-md:w-full max-md:h-40 max-md:border-r-0 flex flex-col min-h-0"
        >
          <div class="skill-tree-toolbar flex items-center justify-between mb-2 shrink-0">
            <span class="text-sm text-g-600 shrink-0">文件列表</span>
            <div class="flex items-center gap-0.5">
              <ElTooltip content="新建文件夹" placement="top">
                <button type="button" class="skill-tree-icon-btn" @click="handleNewFolder">
                  <ArtSvgIcon icon="ri:folder-add-line" />
                </button>
              </ElTooltip>
              <ElTooltip content="新建文件" placement="top">
                <button type="button" class="skill-tree-icon-btn" @click="handleNewFile">
                  <ArtSvgIcon icon="ri:file-add-line" />
                </button>
              </ElTooltip>
              <ElTooltip content="上传文件" placement="top">
                <button type="button" class="skill-tree-icon-btn" @click="triggerUpload">
                  <ArtSvgIcon icon="ri:upload-2-line" />
                </button>
              </ElTooltip>
            </div>
          </div>

          <ElScrollbar class="flex-1 min-h-0">
            <ElTree
              ref="treeRef"
              :data="form.files"
              node-key="_key"
              highlight-current
              default-expand-all
              :expand-on-click-node="false"
              :props="{ label: 'name', children: 'children' }"
              @node-click="handleNodeClick"
            >
              <template #default="{ data }">
                <div class="flex items-center gap-1 w-full min-w-0 pr-1 group">
                  <ArtSvgIcon :icon="treeNodeIcon(data)" class="shrink-0 text-g-500" />
                  <span class="truncate flex-1 text-sm">{{ data.name }}</span>
                  <template v-if="!isSkillMdNode(data)">
                    <!-- ArtSvgIcon 不透传事件，点击须绑在外层 -->
                    <button
                      type="button"
                      class="shrink-0 opacity-0 group-hover:opacity-100 text-g-500 c-p p-0 border-0 bg-transparent inline-flex"
                      @click.stop="handleRename(data)"
                    >
                      <ArtSvgIcon icon="ri:edit-line" />
                    </button>
                    <button
                      type="button"
                      class="shrink-0 opacity-0 group-hover:opacity-100 text-error c-p p-0 border-0 bg-transparent inline-flex"
                      @click.stop="handleDeleteNode(data)"
                    >
                      <ArtSvgIcon icon="ri:delete-bin-line" />
                    </button>
                  </template>
                </div>
              </template>
            </ElTree>
          </ElScrollbar>
        </div>

        <div class="box-border flex flex-col flex-1 h-full min-w-0 min-h-0 p-3">
          <template v-if="currentNode">
            <div class="text-sm font-medium mb-2 truncate shrink-0">{{ currentNode.name }}</div>
            <template v-if="currentNode.nodeType === 'DIRECTORY'">
              <ElEmpty description="文件夹节点，请选择文件进行编辑" />
            </template>
            <template v-else-if="currentNode.isText === 1 || isTextLike(currentNode)">
              <ElInput
                v-model="currentNode.content"
                type="textarea"
                class="skill-editor flex-1"
                resize="none"
                @input="onTextContentInput"
              />
            </template>
            <template v-else-if="isImageFileName(currentNode.name) && currentNode.fileUrl">
              <div class="flex-1 flex items-center justify-center overflow-auto">
                <ElImage
                  :src="currentNode.fileUrl"
                  fit="contain"
                  class="max-w-full max-h-full"
                  :preview-src-list="[currentNode.fileUrl]"
                />
              </div>
            </template>
            <template v-else>
              <ElEmpty
                :description="
                  currentNode.fileUrl ? '该二进制文件暂不支持预览' : '无文件地址，请重新上传'
                "
              />
            </template>
          </template>
          <ElEmpty v-else description="请选择左侧文件" />
        </div>
      </div>
    </div>

    <template #footer>
      <ElButton @click="handleCancel">取消</ElButton>
      <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
    </template>

    <input
      ref="zipInputRef"
      type="file"
      accept=".zip,application/zip"
      class="hidden"
      @change="onZipSelected"
    />
    <input ref="uploadInputRef" type="file" class="hidden" @change="onUploadSelected" />
  </ElDialog>
</template>

<script setup lang="ts">
  import { createLabelTooltip } from '@/utils/form/label-tooltip'

  import {
    fetchGetAiSkillDetail,
    fetchPostAiSkillParseFile,
    fetchPostAiSkillParseZip,
    fetchPostAiSkillSubmit,
    fetchPutAiSkillEdit
  } from '@/api/ai/ai-skill'
  import {
    createDefaultFileTree,
    createDirNode,
    createTextFileNode,
    ensureNodeKeys,
    extFromName,
    findNodeByKey,
    findRootSkillMd,
    fromParseFileResult,
    isImageFileName,
    parseSkillMdFrontMatter,
    resolveMountParent,
    toSubmitFiles,
    type AiSkillFileNode
  } from '../utils/skill-file'

  defineOptions({ name: 'AiSkillDialog' })

  interface Props {
    visible: boolean
    type: 'add' | 'edit' | 'import'
    dataId?: string
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'success'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const dialogTitle = computed(() => {
    if (props.type === 'edit') return '编辑 Skill'
    if (props.type === 'import') return '导入 Skill'
    return '新增 Skill'
  })

  const form = reactive({
    id: '' as string | undefined,
    label: '',
    name: '',
    description: '',
    remark: '',
    files: createDefaultFileTree() as AiSkillFileNode[]
  })

  const saving = ref(false)
  const importing = ref(false)
  const currentKey = ref<string | null>(null)
  const treeRef = ref()
  const zipInputRef = ref<HTMLInputElement | null>(null)
  const uploadInputRef = ref<HTMLInputElement | null>(null)
  const dirtyTree = ref(false)
  /** 打开弹窗后的 label/remark 快照，用于关闭确认 */
  const initialMeta = ref({ label: '', remark: '' })
  /** 保存成功后跳过未保存确认 */
  const closingAfterSave = ref(false)

  const isEdit = computed(() => props.type === 'edit' && !!props.dataId)

  const isDirty = computed(
    () =>
      dirtyTree.value ||
      form.label !== initialMeta.value.label ||
      form.remark !== initialMeta.value.remark
  )

  const currentNode = computed(() => {
    if (!currentKey.value) return null
    return findNodeByKey(form.files, currentKey.value)?.node ?? null
  })

  const isSkillMdNode = (node: AiSkillFileNode) =>
    node.nodeType === 'FILE' && node.name.toLowerCase() === 'skill.md'

  const isTextLike = (node: AiSkillFileNode) =>
    node.isText === 1 || (!node.fileUrl && node.content != null)

  const treeNodeIcon = (data: AiSkillFileNode) => {
    if (data.nodeType === 'DIRECTORY') return 'ri:folder-3-line'
    if (extFromName(data.name) === 'md') return 'ri:markdown-line'
    return 'ri:file-text-line'
  }

  const syncMetaFromSkillMd = () => {
    const md = findRootSkillMd(form.files)
    if (!md) {
      form.name = ''
      form.description = ''
      return
    }
    const { name, description } = parseSkillMdFrontMatter(md.content)
    form.name = name
    form.description = description
  }

  const selectNode = (key: string) => {
    currentKey.value = key
    nextTick(() => {
      treeRef.value?.setCurrentKey?.(key)
    })
  }

  const selectDefaultNode = () => {
    const md = findRootSkillMd(form.files)
    if (md?._key) selectNode(md._key)
    else if (form.files[0]?._key) selectNode(form.files[0]._key!)
  }

  const captureMetaSnapshot = () => {
    initialMeta.value = { label: form.label, remark: form.remark }
  }

  const resetBlankForm = () => {
    Object.assign(form, {
      id: '',
      label: '',
      name: '',
      description: '',
      remark: '',
      files: createDefaultFileTree()
    })
    dirtyTree.value = false
    syncMetaFromSkillMd()
    selectDefaultNode()
  }

  const applyDetail = (
    detail: Api.AiSkillManage.AiSkillDetail | Api.AiSkillManage.AiSkillFormData
  ) => {
    form.id = detail.id || ''
    form.label = detail.label || detail.name || ''
    form.name = detail.name || ''
    form.description = detail.description || ''
    form.remark = detail.remark || ''
    form.files = ensureNodeKeys(detail.files || [])
    dirtyTree.value = false
    syncMetaFromSkillMd()
    selectDefaultNode()
  }

  const loadForm = async () => {
    if (props.type === 'edit' && props.dataId) {
      const detail = await fetchGetAiSkillDetail(props.dataId)
      applyDetail(detail)
      captureMetaSnapshot()
      return
    }
    resetBlankForm()
    captureMetaSnapshot()
  }

  watch(
    () => [props.visible, props.type, props.dataId] as const,
    ([visible]) => {
      if (visible) {
        closingAfterSave.value = false
        loadForm()
      }
    },
    { immediate: true }
  )

  const confirmDiscard = async () => {
    try {
      await ElMessageBox.confirm('关闭将丢失未保存的修改，是否继续？', '关闭确认', {
        type: 'warning',
        confirmButtonText: '仍要关闭',
        cancelButtonText: '继续编辑'
      })
      return true
    } catch {
      return false
    }
  }

  const handleBeforeClose = async (done: (cancel?: boolean) => void) => {
    if (closingAfterSave.value) {
      closingAfterSave.value = false
      done()
      return
    }
    if (!isDirty.value) {
      done()
      return
    }
    const ok = await confirmDiscard()
    if (ok) done()
  }

  const handleCancel = () => {
    dialogVisible.value = false
  }

  const handleNodeClick = (data: AiSkillFileNode) => {
    if (data._key) selectNode(data._key)
  }

  const onTextContentInput = () => {
    dirtyTree.value = true
    const node = currentNode.value
    if (!node) return
    node.fileSize = new TextEncoder().encode(node.content || '').length
    if (isSkillMdNode(node)) {
      syncMetaFromSkillMd()
    }
  }

  const appendNode = (node: AiSkillFileNode) => {
    const { list } = resolveMountParent(form.files, currentKey.value)
    node.sort = list.length
    list.push(node)
    dirtyTree.value = true
    if (node._key) selectNode(node._key)
  }

  const handleNewFile = async () => {
    const { value } = await ElMessageBox.prompt('请输入文件名（含扩展名）', '新建文件', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /^.+\..+$/,
      inputErrorMessage: '请输入带扩展名的文件名',
      inputValue: 'notes.md'
    }).catch(() => ({ value: '' }))
    if (!value?.trim()) return
    appendNode(createTextFileNode(value.trim()))
  }

  const handleNewFolder = async () => {
    const { value } = await ElMessageBox.prompt('请输入文件夹名', '新建文件夹', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /^.+$/,
      inputErrorMessage: '名称不能为空',
      inputValue: 'scripts'
    }).catch(() => ({ value: '' }))
    if (!value?.trim()) return
    appendNode(createDirNode(value.trim()))
  }

  const triggerUpload = () => {
    uploadInputRef.value?.click()
  }

  const onUploadSelected = async (e: Event) => {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
      const item = await fetchPostAiSkillParseFile(file)
      appendNode(fromParseFileResult(item))
      ElMessage.success('上传解析成功')
    } catch {
      /* http 已提示 */
    }
  }

  const handleRename = async (data: AiSkillFileNode) => {
    if (isSkillMdNode(data)) return
    const { value } = await ElMessageBox.prompt('请输入新名称', '重命名', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputValue: data.name,
      inputPattern: /^.+$/,
      inputErrorMessage: '名称不能为空'
    }).catch(() => ({ value: '' }))
    if (!value?.trim() || value.trim() === data.name) return
    data.name = value.trim()
    dirtyTree.value = true
  }

  const handleDeleteNode = (data: AiSkillFileNode) => {
    if (!data._key || isSkillMdNode(data)) return
    ElMessageBox.confirm(`确定删除「${data.name}」吗？`, '删除确认', {
      type: 'warning'
    }).then(() => {
      const found = findNodeByKey(form.files, data._key!)
      if (!found) return
      const idx = found.siblings.findIndex((n) => n._key === data._key)
      if (idx >= 0) found.siblings.splice(idx, 1)
      dirtyTree.value = true
      if (currentKey.value === data._key) {
        const md = findRootSkillMd(form.files)
        currentKey.value = md?._key || null
      }
    })
  }

  /** @param skipConfirm 列表刚打开空白表时传 true，跳过替换确认 */
  const handleImportClick = async (skipConfirm = false) => {
    if (!skipConfirm && (dirtyTree.value || isEdit.value || form.files.length > 1)) {
      try {
        await ElMessageBox.confirm(
          '导入将替换当前文件树，未包含在压缩包中的文件将丢失，是否继续？',
          '导入确认',
          { type: 'warning', confirmButtonText: '继续导入', cancelButtonText: '取消' }
        )
      } catch {
        return
      }
    }
    zipInputRef.value?.click()
  }

  defineExpose({ handleImportClick })

  const onZipSelected = async (e: Event) => {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    importing.value = true
    try {
      const detail = await fetchPostAiSkillParseZip(file)
      form.files = ensureNodeKeys(detail.files || [])
      form.name = detail.name || ''
      form.description = detail.description || ''
      form.label = detail.label || detail.name || form.label
      dirtyTree.value = true
      syncMetaFromSkillMd()
      selectDefaultNode()
      ElMessage.success('导入成功，已替换文件树')
    } catch {
      /* http 已提示 */
    } finally {
      importing.value = false
    }
  }

  const handleSave = async () => {
    if (!form.label?.trim()) {
      ElMessage.warning('请填写展示名称')
      return
    }
    if (!findRootSkillMd(form.files)) {
      ElMessage.warning('根目录必须包含 SKILL.md')
      return
    }
    syncMetaFromSkillMd()
    saving.value = true
    try {
      const payload: Api.AiSkillManage.AiSkillFormData = {
        id: form.id || undefined,
        label: form.label.trim(),
        remark: form.remark || undefined,
        files: toSubmitFiles(form.files)
      }
      if (isEdit.value) {
        payload.id = props.dataId
        await fetchPutAiSkillEdit(payload)
      } else {
        await fetchPostAiSkillSubmit(payload)
      }
      ElMessage.success('保存成功')
      closingAfterSave.value = true
      dirtyTree.value = false
      dialogVisible.value = false
      emit('success')
    } finally {
      saving.value = false
    }
  }
</script>

<style scoped>
  .skill-dialog-header {
    width: 100%;
  }

  .skill-tree-icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--el-color-primary);
    cursor: pointer;
    border-radius: 4px;
  }

  .skill-tree-icon-btn:hover {
    background: var(--el-fill-color-light);
  }

  .skill-dialog-body {
    height: 70vh;
    min-height: 480px;
  }

  .skill-meta-form :deep(.el-form-item) {
    margin-bottom: 6px;
  }

  .skill-meta-form :deep(.el-form-item__label) {
    margin-bottom: 2px !important;
    line-height: 1.2;
  }

  .skill-editor {
    height: 100%;
  }

  .skill-editor :deep(.el-textarea__inner) {
    height: 100% !important;
    min-height: 200px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    line-height: 1.5;
  }
</style>

<style>
  .skill-dialog.el-dialog {
    max-width: 1280px;
  }

  .skill-dialog .el-dialog__body {
    padding-top: 8px;
    padding-bottom: 8px;
  }

  .skill-dialog .el-dialog__header {
    padding-bottom: 8px;
    margin-right: 0;
  }
</style>
