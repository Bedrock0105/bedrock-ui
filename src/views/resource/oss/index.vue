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

      <!-- oss弹窗 -->
      <OssConfigDialog
        v-model:visible="dialogVisible"
        :type="dialogType"
        :dataId="dataId"
        @submit="handleDialogSubmit"
      />
      <ElDialog v-model="dialogTestVisible" title="测试上传" width="22%" align-center
        ><ArtUpload
          :limit="10"
          accept=".jpg,.jpeg,.png"
          :headers="dialogTestHeaaders"
          list-type="picture-card"
        />
      </ElDialog>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import ArtUpload from '@/components/core/forms/art-upload/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import OssConfigDialog from './modules/oss-config-dialog.vue'
  import { DialogType } from '@/types'
  import {
    fetchGetOssConfigList,
    fetchPostOssConfigRemove,
    fetchPostOssConfigEnableStatus
  } from '@/api/resource/oss-config'
  import { useDict } from '@/utils'
  //字典相关
  const serviceProviderDict = useDict('ossServiceProvider')
  const statusDict = useDict('status')
  defineOptions({ name: 'OssConfig' })

  type OssConfigListItem = Api.OssConfigManage.OssConfigListItem

  // 弹窗相关
  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const dataId = ref<string>('')
  const dialogTestVisible = ref(false)
  const dialogTestHeaaders = reactive<{ ossConfigCode: string }>({ ossConfigCode: '' })

  // 搜索表单
  const searchForm = ref({
    configName: undefined,
    configCode: undefined,
    serviceProvider: undefined
  })
  const formItems = computed(() => [
    {
      label: '配置名称',
      key: 'configName',
      type: 'input',
      props: { clearable: true }
    },
    {
      label: '配置编码',
      key: 'configCode',
      type: 'input',
      props: { clearable: true }
    },
    {
      label: 'OSS服务商',
      key: 'serviceProvider',
      type: 'select',
      props: { clearable: true, options: serviceProviderDict.getAll() }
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
      apiFn: fetchGetOssConfigList,
      apiParams: {
        current: 1,
        size: 20,
        ...searchForm.value
      },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' }, // 序号
        {
          prop: 'configName',
          label: '配置名称',
          width: 200
        },
        { prop: 'configCode', label: '配置编码' },
        {
          prop: 'serviceProvider',
          label: 'OSS服务商',
          formatter: (row) => {
            return h(ElTag, { type: serviceProviderDict.getTagType(row.serviceProvider) }, () =>
              serviceProviderDict.getLabel(row.serviceProvider)
            )
          }
        },
        {
          prop: 'endpoint',
          label: 'OSS端点'
        },
        {
          prop: 'bucketName',
          label: '存储桶名'
        },
        {
          prop: 'status',
          label: '配置状态',
          useSlot: true
        },
        // {
        //   prop: 'publicUrl',
        //   label: '公开访问前缀'
        // },
        {
          prop: 'remark',
          label: '备注'
        },
        {
          prop: 'operation',
          label: '操作',
          width: 180,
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
                onClick: () => deleteOssConfig(row)
              }),
              h(ArtButtonTable, {
                title: '测试上传',
                auth: 'testUpload',
                icon: 'ri:gallery-upload-line',
                iconColor: row.status === 1 ? 'green' : 'red',
                onClick: () => testUpload(row)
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
   * 提交表单数据
   */
  const handleStatusChange = async (id: string, status: number): Promise<void> => {
    await fetchPostOssConfigEnableStatus({ id, status })
    getData()
  }
  /**
   * 显示用户弹窗
   */
  const showDialog = (type: DialogType, row?: OssConfigListItem): void => {
    dialogType.value = type
    dataId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  const testUpload = (row: OssConfigListItem) => {
    dialogTestHeaaders.ossConfigCode = row.configCode
    dialogTestVisible.value = true
  }

  /**
   * 删除oss配置
   */
  const deleteOssConfig = (row: OssConfigListItem) => {
    ElMessageBox.confirm(`确定要删除配置吗？`, '删除配置', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostOssConfigRemove(row.id)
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
