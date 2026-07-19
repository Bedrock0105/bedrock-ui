<template>
  <ElDialog
    :title="dialogTitle"
    :model-value="visible"
    @update:model-value="handleCancel"
    width="800px"
    align-center
    class="menu-dialog"
    @closed="handleClosed"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px">
      <ElFormItem label="菜单类型">
        <ElRadioGroup v-model="menuType" :disabled="disableMenuType">
          <ElRadioButton value="catalog" label="catalog" v-if="dialogType.includes('catalog')"
            >目录</ElRadioButton
          >
          <ElRadioButton value="menu" label="menu" v-if="dialogType.includes('menu')"
            >菜单</ElRadioButton
          >
          <ElRadioButton
            value="button"
            label="button"
            v-if="parentId !== '0' && dialogType.includes('button')"
            >按钮</ElRadioButton
          >
          <ElRadioButton
            value="externallinks"
            label="externallinks"
            v-if="dialogType.includes('externallinks')"
            >外链</ElRadioButton
          >
        </ElRadioGroup>
      </ElFormItem>

      <!-- 菜单表单 -->
      <template v-if="!(menuType === 'button')">
        <ElRow :gutter="20">
          <ElCol :span="12">
            <ElFormItem label="菜单名称" prop="menuName">
              <ElInput v-model="form.menuName" placeholder="菜单名称" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem label="菜单编号" prop="menuCode">
              <ElInput v-model="form.menuCode" placeholder="菜单编号" />
            </ElFormItem>
          </ElCol>
        </ElRow>

        <ElRow :gutter="20">
          <ElCol :span="12">
            <ElFormItem prop="routePath">
              <template #label>
                <component
                  :is="
                    createLabelTooltip(
                      '路由地址',
                      '一级菜单：以 / 开头的绝对路径（如 /dashboard）\n二级及以下：相对路径（如 console、user）'
                    )
                  "
                />
              </template>
              <ElInput v-model="form.routePath" placeholder="如：/dashboard 或 console" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem prop="componentPath">
              <template #label>
                <component
                  :is="
                    createLabelTooltip(
                      '组件路径',
                      '一级父级菜单：填写 /index/index\n具体页面：填写组件路径（如 /system/user）\n目录菜单：留空'
                    )
                  "
                />
              </template>
              <ElInput v-model="form.componentPath" placeholder="如：/system/user 或留空" />
            </ElFormItem>
          </ElCol>
        </ElRow>

        <ElRow :gutter="20">
          <ElCol :span="12">
            <ElFormItem label="图标" prop="menuIcon">
              <ElInput v-model="form.menuIcon" width="100%" placeholder="如：ri:user-line" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem label="菜单排序" prop="sort">
              <ElInputNumber
                v-model="form.sort"
                style="width: 100%"
                :min="0"
                controls-position="right"
              />
            </ElFormItem>
          </ElCol>
        </ElRow>

        <ElRow :gutter="20">
          <ElCol :span="12">
            <ElFormItem label="文本徽章" prop="showTextBadge">
              <ElInput v-model="form.showTextBadge" placeholder="文本徽章内容" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem prop="activePath">
              <template #label>
                <component
                  :is="
                    createLabelTooltip(
                      '激活路径',
                      '用于详情页等隐藏菜单，指定高亮显示的父级菜单路径\n例如：用户详情页高亮显示[用户管理]菜单'
                    )
                  "
                />
              </template>
              <ElInput v-model="form.activePath" placeholder="如：/system/user" />
            </ElFormItem>
          </ElCol>
        </ElRow>
        <ElRow :gutter="20">
          <ElCol :span="12" v-if="menuType === 'externallinks'">
            <ElFormItem label="外部链接" prop="link">
              <ElInput
                v-model="form.externalUrl"
                placeholder="外部链接/内嵌地址(https://www.baidu.com)"
              />
            </ElFormItem>
          </ElCol>
        </ElRow>
        <ElRow :gutter="20">
          <ElCol :span="6">
            <ElFormItem label="是否启用" prop="status">
              <ElSwitch v-model="form.status" :active-value="1" :inactive-value="0" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="6">
            <ElFormItem label="页面缓存" prop="isCache">
              <ElSwitch v-model="form.isCache" :active-value="1" :inactive-value="0" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="6">
            <ElFormItem label="是否内嵌" prop="isIframe">
              <ElSwitch v-model="form.isIframe" :active-value="1" :inactive-value="0" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="6">
            <ElFormItem label="显示徽章" prop="isShowBadge">
              <ElSwitch v-model="form.isShowBadge" :active-value="1" :inactive-value="0" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="6">
            <ElFormItem label="固定标签" prop="isAffix">
              <ElSwitch v-model="form.isAffix" :active-value="1" :inactive-value="0" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="6">
            <ElFormItem label="菜单隐藏" prop="isHide">
              <ElSwitch v-model="form.isHide" :active-value="1" :inactive-value="0" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="6">
            <ElFormItem label="标签隐藏" prop="isHideTab">
              <ElSwitch v-model="form.isHideTab" :active-value="1" :inactive-value="0" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="6">
            <ElFormItem label="全屏页面" prop="isFullScreen">
              <ElSwitch v-model="form.isFullScreen" :active-value="1" :inactive-value="0" />
            </ElFormItem>
          </ElCol>
        </ElRow>
      </template>

      <!-- 权限表单 -->
      <template v-if="menuType === 'button'">
        <ElRow :gutter="20">
          <ElCol :span="12">
            <ElFormItem label="按钮名称" prop="menuName">
              <ElInput v-model="form.menuName" placeholder="菜单名称" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="12">
            <ElFormItem label="按钮编号" prop="menuCode">
              <ElInput v-model="form.menuCode" placeholder="菜单编号" />
            </ElFormItem>
          </ElCol>
        </ElRow>
        <ElRow :gutter="20">
          <ElCol :span="12">
            <ElFormItem label="权限排序" prop="sort">
              <ElInputNumber
                v-model="form.sort"
                style="width: 100%"
                :min="0"
                controls-position="right"
              />
            </ElFormItem>
          </ElCol>
        </ElRow>
      </template>
    </ElForm>

    <template #footer>
      <span class="dialog-footer">
        <ElButton @click="handleCancel">取 消</ElButton>
        <ArtButtonDebounce type="primary" @click="handleSubmit">确 定</ArtButtonDebounce>
      </span>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { ElIcon, ElTooltip } from 'element-plus'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { fetchPostMenuSubmit, fetchPostMenuEdit } from '@/api/system/menu'
  type MeunListItem = Api.MeunManage.MeunListItem
  type MenuFormData = Api.MeunManage.MenuFormData
  type DialogType = 'menu' | 'button' | 'catalog' | 'externallinks'
  interface Props {
    visible: boolean
    editData?: MeunListItem | any
    parentId?: string
    dialogType: DialogType[]
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    dialogType: () => ['menu', 'externallinks'],
    parentId: '0'
  })

  /**
   * 创建带 tooltip 的表单标签
   * @param label 标签文本
   * @param tooltip 提示文本
   * @returns 渲染函数
   */
  const createLabelTooltip = (label: string, tooltip: string) => {
    return () =>
      h('span', { class: 'flex items-center' }, [
        h('span', label),
        h(
          ElTooltip,
          {
            content: tooltip,
            placement: 'top'
          },
          () => h(ElIcon, { class: 'ml-0.5 cursor-help' }, () => h(QuestionFilled))
        )
      ])
  }

  const emit = defineEmits<Emits>()

  const formRef = ref<FormInstance>()
  const menuType = ref<'menu' | 'button' | 'catalog' | 'externallinks'>('menu')
  const isEdit = ref(false)

  const form = reactive<MenuFormData>({
    id: '',
    menuName: '',
    menuCode: '',
    parentId: '',
    menuType: 1,
    routePath: '',
    componentPath: '',
    menuIcon: '',
    status: 1,
    sort: 0,
    isCache: 1,
    isHideTab: 0,
    isHide: 0,
    externalUrl: '',
    isIframe: 0,
    isShowBadge: 0,
    showTextBadge: '',
    isAffix: 0,
    isFullScreen: 0,
    activePath: ''
  })

  const rules = reactive<FormRules>({
    menuName: [
      { required: true, message: '请输入菜单名称', trigger: 'blur' },
      { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
    ],
    routePath: [{ required: true, message: '请输入路由地址', trigger: 'blur' }],
    componentPath: [{ required: false, message: '请输入组件路径', trigger: 'blur' }],
    menuCode: [{ required: true, message: '请输入菜单编号', trigger: 'blur' }]
  })

  const dialogTitle = computed(() => {
    let type = ''
    if (menuType.value === 'catalog') {
      type = '目录'
    } else if (menuType.value === 'menu') {
      type = '菜单'
    } else if (menuType.value === 'button') {
      type = '按钮'
    } else {
      type = '外链'
    }
    return isEdit.value ? `编辑${type}` : `新建${type}`
  })

  /**
   * 是否禁用菜单类型切换
   */
  const disableMenuType = computed(() => {
    if (isEdit.value) return true
    return false
  })

  /**
   * 重置表单数据
   */
  const resetForm = (): void => {
    formRef.value?.resetFields()
    Object.assign(form, {
      id: '',
      menuName: '',
      menuCode: '',
      parentId: '0',
      menuType: 1,
      routePath: '',
      componentPath: '',
      menuIcon: '',
      status: 1,
      sort: 0,
      isCache: 1,
      isHide: 0,
      isHideTab: 0,
      externalUrl: '',
      isIframe: 0,
      isShowBadge: 0,
      showTextBadge: '',
      isAffix: 0,
      isFullScreen: 0
    })
  }

  /**
   * 加载表单数据（编辑模式）
   */
  const loadFormData = (): void => {
    if (!props.editData) return

    isEdit.value = true
    /** 重置表单 */
    resetForm()

    const row = props.editData
    Object.assign(form, { ...row })
    // form.id = row.id
    // form.menuName = row.menuName
    // form.menuCode = row.menuCode
    // form.routePath = row.routePath
    // form.componentPath = row.componentPath
    // form.menuIcon = row.menuIcon
    // form.status = row.status
    // form.sort = row.sort
    // form.isCache = row.isCache
    // form.isHideTab = row.isHideTab
    // form.isHide = row.isHide
    // form.externalUrl = row.externalUrl
    // form.isIframe = row.isIframe
    // form.isShowBadge = row.isShowBadge
    // form.showTextBadge = row.showTextBadge
    // form.isAffix = row.isAffix
    // form.isFullScreen = row.isFullScreen
  }

  const menuTypeTransformationVaule = (): number => {
    if (menuType.value === 'catalog') {
      return 1
    }
    if (menuType.value === 'menu') {
      return 2
    }
    if (menuType.value === 'button') {
      return 3
    }

    return 4
  }

  /**
   * 提交表单
   */
  const handleSubmit = async (): Promise<void> => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (valid) {
        try {
          form.parentId = props.parentId ?? '0'
          form.menuType = menuTypeTransformationVaule()
          if (!isEdit.value) {
            await fetchPostMenuSubmit(form)
          } else {
            await fetchPostMenuEdit(form)
          }
          ElMessage.success(`${isEdit.value ? '编辑' : '新增'}成功`)
          emit('submit')
        } catch {
          ElMessage.error(`${isEdit.value ? '编辑' : '新增'}失败`)
        }
      }
    })
  }

  /**
   * 取消操作
   */
  const handleCancel = (): void => {
    emit('update:visible', false)
  }

  /**
   * 对话框关闭后的回调
   */
  const handleClosed = (): void => {
    resetForm()
    isEdit.value = false
  }

  /**
   * 监听对话框显示状态
   */
  watch(
    () => props.visible,
    (newVal) => {
      if (newVal) {
        menuType.value = props.dialogType[0]
        nextTick(() => {
          if (props.editData) {
            loadFormData()
          }
        })
      }
    }
  )

  /**
   * 监听菜单类型变化
   */
  watch(
    () => props.dialogType,
    (newType) => {
      if (props.visible) {
        menuType.value = newType[0]
      }
    }
  )
</script>
