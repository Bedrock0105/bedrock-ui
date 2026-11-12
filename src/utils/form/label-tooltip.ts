import { h } from 'vue'
import { ElIcon, ElTooltip } from 'element-plus'
import { QuestionFilled } from '@element-plus/icons-vue'

/**
 * 创建带问号 tooltip 的表单标签渲染函数
 * 供 ElFormItem 的 #label 插槽，或 ArtForm items[].label 使用。
 *
 * @param label 标签文本
 * @param tooltip 问号悬停提示内容
 * @returns Vue 组件渲染函数
 */
export function createLabelTooltip(label: string, tooltip: string) {
  return () =>
    h('span', { class: 'flex items-center' }, [
      h('span', label),
      h(ElTooltip, { content: tooltip, placement: 'top' }, () =>
        h(ElIcon, { class: 'ml-0.5 cursor-help' }, () => h(QuestionFilled))
      )
    ])
}
