<template>
  <div class="art-full-height">
    <!-- 搜索栏 -->
    <ArtSearchBar
      v-model="searchForm"
      :items="formItems"
      :showExpand="false"
      @reset="resetSearchParams"
      @search="handleSearch"
    />
    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton v-auth="'add'" @click="addDict" v-ripple>新增字典</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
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

      <!-- 字典弹窗 -->
      <DictDialog v-model:visible="dialogVisible" :dataId="dataId" @submit="handleDialogSubmit" />
      <DictDataDialog
        v-model:visible="dialogDataVisible"
        :dict-code="dictCode"
        :dataId="dataId"
        @close="handleDialogDataClose"
      />
      <!--字典数据弹出-->
    </ElCard>
  </div>
</template>
<script setup lang="ts">
  /**
   * 导入组件
   */
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import {
    fetchGetDictPage,
    fetchPostDictEnableStatus,
    fetchPostDictRemove
  } from '@/api/system/dict'
  import DictDialog from './modules/dict-dialog.vue'
  import DictDataDialog from './modules/dict-data-dialog.vue'
  import { useTable } from '@/hooks/core/useTable'
  /** 字典项三态（仅字典管理使用，不复用通用 status 字典） */
  const dictItemStatusOptions = [
    { label: '启用', value: 1 },
    { label: '封存', value: 2 },
    { label: '禁用', value: 0 }
  ]
  /**
   * 组件配置
   */
  defineOptions({ name: 'Dict' })
  /**
   * 类型声明
   */
  type DictListItem = Api.DictManage.DictListItem
  // type DictFormData = Api.DictManage.DictFormData

  /**
   * 搜索条件
   */
  const searchForm = reactive<Api.DictManage.DictSearchParams>({
    dictLabel: '',
    parentId: '0',
    dictCode: ''
  })
  const formItems = [
    {
      label: '字典标签',
      key: 'dictLabel',
      type: 'input',
      props: { clearable: true }
    },
    {
      label: '字典编号',
      key: 'dictCode',
      type: 'input',
      props: { clearable: true }
    }
  ]

  // 弹窗相关
  const dialogVisible = ref(false)
  const dialogDataVisible = ref(false)
  const dictCode = ref<string>('')
  /**
   * 数据id
   */
  const dataId = ref<string>('')
  /**
   * 表格列配置
   */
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
    // 核心配置
    core: {
      apiFn: fetchGetDictPage,
      apiParams: {
        current: 1,
        size: 20,
        ...searchForm
      },
      // 自定义分页字段映射，未设置时将使用全局配置 tableConfig.ts 中的 paginationKey
      // paginationKey: {
      //   current: 'pageNum',
      //   size: 'pageSize'
      // },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' }, // 序号
        {
          prop: 'dictCode',
          label: '字典编码'
        },
        {
          prop: 'dictLabel',
          label: '字典标签'
        },
        { prop: 'dictValue', label: '字典值' },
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
                onClick: () => handleDeleteDict(row.id)
              }),
              h(ArtButtonTable, {
                auth: 'dataDcit',
                title: '字典数据',
                icon: 'ri:table-3',
                iconClass: 'bg-info/12 text-muted',
                onClick: () => handleDataDict(row)
              })
            ])
          }
        }
      ]
    }
  })
  /** 新增字典 */
  const addDict = (): void => {
    dataId.value = ''
    dialogVisible.value = true
  }
  const handleDataDict = (row: DictListItem) => {
    dataId.value = row.id
    dictCode.value = row.dictCode
    dialogDataVisible.value = true
  }
  const handleEditDict = (row: DictListItem) => {
    dataId.value = row.id
    dialogVisible.value = true
  }
  const handleDeleteDict = async (id: string) => {
    await ElMessageBox.confirm('确定要删除该字典吗？删除后无法恢复', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await fetchPostDictRemove(id)
    ElMessage.success('操作成功')
    getData()
  }
  /**
   * 搜索处理
   */
  const handleSearch = (): void => {
    Object.assign(searchParams, searchForm)
    getData()
  }

  /**
   * 提交表单数据
   * @param formData 表单数据
   */
  const handleStatusChange = async (id: string, status: number) => {
    await fetchPostDictEnableStatus({ id, status })
    getData()
  }
  /**
   *
   * 保存字典
   */
  const handleDialogSubmit = async () => {
    dialogVisible.value = false
    getData()
  }
  const handleDialogDataClose = async () => {
    dialogDataVisible.value = false
  }
</script>
