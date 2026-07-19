<!-- 用户管理 -->
<!-- art-full-height 自动计算出页面剩余高度 -->
<!-- art-table-card 一个符合系统样式的 class，同时自动撑满剩余高度 -->
<!-- 更多 useTable 使用示例请移步至 功能示例 下面的 高级表格示例或者查看官方文档 -->
<!-- useTable 文档：https://www.artd.pro/docs/zh/guide/hooks/use-table.html -->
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
            <ElButton v-auth="'add'" @click="showDialog('add')" v-ripple>新增配置</ElButton>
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
      </ArtTable>

      <!-- 弹窗 -->
      <ParamConfigDialog
        v-model:visible="dialogVisible"
        :type="dialogType"
        :dataId="dataId"
        @submit="handleDialogSubmit"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import ParamConfigDialog from './modules/param-config-dialog.vue'
  import { fetchGetParamConfigList, fetchPostParamConfigRemove } from '@/api/system/param-config'
  import { DialogType } from '@/types'
  defineOptions({ name: 'ParamConfig' })

  //字典相关
  type ParamConfigListItem = Api.ParamConfigManage.ParamConfigListItem

  // 弹窗相关
  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const dataId = ref<string>('')

  // 搜索表单
  const searchForm = ref({
    configName: undefined,
    configKey: undefined
  })
  const formItems = computed(() => [
    {
      label: '配置名称',
      key: 'configName',
      type: 'input',
      props: { clearable: true }
    },
    {
      label: '参数KEY',
      key: 'configKey',
      type: 'input',
      props: { clearable: true }
    }
  ])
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
      apiFn: fetchGetParamConfigList,
      apiParams: {
        current: 1,
        size: 20,
        ...searchForm.value
      },
      // 自定义分页字段映射，未设置时将使用全局配置 tableConfig.ts 中的 paginationKey
      // paginationKey: {
      //   current: 'pageNum',
      //   size: 'pageSize'
      // },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' }, // 序号
        {
          prop: 'configName',
          label: '配置名称',
          width: 280
        },
        // {
        //   prop: 'resourceIds',
        //   label: '资源ID',
        //   sortable: true
        // },
        { prop: 'configKey', label: '参数KEY' },
        {
          prop: 'configValue',
          label: '参数值'
        },
        {
          prop: 'remark',
          label: '备注'
        },
        {
          prop: 'operation',
          label: '操作',
          width: 120,
          fixed: 'right', // 固定列
          formatter: (row) =>
            h('div', [
              h(ArtButtonTable, {
                type: 'edit',
                auth: 'edit',
                onClick: () => showDialog('edit', row)
              }),
              h(ArtButtonTable, {
                type: 'delete',
                auth: 'delete',
                onClick: () => deleteClient(row)
              })
            ])
        }
      ]
    }
  })

  /**
   * 搜索处理
   * @param params 参数
   */
  const handleSearch = () => {
    // 搜索参数赋值
    Object.assign(searchParams, searchForm.value)
    getData()
  }
  /**
   * 显示用户弹窗
   */
  const showDialog = (type: DialogType, row?: ParamConfigListItem): void => {
    dialogType.value = type
    dataId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  /**
   * 删除用户
   */
  const deleteClient = (row: ParamConfigListItem) => {
    ElMessageBox.confirm(`确定要删除配置吗？`, '删除配置', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostParamConfigRemove(row.id)
      getData()
      ElMessage.success('删除成功')
    })
  }

  /**
   * 处理弹窗提交事件
   */
  const handleDialogSubmit = async () => {
    try {
      dialogVisible.value = false
      dataId.value = ''
      getData()
    } catch (error) {
      console.error('提交失败:', error)
    }
  }
</script>
