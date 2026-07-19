<!-- 用户管理 -->
<!-- art-full-height 自动计算出页面剩余高度 -->
<!-- art-table-card 一个符合系统样式的 class，同时自动撑满剩余高度 -->
<!-- 更多 useTable 使用示例请移步至 功能示例 下面的 高级表格示例或者查看官方文档 -->
<!-- useTable 文档：https://www.artd.pro/docs/zh/guide/hooks/use-table.html -->
<template>
  <div class="art-full-height">
    <!-- 搜索栏 -->
    <OperationSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @reset="resetSearchParams"
      @search="handleSearch"
    />
    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <ArtTableHeader
        v-model:showSearchBar="showSearchBar"
        v-model:columns="columnChecks"
        :loading="loading"
        @refresh="refreshData"
      >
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

      <!-- 查看弹窗 -->
      <OperationDialog v-model:visible="dialogVisible" :dataId="dataId" />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import OperationDialog from './modules/operation-dialog.vue'
  import OperationSearch from './modules/operation-search.vue'
  import { fetchGetOperationList } from '@/api/system/log/operation'
  import { useDict } from '@/utils'
  const httpMethodDict = useDict('httpMethod')
  defineOptions({ name: 'Operation' })

  type OperationListItem = Api.OperationManage.OperationListItem

  // 弹窗相关
  const dialogVisible = ref(false)
  const dataId = ref<string>('')
  const showSearchBar = ref(true)
  // 搜索表单
  const searchForm = ref({
    type: undefined,
    subType: undefined,
    userName: undefined,
    serviceName: undefined,
    serverIp: undefined,
    remoteIp: undefined,
    requestUrl: undefined,
    requestType: undefined,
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
    // 核心配置
    core: {
      apiFn: fetchGetOperationList,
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
          prop: 'type',
          label: '日志类型'
        },
        { prop: 'subType', label: '日志子类型' },
        {
          prop: 'serviceName',
          label: '服务名称'
        },
        {
          prop: 'serverIp',
          label: '服务器地址'
        },
        {
          prop: 'remoteIp',
          label: '操作IP地址'
        },
        {
          prop: 'requestUrl',
          label: '请求地址'
        },
        {
          prop: 'requestType',
          label: '请求方式',
          formatter: (row) => {
            return h(ElTag, { type: httpMethodDict.getTagType(row.requestType) }, () =>
              httpMethodDict.getLabel(row.requestType)
            )
          }
        },
        {
          prop: 'duration',
          label: '执行时间(毫秒)',
          sortable: true
        },
        {
          prop: 'action',
          label: '日志内容'
        },
        {
          prop: 'userName',
          label: '操作人'
        },
        {
          prop: 'env',
          label: '环境'
        },
        {
          prop: 'createTime',
          label: '请求时间'
        },
        {
          prop: 'operation',
          label: '操作',
          width: 60,
          fixed: 'right', // 固定列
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

  /**
   * 搜索处理
   * @param params 搜索参数
   */
  const handleSearch = (params: Record<string, any>) => {
    // 处理日期区间参数，把 daterange 转换为 startTime 和 endTime
    const { daterange, ...filtersParams } = params
    const [startTime, endTime] = Array.isArray(daterange) ? daterange : [null, null]

    // 搜索参数赋值
    Object.assign(searchParams, { ...filtersParams, startTime, endTime })
    getData()
  }
  /**
   * 显示用户弹窗
   */
  const showDialog = (row: OperationListItem): void => {
    dataId.value = row.id
    nextTick(() => {
      dialogVisible.value = true
    })
  }
</script>
