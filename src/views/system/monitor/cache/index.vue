<template>
  <div class="art-full-height">
    <ElCard class="art-table-card" shadow="never">
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="loadData">
        <template #left>
          <ElSpace wrap>
            <ElButton
              v-auth="'clear'"
              type="primary"
              :disabled="!selectedRows.length"
              v-ripple
              @click="handleClearSelected"
            >
              清理选中
            </ElButton>
            <ElButton v-auth="'clear'" type="danger" plain v-ripple @click="handleClearAll">
              清空全部
            </ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        @selection-change="handleSelectionChange"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { useTableColumns } from '@/hooks/core/useTableColumns'
  import {
    fetchGetCacheList,
    fetchPostCacheClear,
    fetchPostCacheClearAll
  } from '@/api/system/monitor/cache'

  defineOptions({ name: 'SystemCache' })

  type CacheItem = Api.CacheManage.CacheItem

  const loading = ref(false)
  const data = ref<CacheItem[]>([])
  const selectedRows = ref<CacheItem[]>([])

  const { columns, columnChecks } = useTableColumns(() => [
    { type: 'selection' },
    { type: 'index', width: 60, label: '序号' },
    { prop: 'cacheName', label: '缓存名称', minWidth: 260 },
    { prop: 'remark', label: '说明', minWidth: 220 }
  ])

  const loadData = async () => {
    loading.value = true
    try {
      data.value = (await fetchGetCacheList()) || []
      selectedRows.value = []
    } finally {
      loading.value = false
    }
  }

  const handleSelectionChange = (rows: CacheItem[]) => {
    selectedRows.value = rows
  }

  const handleClearSelected = () => {
    if (!selectedRows.value.length) {
      ElMessage.warning('请先勾选要清理的缓存')
      return
    }
    const names = selectedRows.value.map((item) => item.cacheName)
    ElMessageBox.confirm(
      `确定清理选中的 ${names.length} 个缓存吗？此操作会立即生效。`,
      '清理确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(async () => {
      await fetchPostCacheClear(names)
      ElMessage.success('清理成功')
      await loadData()
    })
  }

  const handleClearAll = () => {
    ElMessageBox.confirm('确定清空白名单内全部缓存吗？此操作会立即生效。', '清空确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      await fetchPostCacheClearAll()
      ElMessage.success('已清空全部缓存')
      await loadData()
    })
  }

  onMounted(loadData)
</script>
