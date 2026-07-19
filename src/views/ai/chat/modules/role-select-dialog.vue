<template>
  <ElDialog v-model="dialogVisible" title="选择角色" width="520px" align-center>
    <ElInput
      v-model="keyword"
      placeholder="搜索角色名称"
      prefix-icon="Search"
      clearable
      class="mb-4"
      @input="handleSearch"
    />
    <ElScrollbar v-loading="loading" max-height="360px">
      <div
        v-for="item in roleList"
        :key="item.id"
        class="flex-c p-3 mb-2 rounded-lg c-p hover:bg-active-color/30"
        :class="{ 'bg-active-color': selectedRoleId === item.id }"
        @click="selectedRoleId = item.id"
      >
        <ElAvatar :size="40" :src="item.roleAvatar">{{ item.roleName?.charAt(0) }}</ElAvatar>
        <div class="flex-1 ml-3 min-w-0">
          <div class="text-sm font-medium">{{ item.roleName }}</div>
          <div class="text-xs text-g-500 truncate">{{ item.remark || '暂无描述' }}</div>
        </div>
      </div>
      <ElEmpty v-if="!loading && roleList.length === 0" description="暂无可用角色" />
    </ElScrollbar>
    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ArtButtonDebounce type="primary" :disabled="!selectedRoleId" @click="handleSubmit">
        创建会话
      </ArtButtonDebounce>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { fetchPostAiChatRecordCreateFromRole } from '@/api/ai/ai-chat'
  import { fetchGetAiRoleSelectList } from '@/api/ai/ai-role'

  interface Props {
    visible: boolean
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit', data: Api.AiChat.AiChatRecordDetail): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const keyword = ref('')
  const selectedRoleId = ref('')
  const roleList = ref<Api.AiRoleManage.AiRoleListItem[]>([])
  const loading = ref(false)
  let searchTimer: ReturnType<typeof setTimeout> | null = null

  /** 加载角色列表 */
  const loadRoleList = async (roleName?: string) => {
    loading.value = true
    try {
      roleList.value = await fetchGetAiRoleSelectList({
        status: 1,
        roleName: roleName || undefined
      })
    } finally {
      loading.value = false
    }
  }

  /** 搜索角色（防抖） */
  const handleSearch = () => {
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      loadRoleList(keyword.value.trim())
    }, 300)
  }

  watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        keyword.value = ''
        selectedRoleId.value = ''
        loadRoleList()
      }
    }
  )

  /** 创建角色会话 */
  const handleSubmit = async () => {
    if (!selectedRoleId.value) return
    const detail = await fetchPostAiChatRecordCreateFromRole(selectedRoleId.value)
    ElMessage.success('创建成功')
    dialogVisible.value = false
    emit('submit', detail)
  }
</script>
