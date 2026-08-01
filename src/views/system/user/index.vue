<!-- 用户管理页面 -->
<!-- art-full-height 自动计算出页面剩余高度 -->
<!-- art-table-card 一个符合系统样式的 class，同时自动撑满剩余高度 -->
<!-- 更多 useTable 使用示例请移步至 功能示例 下面的 高级表格示例或者查看官方文档 -->
<!-- useTable 文档：https://www.artd.pro/docs/zh/guide/hooks/use-table.html -->
<template>
  <div class="user-page art-full-height">
    <!-- 搜索栏 -->
    <UserSearch v-model="searchForm" @search="handleSearch" @reset="resetSearchParams"></UserSearch>

    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton v-auth="'add'" @click="showDialog('add')" v-ripple>新增用户</ElButton>
            <ElButton v-auth="'resetPassword'" @click="resetPassword()" v-ripple>重置密码</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @selection-change="handleSelectionChange"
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

      <!-- 用户弹窗 -->
      <UserDialog
        v-model:visible="dialogVisible"
        :type="dialogType"
        :user-id="editUserId"
        @submit="handleDialogSubmit"
      />

      <ElDialog v-model="dialogResetVisible" title="重置密码" width="25%" align-center>
        <label>请输入新密码：</label>
        <ElInput
          style="width: 230px"
          v-model="dialogResetPassword"
          placeholder="请输入重置的密码"
          type="password"
          show-password
        />
        <template #footer>
          <div class="dialog-footer">
            <ArtButtonDebounce type="primary" @click="handleResetSubmit">确定</ArtButtonDebounce>
          </div>
        </template>
      </ElDialog>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/hooks/core/useTable'
  import {
    fetchGetUserList,
    fetchPostUserEnableStatus,
    fetchPostAdminRemove,
    fetchPostUserResetPassword
  } from '@/api/system/admin'
  import UserSearch from './modules/user-search.vue'
  import UserDialog from './modules/user-dialog.vue'
  import { useDict } from '@/utils'
  import CryptoJS from 'crypto-js'
  import { DialogType } from '@/types'

  defineOptions({ name: 'User' })

  //字典相关
  const sexDict = useDict('sex')
  const statusDict = useDict('status')
  type UserListItem = Api.UserManage.UserListItem

  // 弹窗相关
  const dialogType = ref<DialogType>('add')
  const dialogVisible = ref(false)
  const editUserId = ref<string>('')

  // 搜索表单
  const searchForm = ref({
    username: undefined,
    nickname: undefined,
    sex: undefined,
    email: undefined,
    phone: undefined,
    status: undefined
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
      apiFn: fetchGetUserList,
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
        { type: 'selection' }, // 勾选列
        { type: 'index', width: 60, label: '序号' }, // 序号
        {
          prop: 'avatar',
          label: '用户名',
          width: 280,
          formatter: (row) => {
            return h('div', { class: 'user flex items-center' }, [
              h(ElImage, {
                class: 'avatar',
                src: row.avatar,
                previewSrcList: [row.avatar],
                // 图片预览是否插入至 body 元素上，用于解决表格内部图片预览样式异常
                previewTeleported: true
              }),
              h('div', {}, [
                h('p', { class: 'user-name' }, row.username),
                h('p', { class: 'email' }, row.email)
              ])
            ])
          }
        },
        {
          prop: 'sex',
          label: '性别',
          sortable: true,
          // checked: false, // 隐藏列
          formatter: (row) => {
            return h(ElTag, { type: sexDict.getTagType(row.sex) }, () => sexDict.getLabel(row.sex))
          }
        },
        { prop: 'phone', label: '手机号' },
        {
          prop: 'status',
          label: '状态',
          useSlot: true
        },
        {
          prop: 'createTime',
          label: '创建日期',
          sortable: true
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
                onClick: () => deleteUser(row)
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
  const handleSearch = (params: Record<string, any>) => {
    // 搜索参数赋值
    Object.assign(searchParams, params)
    getData()
  }
  /**
   * 提交表单数据
   */
  const handleStatusChange = async (id: string, status: number): Promise<void> => {
    await fetchPostUserEnableStatus({ id, status })
    getData()
  }
  /**
   * 显示用户弹窗
   */
  const showDialog = (type: DialogType, row?: UserListItem): void => {
    dialogType.value = type
    editUserId.value = row ? row.id : ''
    nextTick(() => {
      dialogVisible.value = true
    })
  }

  /**
   * 删除用户
   */
  const deleteUser = (row: UserListItem): void => {
    ElMessageBox.confirm(`确定要注销该用户吗？`, '注销用户', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await fetchPostAdminRemove(row.id)
      getData()
      ElMessage.success('注销成功')
    })
  }

  /**
   * 处理弹窗提交事件
   */
  const handleDialogSubmit = async () => {
    try {
      dialogVisible.value = false
      editUserId.value = ''
      getData()
    } catch (error) {
      console.error('提交失败:', error)
    }
  }

  // 选中行
  const selectedRows = ref<UserListItem[]>([])
  const dialogResetVisible = ref(false)
  const dialogResetPassword = ref<string>('')
  const passwordReg = /^(?=.*\d)(?=.*[a-zA-Z])(?=.*[^\da-zA-Z\s])[^\s]{6,12}$/
  const handleResetSubmit = async (): Promise<void> => {
    if (!dialogResetPassword.value || dialogResetPassword.value.trim().length === 0) {
      ElMessage.warning('请输入新密码')
      return
    }

    if (!passwordReg.test(dialogResetPassword.value)) {
      ElMessage.warning('密码格式至少包含字母、数字、特殊字符，6,12位（不允许空格）')
      return
    }
    await fetchPostUserResetPassword({
      ids: selectedRows.value.map((item) => item.id).join(','),
      newPassword: CryptoJS.MD5(dialogResetPassword.value).toString(CryptoJS.enc.Hex)
    })
    ElMessage.success('重置密码成功')
    dialogResetVisible.value = false
  }
  const resetPassword = () => {
    if (selectedRows.value.length === 0) {
      ElMessage.warning('请选择要重置密码的用户')
      return
    }
    dialogResetVisible.value = true
  }
  // 选中行
  /**
   * 处理表格行选择变化
   */
  const handleSelectionChange = (selection: UserListItem[]): void => {
    selectedRows.value = selection
  }
</script>
