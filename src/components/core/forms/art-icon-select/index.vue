<!--
  图标选择组件
  - v-model：Iconify 名，如 ri:user-line
  - 触发：一格预览 + 可手输编码，点预览或「选」打开弹窗
  - 弹窗：搜索 / 快捷筛后点一下图标即选中并关闭（不再二次确认）
  - 依赖 main.ts 引入的 iconify-loader 离线注册 ri 集
-->
<template>
  <div class="art-icon-select w-full">
    <!-- 单行触发：少一层「浏览 / 确认」操作 -->
    <div
      class="art-icon-select__field flex h-10 items-center overflow-hidden rounded-lg border border-[var(--el-border-color)] bg-[var(--default-box-color,#fff)] transition-colors"
      :class="{ 'is-disabled': disabled }"
    >
      <button
        type="button"
        class="art-icon-select__chip flex size-10 shrink-0 items-center justify-center border-r border-[var(--el-border-color)] text-lg text-g-700 hover:bg-g-100 disabled:cursor-not-allowed"
        :disabled="disabled"
        :title="modelValue ? `当前：${modelValue}` : '选择图标'"
        @click="openDialog"
      >
        <ArtSvgIcon :icon="modelValue || 'ri:palette-line'" />
      </button>

      <ElInput
        :model-value="modelValue"
        :disabled="disabled"
        :placeholder="placeholder"
        clearable
        class="art-icon-select__code min-w-0 flex-1"
        @update:model-value="onInput"
      />

      <ElButton
        class="art-icon-select__pick shrink-0 !m-0 !h-full !rounded-none"
        :disabled="disabled"
        @click="openDialog"
      >
        选择图标
      </ElButton>
    </div>

    <ElDialog
      v-model="dialogVisible"
      title="选择图标"
      width="720px"
      align-center
      append-to-body
      destroy-on-close
      class="art-icon-select-dialog"
      @opened="onDialogOpened"
    >
      <div class="mb-3 flex flex-wrap items-center gap-2">
        <ElInput
          v-model="keyword"
          clearable
          class="min-w-[200px] flex-1"
          placeholder="搜索，如 user、menu"
          :prefix-icon="Search"
          @input="applyFilter"
        />
        <span class="text-xs text-g-500">{{ filteredIcons.length }} 个结果</span>
      </div>

      <div class="mb-3 flex flex-wrap gap-1.5">
        <button
          v-for="tab in quickTabs"
          :key="tab.key"
          type="button"
          class="art-icon-select__tab rounded px-2.5 py-1 text-xs"
          :class="{ 'is-active': activeTab === tab.key }"
          @click="onTabChange(tab.key)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div
        ref="gridRef"
        class="art-icon-select__grid max-h-[420px] overflow-y-auto rounded-lg bg-g-100/50 p-2"
        @scroll="onGridScroll"
      >
        <div class="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
          <button
            v-for="icon in visibleIcons"
            :key="icon"
            type="button"
            class="art-icon-select__cell group flex flex-col items-center gap-0.5 rounded-md px-1 py-2"
            :class="{ 'is-active': icon === modelValue }"
            :title="icon"
            @click="pickIcon(icon)"
          >
            <ArtSvgIcon :icon="icon" class="text-xl" />
            <span class="w-full truncate text-center text-[10px] text-g-500 group-hover:text-theme">
              {{ shortName(icon) }}
            </span>
          </button>
        </div>
        <div v-if="filteredIcons.length === 0" class="py-10 text-center text-sm text-g-500">
          无匹配图标
        </div>
      </div>

      <template #footer>
        <div class="flex w-full items-center justify-between">
          <span class="text-xs text-g-500">
            {{ visibleIcons.length }} / {{ filteredIcons.length }}
          </span>
          <ElButton @click="dialogVisible = false">取消</ElButton>
        </div>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import riIcons from '@iconify-json/ri/icons.json'

  defineOptions({ name: 'ArtIconSelect' })

  /** 每批渲染数量 */
  const PAGE_SIZE = 200

  /** 全部 Remix 图标名（与 iconify-loader 同源） */
  const ALL_ICONS: string[] = Object.keys(riIcons.icons).map((name) => `ri:${name}`)

  /** 快捷筛选关键字 */
  const quickTabs = [
    { key: 'all', label: '全部', patterns: [] as string[] },
    { key: 'user', label: '用户', patterns: ['user', 'account', 'profile', 'team'] },
    { key: 'system', label: '系统', patterns: ['setting', 'system', 'tools', 'dashboard'] },
    { key: 'arrow', label: '箭头', patterns: ['arrow', 'skip-', 'expand', 'collapse'] },
    { key: 'file', label: '文件', patterns: ['file', 'folder', 'document', 'clipboard'] },
    { key: 'media', label: '媒体', patterns: ['image', 'video', 'music', 'camera', 'mic'] }
  ] as const

  type TabKey = (typeof quickTabs)[number]['key']

  interface Props {
    /** 当前图标，如 ri:user-line */
    modelValue?: string
    /** 是否禁用 */
    disabled?: boolean
    /** 占位文案 */
    placeholder?: string
  }

  const props = withDefaults(defineProps<Props>(), {
    modelValue: '',
    disabled: false,
    placeholder: '如：ri:user-line'
  })

  interface Emits {
    (e: 'update:modelValue', value: string): void
  }

  const emit = defineEmits<Emits>()

  const dialogVisible = ref(false)
  const keyword = ref('')
  const activeTab = ref<TabKey>('all')
  const filteredIcons = ref<string[]>([...ALL_ICONS])
  const displayCount = ref(PAGE_SIZE)
  const gridRef = ref<HTMLElement>()

  const visibleIcons = computed(() => filteredIcons.value.slice(0, displayCount.value))

  const shortName = (icon: string) => icon.replace(/^ri:/, '')

  const onInput = (value: string) => {
    emit('update:modelValue', value ?? '')
  }

  const openDialog = () => {
    if (props.disabled) return
    dialogVisible.value = true
  }

  /** 打开后重置筛选；高亮当前已选 */
  const onDialogOpened = () => {
    keyword.value = ''
    activeTab.value = 'all'
    applyFilter()
    nextTick(() => {
      if (gridRef.value) gridRef.value.scrollTop = 0
    })
  }

  /** Tab + 搜索同时过滤 */
  const applyFilter = () => {
    const tab = quickTabs.find((t) => t.key === activeTab.value) ?? quickTabs[0]
    const q = keyword.value.trim().toLowerCase()

    filteredIcons.value = ALL_ICONS.filter((icon) => {
      const name = icon.toLowerCase()
      const matchTab = tab.patterns.length === 0 || tab.patterns.some((p) => name.includes(p))
      const matchSearch = !q || name.includes(q)
      return matchTab && matchSearch
    })
    displayCount.value = PAGE_SIZE
    nextTick(() => {
      if (gridRef.value) gridRef.value.scrollTop = 0
    })
  }

  const onTabChange = (key: TabKey) => {
    activeTab.value = key
    applyFilter()
  }

  const onGridScroll = () => {
    const el = gridRef.value
    if (!el) return
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 40
    if (nearBottom && displayCount.value < filteredIcons.value.length) {
      displayCount.value = Math.min(displayCount.value + PAGE_SIZE, filteredIcons.value.length)
    }
  }

  /** 点一下即写入并关闭 */
  const pickIcon = (icon: string) => {
    emit('update:modelValue', icon)
    dialogVisible.value = false
  }
</script>

<style lang="scss" scoped>
  .art-icon-select__field {
    &:focus-within {
      border-color: var(--el-color-primary);
    }

    &.is-disabled {
      background: var(--el-fill-color-light);
      opacity: 0.85;
    }
  }

  .art-icon-select__code {
    :deep(.el-input__wrapper) {
      box-shadow: none !important;
      border-radius: 0;
      background: transparent;
      padding-left: 10px;
    }
  }

  .art-icon-select__pick {
    border-left: 1px solid var(--el-border-color);
    border-top: none;
    border-right: none;
    border-bottom: none;
  }

  .art-icon-select__tab {
    border: 1px solid transparent;
    color: var(--art-gray-600, #909399);
    background: transparent;

    &:hover {
      color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }

    &.is-active {
      color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
      border-color: var(--el-color-primary-light-5);
    }
  }

  .art-icon-select__cell {
    border: 1px solid transparent;
    color: var(--art-gray-700, #606266);
    background: var(--default-box-color, #fff);

    &:hover {
      color: var(--el-color-primary);
      border-color: var(--el-color-primary-light-5);
    }

    &.is-active {
      color: var(--el-color-primary);
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }
  }
</style>
