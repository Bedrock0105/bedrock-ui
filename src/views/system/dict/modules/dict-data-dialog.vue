<template>
  <ElDialog
    v-model="dialogVisible"
    title="数据列表"
    width="1094px"
    :before-close="handleClose"
    align-center
  >
    <!-- 搜索栏 -->
    <ArtSearchBar
      v-model="searchForm"
      :items="formItems"
      :showExpand="false"
      @reset="handleReset"
      @search="handleSearch"
    />

    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <ArtTableHeader
        layout=""
        :showZebra="false"
        :loading="loading"
        v-model:columns="columnChecks"
        @refresh="handleRefresh"
      >
        <template #left>
          <ElButton v-auth="'add'" @click="handleAddDict()" v-ripple> 添加字典 </ElButton>
        </template>
      </ArtTableHeader>

      <ArtTable
        ref="tableRef"
        rowKey="id"
        :loading="loading"
        :columns="columns"
        :data="tableData"
        :stripe="false"
        :tree-props="{ hasChildren: 'hasChildren' }"
        lazy
        :load="load"
        :default-expand-all="false"
      >
        <template #status="slotScope">
          <ElSelect
            v-model="slotScope.row.status"
            style="width: 100px"
            @change="handleStatusChange(slotScope.row.id, slotScope.row.status)"
          >
            <ElOption
              v-for="item in dictItemStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </ElSelect>
        </template>
      </ArtTable>

      <DictDialog
        v-model:visible="dialogDetailVisible"
        :data-id="dictDetailId"
        :parent-id="parentId"
        :dict-code="props.dictCode"
        @submit="handleDialogSubmit"
      />
    </ElCard>
  </ElDialog>
</template>
<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import DictDialog from './dict-dialog.vue'
  import { useTableColumns } from '@/hooks/core/useTableColumns'
  import {
    fetchGetDictList,
    fetchPostDictEnableStatus,
    fetchPostDictRemove
  } from '@/api/system/dict'
  defineOptions({
    name: 'DictDataDialog'
  })
  /** 字典项三态（仅字典管理使用，不复用通用 status 字典） */
  const dictItemStatusOptions = [
    { label: '启用', value: 1 },
    { label: '封存', value: 2 },
    { label: '禁用', value: 0 }
  ]
  /**
   * 弹窗相关
   */
  const dialogDetailVisible = ref(false)
  const formItems = [
    {
      label: '字典标签',
      key: 'dictLabel',
      type: 'input',
      props: { clearable: true }
    }
  ]
  /**
   * 类型声明
   */
  type DictListItem = Api.DictManage.DictListItem
  interface Props {
    dataId?: string
    dictCode: string
    visible: boolean
  }
  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'close'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()
  const dialogVisible = computed({
    get() {
      return props.visible
    },
    set(value: boolean) {
      emit('update:visible', value)
    }
  })
  /**
   * 搜索条件
   */
  const searchForm = reactive<Api.DictManage.DictSearchParams>({
    dictLabel: '',
    parentId: '',
    dictCode: ''
  })

  // 表格列配置
  const { columnChecks, columns } = useTableColumns(() => [
    { type: 'index', width: 60, label: '序号' }, // 序号
    {
      prop: 'dictCode',
      width: 180,
      label: '字典编码'
    },
    {
      prop: 'dictLabel',
      width: 180,
      label: '字典标签'
    },
    { prop: 'dictValue', width: 120, label: '字典值' },
    {
      prop: 'status',
      label: '状态',
      width: 120,
      useSlot: true
    },
    { prop: 'sort', width: 60, label: '排序' },
    { prop: 'remark', label: '备注' },
    {
      prop: 'operation',
      label: '操作',
      width: 180,
      fixed: 'right',
      formatter: (row) => {
        const buttonStyle = { style: 'text-align: right' }
        return h('div', buttonStyle, [
          h(ArtButtonTable, {
            type: 'edit',
            auth: 'edit',
            title: '编辑字典',
            onClick: () => handleEditDict(row)
          }),
          h(ArtButtonTable, {
            type: 'delete',
            auth: 'delete',
            title: '删除字典',
            onClick: () => handleDeleteDict(row)
          }),
          h(ArtButtonTable, {
            type: 'add',
            auth: 'dataDcit',
            title: '添加子项',
            onClick: () => handleAddDict(row.id)
          })
        ])
      }
    }
  ])

  /**
   * 重置搜索条件
   */
  const handleReset = (): void => {
    searchForm.dictCode = ''
    searchForm.dictLabel = ''
    getDictList()
  }

  /**
   * 执行搜索
   */
  const handleSearch = (): void => {
    getDictList()
  }
  /**
   * 声明父id
   */
  const parentId = ref(props.dataId)
  const dictDetailId = ref('')
  // 状态管理
  const loading = ref(false)
  const tableRef = ref()
  const tableData = ref<DictListItem[]>([])

  /**
   * 刷新数据
   */
  const handleRefresh = () => {
    getDictList()
  }
  /**
   * 获取数据
   */
  const getDictList = async () => {
    loading.value = true
    try {
      const list = await fetchGetDictList(searchForm)
      tableData.value = list
    } catch (error) {
      throw error instanceof Error ? error : new Error('获取字典数据失败')
    } finally {
      loading.value = false
    }
  }
  const handleDeleteDict = async (row: DictListItem) => {
    await ElMessageBox.confirm('确定要删除该字典吗？删除后无法恢复', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await fetchPostDictRemove(row.id)
    ElMessage.success('操作成功')
    refresh(row.parentId)
    if (row.parentId === props.dataId) {
      getDictList()
    }
  }
  const maps = new Map()
  const load = async (row: any, treeNode: unknown, resolve: (data: DictListItem[]) => void) => {
    maps.set(row.id, { row, treeNode, resolve })
    setTimeout(async () => {
      const data = await fetchGetDictList({ parentId: (row as DictListItem).id })
      if (data.length > 0) {
        resolve(data)
      } else {
        getDictList()
      }
    }, 300)
  }
  const refresh = (parentId?: string) => {
    if (!parentId) {
      return
    }
    const map = maps.get(parentId)
    if (map) {
      load(map.row, map.treeNode, map.resolve)
    }
  }
  /**
   * 提交表单数据
   * @param formData 表单数据
   */
  const handleStatusChange = async (id: string, status: number) => {
    await fetchPostDictEnableStatus({ id, status })
    getDictList()
  }

  const handleEditDict = (row: DictListItem) => {
    dictDetailId.value = row.id
    dialogDetailVisible.value = true
  }
  const handleAddDict = (id?: string) => {
    parentId.value = id ? id : props.dataId
    dictDetailId.value = ''
    dialogDetailVisible.value = true
  }
  watch(
    () => [props.visible, props.dataId],
    ([visible]) => {
      if (visible) {
        nextTick(() => {
          searchForm.parentId = props.dataId
          getDictList()
        })
      }
    },
    { immediate: true }
  )
  const handleClose = async () => {
    dialogDetailVisible.value = false
    dialogVisible.value = false
    emit('close')
  }
  const handleDialogSubmit = async (parentId?: string) => {
    dialogDetailVisible.value = false
    refresh(parentId)
    getDictList()
  }
</script>
