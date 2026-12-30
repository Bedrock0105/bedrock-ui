/**
 * 字典相关统一导出
 */
import { fetchGetDictValue } from '@/api/system/dict'
import { reactive } from 'vue'
type DictListItem = Api.DictManage.DictListItem

/** 字典项封存状态（仅字典使用，不进通用常量） */
const DICT_STATUS_SEALED = 2

interface DictStorageItem {
  id: string
  key: string
  code: string
  label: string
  value: string
  parentId: string
  hasChildren: boolean
  status: number
  tagType: 'primary' | 'success' | 'warning' | 'info' | 'danger' | '' | null
}

interface Dict {
  /**
   * 字典数据
   */
  dictStorageItem: DictStorageItem[]

  /**
   * 获取字典lable
   */
  getLabel(value: string | number | null | undefined): string | undefined

  /**
   * 获取字典value
   */
  getValue(label: string | number | null | undefined): string | undefined

  /**
   * 获取字典tagType
   */
  getTagType(
    value: string | number | null | undefined
  ): 'primary' | 'success' | 'warning' | 'info' | 'danger'

  /**
   * 获取所有非禁用字典（启用 + 封存），用于查询条件与回显
   */
  getAll(): DictStorageItem[]

  /**
   * 获取可选字典（排除封存），用于新增/编辑表单
   */
  getSelectable(): DictStorageItem[]

  /**
   * 表单选项：排除封存；若当前值（单值或数组）已含封存项则一并返回，避免编辑回显空白
   */
  getFormOptions(currentValue?: string | number | Array<string | number> | null): DictStorageItem[]
}
/**
 * 字典存储结构
 */
interface DictStorage {
  [mapKey: string]: Dict
}
/**
 * 创建字典对象
 */
function createDict(): Dict {
  return {
    dictStorageItem: [],
    getLabel(value: string | number | null | undefined): string | undefined {
      if (value === null || value === undefined) {
        return undefined
      }
      const valueStr = value.toString()
      const item = this.dictStorageItem.find((item) => item.value === valueStr)
      return item?.label || undefined
    },
    getValue(label: string | number | null | undefined): string | undefined {
      if (label === null || label === undefined) {
        return undefined
      }
      const labelStr = label.toString()
      const item = this.dictStorageItem.find((item) => item.label === labelStr)
      return item?.value || undefined
    },
    getTagType(
      value: string | number | null | undefined
    ): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
      if (value === null || value === undefined) {
        return 'info'
      }
      const valueStr = value.toString()
      const item = this.dictStorageItem.find((item) => item.value === valueStr)
      return item?.tagType || 'info'
    },
    getAll(): DictStorageItem[] {
      return this.dictStorageItem
    },
    getSelectable(): DictStorageItem[] {
      return this.dictStorageItem.filter((item) => item.status !== DICT_STATUS_SEALED)
    },
    getFormOptions(
      currentValue?: string | number | Array<string | number> | null
    ): DictStorageItem[] {
      const selectable = this.getSelectable()
      if (currentValue === null || currentValue === undefined || currentValue === '') {
        return selectable
      }
      const values = (Array.isArray(currentValue) ? currentValue : [currentValue])
        .filter((v) => v !== null && v !== undefined && v !== '')
        .map((v) => v.toString())
      if (values.length === 0) {
        return selectable
      }
      const result = [...selectable]
      const selected = new Set(selectable.map((item) => item.value))
      for (const valueStr of values) {
        if (selected.has(valueStr)) {
          continue
        }
        const sealed = this.dictStorageItem.find((item) => item.value === valueStr)
        if (sealed) {
          result.push(sealed)
          selected.add(valueStr)
        }
      }
      return result
    }
  }
}
/**
 * 字典工具类（支持同步/异步获取）
 */
function createDictService() {
  const dictStorage: DictStorage = {}
  const pendingRequests = new Map<string, string>()

  // 异步加载字典（内部使用）
  const useDict = (dictCode: string, parentId?: string): Dict => {
    const mapKey = `${dictCode}_${parentId || '0'}`
    if (dictStorage[mapKey]) {
      return dictStorage[mapKey]
    }
    if (pendingRequests.has(mapKey)) {
      return dictStorage[mapKey]
    }
    const dict = reactive<Dict>(createDict())
    dictStorage[mapKey] = dict
    pendingRequests.set(mapKey, 'pending')
    fetchGetDictValue({ dictCode, parentId })
      .then((data) => {
        dict.dictStorageItem = data.map((item: DictListItem) => {
          return {
            id: item.id,
            key: item.id,
            code: item.dictCode,
            label: item.dictLabel,
            value: item.dictValue,
            parentId: item.parentId,
            tagType: item.tagType,
            status: item.status,
            hasChildren: item.hasChildren
          }
        })
      })
      .catch((error) => {
        console.error(`获取字典 ${dictCode} 失败:`, error)
        // 失败：清空数据
        delete dictStorage[mapKey]
      })
      .finally(() => pendingRequests.delete(mapKey))
    return dict
  }

  return {
    /** 获取字典对象 */
    useDict,
    /** 清除指定字典缓存 */
    clearDict: (dictCode: string, parentId?: string) => {
      const mapKey = `${dictCode}_${parentId || '0'}`
      delete dictStorage[mapKey]
    },
    /** 清除所有字典缓存 */
    clearAll: () => {
      Object.keys(dictStorage).forEach((key) => delete dictStorage[key])
      pendingRequests.clear()
    }
  }
}
// 全局仅实例化一次，确保 dictStorage 和 pendingRequests 全局共享
// 导出需要的方法（如 useDict、clearDict 等）
export const { useDict, clearDict, clearAll } = createDictService()
