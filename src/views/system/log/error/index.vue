<!-- 错误日志：兜底 Throwable 持久化记录查询 -->
<template>
  <div class="art-full-height">
    <ErrorSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @reset="resetSearchParams"
      @search="handleSearch"
    />
    <ElCard class="art-table-card" shadow="never">
      <ArtTableHeader
        v-model:showSearchBar="showSearchBar"
        v-model:columns="columnChecks"
        :loading="loading"
        @refresh="refreshData"
      >
      </ArtTableHeader>

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
      </ArtTable>

      <ErrorDialog v-model:visible="dialogVisible" :dataId="dataId" />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import ErrorDialog from './modules/error-dialog.vue'
  import ErrorSearch from './modules/error-search.vue'
  import { fetchGetErrorLogList } from '@/api/system/log/error'
  import { useDict } from '@/utils'

  const httpMethodDict = useDict('httpMethod')
  defineOptions({ name: 'ErrorLog' })

  type ErrorLogListItem = Api.ErrorLogManage.ErrorLogListItem

  const dialogVisible = ref(false)
  const dataId = ref<string>('')
  const showSearchBar = ref(true)

  const searchForm = ref({
    exceptionName: undefined,
    exceptionMessage: undefined,
    serviceName: undefined,
    serverIp: undefined,
    remoteIp: undefined,
    requestUrl: undefined,
    requestType: undefined,
    env: undefined,
    daterange: undefined
  })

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
      apiFn: fetchGetErrorLogList,
      apiParams: {
        current: 1,
        size: 20,
        ...searchForm.value
      },
      columnsFactory: () => [
        { type: 'index', width: 60, label: '序号' },
        { prop: 'exceptionName', label: '异常类名', minWidth: 200 },
        { prop: 'exceptionMessage', label: '异常消息', minWidth: 200, showOverflowTooltip: true },
        { prop: 'serviceName', label: '服务名称' },
        { prop: 'serverIp', label: '服务器地址' },
        { prop: 'remoteIp', label: '客户端IP' },
        { prop: 'requestUrl', label: '请求地址', minWidth: 160 },
        {
          prop: 'requestType',
          label: '请求方式',
          formatter: (row) => {
            return h(ElTag, { type: httpMethodDict.getTagType(row.requestType) }, () =>
              httpMethodDict.getLabel(row.requestType)
            )
          }
        },
        { prop: 'env', label: '环境' },
        { prop: 'createTime', label: '发生时间', minWidth: 160 },
        {
          prop: 'operation',
          label: '操作',
          width: 60,
          fixed: 'right',
          formatter: (row) =>
            h('div', [
              h(ArtButtonTable, {
                type: 'view',
                auth: 'view',
                onClick: () => showDialog(row)
              })
            ])
        }
      ]
    }
  })

  const handleSearch = (params: Record<string, any>) => {
    const { daterange, ...filtersParams } = params
    const [startTime, endTime] = Array.isArray(daterange) ? daterange : [null, null]
    Object.assign(searchParams, { ...filtersParams, startTime, endTime })
    getData()
  }

  const showDialog = (row: ErrorLogListItem): void => {
    dataId.value = row.id
    nextTick(() => {
      dialogVisible.value = true
    })
  }
</script>
