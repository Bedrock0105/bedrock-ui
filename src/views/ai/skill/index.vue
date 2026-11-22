<!--
  AI Skill 管理列表
  - 启停联动 SkillManager；新增默认禁用
  - 新增 / 编辑 / 导入均走统一大弹窗；导入经 ref 触发弹窗内选 zip
-->
<template>
  <div class="art-full-height">
    <ArtSearchBar
      v-model="searchForm"
      :items="formItems"
      :showExpand="false"
      @reset="resetSearchParams"
      @search="handleSearch"
    />
    <ElCard class="art-table-card" shadow="never">
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton v-auth="'add'" type="primary" @click="openAdd" v-ripple>新增 Skill</ElButton>
            <ElButton v-auth="'import'" @click="goImport" v-ripple>导入</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
        <template #status="slotScope">
          <ElSwitch
            v-model="slotScope.row.status"
            :active-value="1"
            :inactive-value="0"
            inline-prompt
            :active-text="statusDict.getLabel(1)"
            :inactive-text="statusDict.getLabel(0)"
            @change="handleStatusChange(slotScope.row.id, slotScope.row.status)"
          />
        </template>
      </ArtTable>
    </ElCard>

    <SkillDialog
      ref="skillDialogRef"
      v-model:visible="dialogVisible"
      :type="dialogType"
      :data-id="dialogDataId"
      @success="refreshData"
    />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import type { ComponentExposed } from 'vue-component-type-helpers'
  import {
    fetchDelAiSkillRemove,
    fetchDownloadAiSkillZip,
    fetchGetAiSkillList,
    fetchPutAiSkillEnableStatus
  } from '@/api/ai/ai-skill'
  import { useDict } from '@/utils'
  import SkillDialog from './modules/skill-dialog.vue'

  defineOptions({ name: 'AiSkill' })

  type AiSkillListItem = Api.AiSkillManage.AiSkillListItem

  const statusDict = useDict('status')

  const searchForm = ref({
    label: undefined as string | undefined,
    name: undefined as string | undefined,
    status: undefined as number | undefined
  })

  const formItems = computed(() => [
    { label: '展示名称', key: 'label', type: 'input', props: { clearable: true } },
    { label: '技能标识', key: 'name', type: 'input', props: { clearable: true } },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      props: { clearable: true, options: statusDict.getAll() }
    }
  ])

  const dialogVisible = ref(false)
  const dialogType = ref<'add' | 'edit' | 'import'>('add')
  const dialogDataId = ref<string | undefined>()
  const skillDialogRef = ref<ComponentExposed<typeof SkillDialog> | null>(null)

  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    getData,
    searchParams,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    core: {
      apiFn: fetchGetAiSkillList,
      apiParams: { current: 1, size: 20, ...searchForm.value },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' },
        { prop: 'label', label: '展示名称', minWidth: 140 },
        { prop: 'name', label: '技能标识', minWidth: 140 },
        { prop: 'description', label: '描述', minWidth: 200, showOverflowTooltip: true },
        { prop: 'status', label: '状态', useSlot: true, width: 100 },
        {
          prop: 'operation',
          label: '操作',
          width: 200,
          fixed: 'right',
          formatter: (row: AiSkillListItem) =>
            h('div', [
              h(ArtButtonTable, {
                type: 'edit',
                auth: 'edit',
                onClick: () => openEdit(row.id)
              }),
              h(ArtButtonTable, {
                icon: 'ri:download-2-line',
                iconClass: 'bg-info/12 text-info',
                auth: 'download',
                onClick: () => handleDownload(row)
              }),
              h(ArtButtonTable, {
                type: 'delete',
                auth: 'delete',
                onClick: () => deleteSkill(row)
              })
            ])
        }
      ]
    }
  })

  const handleSearch = () => {
    Object.assign(searchParams, searchForm.value)
    getData()
  }

  /** 启停：后端联动 SkillManager 注册/注销 */
  const handleStatusChange = async (id: string, status: number) => {
    await fetchPutAiSkillEnableStatus({ id, status })
    getData()
  }

  const openAdd = () => {
    dialogType.value = 'add'
    dialogDataId.value = undefined
    dialogVisible.value = true
  }

  const openEdit = (id: string) => {
    dialogType.value = 'edit'
    dialogDataId.value = id
    dialogVisible.value = true
  }

  /** 列表导入：打开弹窗后 ref 触发弹窗内选 zip（destroy-on-close 需等 body 挂载） */
  const goImport = async () => {
    dialogType.value = 'import'
    dialogDataId.value = undefined
    dialogVisible.value = true
    await nextTick()
    await nextTick()
    skillDialogRef.value?.handleImportClick(true)
  }

  /** 下载 zip：走 fetch+blob，避免 JSON 拦截器吞二进制流 */
  const handleDownload = async (row: AiSkillListItem) => {
    try {
      await fetchDownloadAiSkillZip(row.id, `${row.name || row.label || 'skill'}.zip`)
      ElMessage.success('开始下载')
    } catch (e: any) {
      ElMessage.error(e?.message || '下载失败')
    }
  }

  const deleteSkill = (row: AiSkillListItem) => {
    ElMessageBox.confirm(`确定要删除 Skill「${row.label || row.name}」吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchDelAiSkillRemove(row.id)
      getData()
      ElMessage.success('删除成功')
    })
  }
</script>
