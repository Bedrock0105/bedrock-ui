<!-- SMS配置管理 -->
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

      <!-- sms弹窗 -->
      <SmsConfigDialog
        v-model:visible="dialogVisible"
        :type="dialogType"
        :dataId="dataId"
        @submit="handleDialogSubmit"
      />
      <ElDialog v-model="dialogTestVisible" title="测试发送短信" width="30%" align-center>
        <ElForm :model="testForm" label-width="100px">
          <ElFormItem label="手机号">
            <ElInput v-model="testForm.phone" placeholder="请输入手机号" />
          </ElFormItem>
          <ElFormItem label="模板参数">
            <ElInput
              v-model="testForm.paramsJson"
              type="textarea"
              :rows="4"
              placeholder='JSON格式，如 {"code":"123456"}'
            />
          </ElFormItem>
        </ElForm>
        <template #footer>
          <ElButton @click="dialogTestVisible = false">取消</ElButton>
          <ArtButtonDebounce type="primary" @click="handleTestSend">发送</ArtButtonDebounce>
        </template>
      </ElDialog>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import SmsConfigDialog from './modules/sms-config-dialog.vue'
  import { DialogType } from '@/types'
  import {
    fetchGetSmsConfigList,
    fetchPostSmsConfigRemove,
    fetchPostSmsConfigEnableStatus
  } from '@/api/resource/sms-config'
  import { fetchPostSmsSend } from '@/api/resource/sms'
  import { useDict } from '@/utils'
  //字典相关
  const serviceProviderDict = useDict('smsServiceProvider')
  const statusDict = useDict('status')
  defineOptions({ name: 'SmsConfig' })

  type SmsConfigListItem = Api.SmsConfigManage.SmsConfigListItem

  // 弹窗相关
  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const dataId = ref<string>('')
  const dialogTestVisible = ref(false)
  // 测试发送请求头，指定使用的短信配置编码
  const dialogTestHeaders = reactive<{ smsConfigCode: string }>({ smsConfigCode: '' })
  const testForm = reactive({ phone: '', paramsJson: '{}' })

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
      label: '短信服务商',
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
      apiFn: fetchGetSmsConfigList,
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
          width: 280
        },
        { prop: 'configCode', label: '配置编码' },
        {
          prop: 'serviceProvider',
          label: '短信服务商',
          formatter: (row) => {
            return h(ElTag, { type: serviceProviderDict.getTagType(row.serviceProvider) }, () =>
              serviceProviderDict.getLabel(row.serviceProvider)
            )
          }
        },
        {
          prop: 'signature',
          label: '短信签名'
        },
        {
          prop: 'templateId',
          label: '模板ID'
        },
        {
          prop: 'region',
          label: '服务地域'
        },
        {
          prop: 'status',
          label: '配置状态',
          useSlot: true
        },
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
                onClick: () => deleteSmsConfig(row)
              }),
              h(ArtButtonTable, {
                title: '测试发送',
                auth: 'testSend',
                icon: 'ri:send-plane-line',
                iconColor: row.status === 1 ? 'green' : 'red',
                onClick: () => testSend(row)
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
    Object.assign(searchParams, searchForm.value)
    getData()
  }

  /**
   * 提交表单数据
   */
  const handleStatusChange = async (id: string, status: number): Promise<void> => {
    await fetchPostSmsConfigEnableStatus({ id, status })
    getData()
  }

  /**
   * 显示配置弹窗
   */
  const showDialog = (type: DialogType, row?: SmsConfigListItem): void => {
    dialogType.value = type
    dataId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  /**
   * 测试发送短信
   */
  const testSend = (row: SmsConfigListItem) => {
    dialogTestHeaders.smsConfigCode = row.configCode
    testForm.phone = ''
    testForm.paramsJson = '{}'
    dialogTestVisible.value = true
  }

  const handleTestSend = async () => {
    let params = {}
    try {
      params = JSON.parse(testForm.paramsJson || '{}')
    } catch {
      ElMessage.error('模板参数JSON格式错误')
      return
    }
    const res = await fetchPostSmsSend(
      { phone: testForm.phone, params },
      { smsConfigCode: dialogTestHeaders.smsConfigCode }
    )
    if (res.success) {
      ElMessage.success('发送成功')
      dialogTestVisible.value = false
    } else {
      ElMessage.error(res.msg || '发送失败')
    }
  }

  /**
   * 删除sms配置
   */
  const deleteSmsConfig = (row: SmsConfigListItem) => {
    ElMessageBox.confirm(`确定要删除配置吗？`, '删除配置', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostSmsConfigRemove(row.id)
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
