<!-- 知识库文档管理：左文档 + 右分片（布局对齐 AI 聊天页） -->
<template>
  <div class="page-content flex !p-0 max-md:flex-col" :style="{ height: containerMinHeight }">
    <!-- 左侧文档列表 -->
    <div
      class="box-border w-64 shrink-0 h-full p-3 border-r border-g-300 max-md:w-full max-md:h-42 max-md:border-r-0 flex flex-col min-h-0"
    >
      <ElButton link type="primary" size="small" class="doc-back-btn" @click="handleBack">
        <ArtSvgIcon icon="ri:arrow-left-line" class="mr-1" />
        返回
      </ElButton>
      <div class="text-sm font-medium truncate px-1 mb-2">{{ knowledgeName || '知识库文档' }}</div>

      <div v-auth="'add'" class="w-full mb-2">
        <ElDropdown trigger="click" class="doc-add-dropdown w-full" @command="handleAddCommand">
          <ElButton type="primary" size="small" class="w-full">
            <ArtSvgIcon icon="ri:add-line" class="mr-1" />
            新建数据
            <ArtSvgIcon icon="ri:arrow-down-s-line" class="ml-auto" />
          </ElButton>
          <template #dropdown>
            <ElDropdownMenu>
              <ElDropdownItem command="manual">手动录入</ElDropdownItem>
              <ElDropdownItem command="file">上传文件</ElDropdownItem>
            </ElDropdownMenu>
          </template>
        </ElDropdown>
      </div>

      <ElInput
        v-model="docKeyword"
        placeholder="搜索文档"
        prefix-icon="Search"
        clearable
        size="small"
        class="mb-2 shrink-0"
      />

      <ElScrollbar class="flex-1 min-h-0">
        <div
          v-for="item in filteredDocs"
          :key="item.id"
          class="group flex-c p-2 mb-1 rounded-lg c-p tad-200 hover:bg-active-color/30"
          :class="{ 'bg-active-color': currentDocId === item.id, 'opacity-60': item.status === 0 }"
          @click="handleSelectDoc(item.id)"
        >
          <ElAvatar :size="32" class="shrink-0 doc-avatar">
            {{ item.docTitle.charAt(0) }}
          </ElAvatar>
          <div class="flex-1 min-w-0 ml-2">
            <div class="flex-cb gap-1">
              <span class="text-sm font-medium truncate">{{ item.docTitle }}</span>
              <ElTag v-if="item.status === 0" size="small" type="info">禁用</ElTag>
            </div>
            <div class="text-xs text-g-500 truncate">{{ getDocSubtitle(item) }}</div>
          </div>
          <ElDropdown trigger="click" @click.stop>
            <ArtSvgIcon
              icon="ri:more-2-fill"
              class="shrink-0 p-09 text-xl opacity-0 group-hover:opacity-100 text-g-500"
            />
            <template #dropdown>
              <ElDropdownMenu>
                <ElDropdownItem v-auth="'edit'" @click="handleToggleDocStatus(item)">
                  {{ item.status === 1 ? '禁用' : '启用' }}
                </ElDropdownItem>
                <ElDropdownItem
                  v-if="item.docSourceType === 'UPLOAD_FILE'"
                  v-auth="'edit'"
                  @click="handleResplitDoc(item)"
                >
                  重新拆分
                </ElDropdownItem>
                <ElDropdownItem v-auth="'edit'" @click="handleRenameDoc(item)">
                  重命名
                </ElDropdownItem>
                <ElDropdownItem v-auth="'delete'" divided @click="handleDeleteDoc(item)">
                  删除
                </ElDropdownItem>
              </ElDropdownMenu>
            </template>
          </ElDropdown>
        </div>
        <ElEmpty v-if="filteredDocs.length === 0" description="暂无文档" />
      </ElScrollbar>
    </div>

    <!-- 右侧分片区域 -->
    <div class="box-border flex flex-col flex-1 h-full min-w-0 min-h-0 max-md:h-[calc(70%-30px)]">
      <template v-if="currentDoc">
        <div class="flex-cb px-4 pt-4 pb-3 border-b border-g-300 shrink-0">
          <div class="min-w-0">
            <div class="text-base font-medium truncate">{{ currentDoc.docTitle }}</div>
            <div class="text-xs text-g-500 mt-1 truncate">
              {{ currentDoc.createTime || '' }}
              <template v-if="currentDoc.sliceMode">
                · {{ sliceModeDict.getLabel(currentDoc.sliceMode) || currentDoc.sliceMode }}
              </template>
              · {{ filteredChunks.length }} 个分片
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <ElButton
              v-if="currentDoc.docSourceType === 'UPLOAD_FILE'"
              v-auth="'edit'"
              size="small"
              @click="handleResplitDoc(currentDoc)"
            >
              重新拆分
            </ElButton>
            <ElButton v-auth="'add'" type="primary" size="small" @click="openChunkDialog('add')">
              新增分片
            </ElButton>
          </div>
        </div>

        <div class="px-4 py-3 shrink-0">
          <ElInput
            v-model="chunkKeyword"
            placeholder="搜索分片内容"
            prefix-icon="Search"
            clearable
            size="small"
          />
        </div>

        <ElScrollbar class="flex-1 min-h-0 px-4 pb-4">
          <div
            v-for="chunk in filteredChunks"
            :key="chunk.id"
            class="group flex gap-3 items-start w-full mb-4"
          >
            <div
              class="flex-c shrink-0 size-8 rounded-full bg-g-100 text-xs font-medium text-g-600"
            >
              {{ chunk.chunkNo }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex-cb gap-2 mb-1">
                <div class="flex items-center gap-2 text-xs text-g-500 min-w-0">
                  <span>{{ chunk.chunkTokenCount || 0 }} tokens</span>
                  <ElTag
                    size="small"
                    :type="embedStatusDict.getTagType(String(chunk.embedStatus ?? 0))"
                  >
                    {{ embedStatusDict.getLabel(String(chunk.embedStatus ?? 0)) }}
                  </ElTag>
                  <ElTag v-if="chunk.status === 0" size="small" type="info">禁用</ElTag>
                </div>
                <div class="flex items-center shrink-0">
                  <ElButton
                    link
                    type="primary"
                    size="small"
                    class="opacity-0 group-hover:opacity-100"
                    @click="toggleExpand(chunk.id)"
                  >
                    {{ expandedIds.has(chunk.id) ? '收起' : '展开' }}
                  </ElButton>
                  <ElDropdown trigger="click" @click.stop>
                    <ArtSvgIcon
                      icon="ri:more-2-fill"
                      class="shrink-0 p-09 text-xl opacity-0 group-hover:opacity-100 text-g-500"
                    />
                    <template #dropdown>
                      <ElDropdownMenu>
                        <ElDropdownItem v-auth="'edit'" @click="handleToggleChunkStatus(chunk)">
                          {{ chunk.status === 1 ? '禁用' : '启用' }}
                        </ElDropdownItem>
                        <ElDropdownItem v-auth="'edit'" @click="openChunkDialog('edit', chunk)">
                          编辑
                        </ElDropdownItem>
                        <ElDropdownItem v-auth="'delete'" divided @click="handleDeleteChunk(chunk)">
                          删除
                        </ElDropdownItem>
                      </ElDropdownMenu>
                    </template>
                  </ElDropdown>
                </div>
              </div>
              <div
                class="py-2.5 px-3.5 text-sm leading-relaxed rounded-lg !bg-active-color whitespace-pre-wrap break-words"
                :class="{ 'text-g-400': chunk.status === 0 }"
              >
                <template v-if="expandedIds.has(chunk.id)">
                  {{ expandedContent[chunk.id] || chunk.chunkContent }}
                </template>
                <template v-else>
                  {{ truncateContent(chunk.chunkContent) }}
                </template>
              </div>
            </div>
          </div>
          <ElEmpty v-if="filteredChunks.length === 0" description="暂无分片" />
        </ElScrollbar>
      </template>

      <ElEmpty v-else class="flex-1" description="请选择左侧文档查看分片" />
    </div>

    <ManualDocDialog
      v-model:visible="manualDialogVisible"
      :knowledge-id="knowledgeId"
      @submit="loadDocs"
    />

    <ElDialog v-model="renameVisible" title="重命名文档" width="420px" align-center>
      <ElInput v-model="renameTitle" placeholder="请输入文档标题" />
      <template #footer>
        <ElButton @click="renameVisible = false">取消</ElButton>
        <ArtButtonDebounce type="primary" @click="submitRename">确定</ArtButtonDebounce>
      </template>
    </ElDialog>

    <ChunkDialog
      v-model:visible="chunkDialogVisible"
      :type="chunkDialogType"
      :doc-id="currentDocId"
      :chunk="editingChunk"
      @submit="loadChunks"
    />
  </div>
</template>

<script setup lang="ts">
  /**
   * 知识库文档管理页
   * 左文档列表 + 右分片列表，布局对齐 AI 聊天页
   */
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { useAutoLayoutHeight } from '@/hooks/core/useLayoutHeight'
  import { fetchGetAiKnowledgeDetail } from '@/api/ai/ai-knowledge'
  import {
    fetchDelAiKnowledgeDocRemove,
    fetchGetAiKnowledgeDocList,
    fetchPutAiKnowledgeDocEdit,
    fetchPutAiKnowledgeDocEnableStatus
  } from '@/api/ai/ai-knowledge-doc'
  import {
    fetchDelAiKnowledgeChunkRemove,
    fetchGetAiKnowledgeChunkDetail,
    fetchGetAiKnowledgeChunkList,
    fetchPutAiKnowledgeChunkEnableStatus
  } from '@/api/ai/ai-knowledge-chunk'
  import { useDict } from '@/utils'
  import ManualDocDialog from './modules/manual-doc-dialog.vue'
  import ChunkDialog from './modules/chunk-dialog.vue'

  defineOptions({ name: 'AiKnowledgeDoc' })

  const route = useRoute()
  const router = useRouter()
  const { containerMinHeight } = useAutoLayoutHeight()
  const docSourceDict = useDict('aiKnowledgeDocSourceType')
  const sliceModeDict = useDict('aiDocumentSliceMode')
  const embedStatusDict = useDict('aiKnowledgeEmbedStatus')

  /** 当前知识库 id（来自路由参数） */
  const knowledgeId = computed(() => String(route.params.knowledgeId || ''))
  /** 知识库名称 */
  const knowledgeName = ref('')
  /** 文档列表 */
  const docList = ref<Api.AiKnowledgeDocManage.AiKnowledgeDocListItem[]>([])
  /** 当前文档的分片列表 */
  const chunkList = ref<Api.AiKnowledgeChunkManage.AiKnowledgeChunkListItem[]>([])
  /** 当前选中的文档 id */
  const currentDocId = ref('')
  /** 文档搜索关键词 */
  const docKeyword = ref('')
  /** 分片搜索关键词 */
  const chunkKeyword = ref('')
  /** 手动录入弹窗显隐 */
  const manualDialogVisible = ref(false)
  /** 重命名弹窗显隐 */
  const renameVisible = ref(false)
  /** 重命名输入值 */
  const renameTitle = ref('')
  /** 正在重命名的文档 */
  const renamingDoc = ref<Api.AiKnowledgeDocManage.AiKnowledgeDocListItem | null>(null)
  /** 分片弹窗显隐 */
  const chunkDialogVisible = ref(false)
  /** 分片弹窗类型：新增 / 编辑 */
  const chunkDialogType = ref<'add' | 'edit'>('add')
  /** 正在编辑的分片 */
  const editingChunk = ref<Api.AiKnowledgeChunkManage.AiKnowledgeChunkListItem | null>(null)
  /** 已展开全文的分片 id 集合 */
  const expandedIds = reactive(new Set<string>())
  /** 展开后加载的完整分片内容缓存 */
  const expandedContent = reactive<Record<string, string>>({})

  /** 当前选中的文档 */
  const currentDoc = computed(() => docList.value.find((item) => item.id === currentDocId.value))

  /** 过滤后的文档列表 */
  const filteredDocs = computed(() => {
    const key = docKeyword.value.trim().toLowerCase()
    if (!key) return docList.value
    return docList.value.filter((item) => item.docTitle.toLowerCase().includes(key))
  })

  /** 过滤后的分片列表 */
  const filteredChunks = computed(() => {
    const key = chunkKeyword.value.trim().toLowerCase()
    if (!key) return chunkList.value
    return chunkList.value.filter((item) => (item.chunkContent || '').toLowerCase().includes(key))
  })

  /** 文档列表项副标题（来源类型 + 禁用状态） */
  const getDocSubtitle = (item: Api.AiKnowledgeDocManage.AiKnowledgeDocListItem) => {
    const source = docSourceDict.getLabel(item.docSourceType) || item.docSourceType || ''
    return item.status === 0 ? `${source} · 已禁用` : source
  }

  /** 截断分片内容预览 */
  const truncateContent = (content?: string, max = 280) => {
    if (!content) return ''
    return content.length > max ? `${content.slice(0, max)}…` : content
  }

  /** 加载知识库名称 */
  const loadKnowledge = async () => {
    const detail = await fetchGetAiKnowledgeDetail(knowledgeId.value)
    knowledgeName.value = detail.knowledgeName || ''
  }

  /** 加载文档列表，可选指定选中项 */
  const loadDocs = async (selectId?: string) => {
    docList.value = await fetchGetAiKnowledgeDocList({ knowledgeId: knowledgeId.value })
    if (selectId && docList.value.some((item) => item.id === selectId)) {
      currentDocId.value = selectId
    } else if (!currentDocId.value && docList.value.length) {
      currentDocId.value = docList.value[0].id
    } else if (
      currentDocId.value &&
      !docList.value.some((item) => item.id === currentDocId.value)
    ) {
      currentDocId.value = docList.value[0]?.id || ''
    }
    if (currentDocId.value) await loadChunks()
    else chunkList.value = []
  }

  /** 加载当前文档的分片列表 */
  const loadChunks = async () => {
    if (!currentDocId.value) {
      chunkList.value = []
      return
    }
    chunkList.value = await fetchGetAiKnowledgeChunkList({ docId: currentDocId.value })
  }

  /** 返回知识库列表 */
  const handleBack = () => router.push({ name: 'aiKnowledge' })

  /** 新建数据下拉：手动录入 / 上传文件 */
  const handleAddCommand = (command: string) => {
    if (command === 'manual') {
      manualDialogVisible.value = true
      return
    }
    router.push({ name: 'AiKnowledgeDocUpload', params: { knowledgeId: knowledgeId.value } })
  }

  /** 跳转重新拆分（仅上传文件型文档） */
  const handleResplitDoc = (item: Api.AiKnowledgeDocManage.AiKnowledgeDocListItem) => {
    if (item.docSourceType !== 'UPLOAD_FILE') {
      ElMessage.warning('仅上传文件型文档支持重新拆分')
      return
    }
    router.push({
      name: 'AiKnowledgeDocResplit',
      params: { knowledgeId: knowledgeId.value, docId: item.id }
    })
  }

  /** 切换选中文档 */
  const handleSelectDoc = async (id: string) => {
    currentDocId.value = id
    expandedIds.clear()
    await loadChunks()
  }

  /** 切换文档启用/禁用状态 */
  const handleToggleDocStatus = async (item: Api.AiKnowledgeDocManage.AiKnowledgeDocListItem) => {
    const newStatus = item.status === 1 ? 0 : 1
    await fetchPutAiKnowledgeDocEnableStatus({ id: item.id, status: newStatus })
    item.status = newStatus
    ElMessage.success(newStatus === 1 ? '已启用' : '已禁用')
  }

  /** 打开重命名弹窗 */
  const handleRenameDoc = (item: Api.AiKnowledgeDocManage.AiKnowledgeDocListItem) => {
    renamingDoc.value = item
    renameTitle.value = item.docTitle
    renameVisible.value = true
  }

  /** 提交文档重命名 */
  const submitRename = async () => {
    if (!renamingDoc.value || !renameTitle.value.trim()) return
    await fetchPutAiKnowledgeDocEdit({
      id: renamingDoc.value.id,
      docTitle: renameTitle.value.trim()
    })
    renameVisible.value = false
    ElMessage.success('重命名成功')
    await loadDocs(renamingDoc.value.id)
  }

  /** 删除文档 */
  const handleDeleteDoc = async (item: Api.AiKnowledgeDocManage.AiKnowledgeDocListItem) => {
    await ElMessageBox.confirm(`确定删除文档「${item.docTitle}」吗？`, '提示', { type: 'warning' })
    await fetchDelAiKnowledgeDocRemove(item.id)
    ElMessage.success('删除成功')
    if (currentDocId.value === item.id) currentDocId.value = ''
    await loadDocs()
  }

  /** 打开分片新增/编辑弹窗 */
  const openChunkDialog = (
    type: 'add' | 'edit',
    chunk?: Api.AiKnowledgeChunkManage.AiKnowledgeChunkListItem
  ) => {
    chunkDialogType.value = type
    editingChunk.value = chunk || null
    chunkDialogVisible.value = true
  }

  /** 切换分片启用/禁用状态 */
  const handleToggleChunkStatus = async (
    chunk: Api.AiKnowledgeChunkManage.AiKnowledgeChunkListItem
  ) => {
    const newStatus = chunk.status === 1 ? 0 : 1
    await fetchPutAiKnowledgeChunkEnableStatus({ id: chunk.id, status: newStatus })
    chunk.status = newStatus
    ElMessage.success(newStatus === 1 ? '已启用' : '已禁用')
  }

  /** 删除分片 */
  const handleDeleteChunk = async (chunk: Api.AiKnowledgeChunkManage.AiKnowledgeChunkListItem) => {
    await ElMessageBox.confirm(`确定删除分片 #${chunk.chunkNo} 吗？`, '提示', { type: 'warning' })
    await fetchDelAiKnowledgeChunkRemove(chunk.id)
    ElMessage.success('删除成功')
    await loadChunks()
  }

  /** 展开/收起分片全文（展开时按需拉取详情） */
  const toggleExpand = async (id: string) => {
    if (expandedIds.has(id)) {
      expandedIds.delete(id)
      return
    }
    expandedIds.add(id)
    if (!expandedContent[id]) {
      const detail = await fetchGetAiKnowledgeChunkDetail(id)
      expandedContent[id] = detail.chunkContent || ''
    }
  }

  /** 是否首次激活（避免 onMounted 与 onActivated 重复加载） */
  const isFirstActivate = ref(true)

  onMounted(async () => {
    await loadKnowledge()
    await loadDocs()
  })

  /** KeepAlive 缓存页面重新激活时刷新文档列表（如从上传页返回） */
  onActivated(() => {
    if (isFirstActivate.value) {
      isFirstActivate.value = false
      return
    }
    loadDocs()
  })
</script>

<style scoped>
  .doc-back-btn {
    justify-content: flex-start;
    padding-left: 4px;
    margin-bottom: 4px;
  }

  .doc-add-dropdown {
    display: block;
  }

  .doc-add-dropdown :deep(.el-button) {
    display: flex;
    align-items: center;
    width: 100%;
  }

  .doc-avatar {
    background: var(--el-color-primary-light-7);
    color: var(--el-color-primary);
    font-size: 14px;
  }
</style>
