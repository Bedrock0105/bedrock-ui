/**
 * 全局请求参数的一些配置
 */

import { GlobalPropertiesConfig } from '@/types/config'

const globalConfig: GlobalPropertiesConfig = {
  tenantID: '000000',
  clientId: 'artdesigpro',
  clientSecret: 'artdesigpro_secret',
  basic: 'YXJ0ZGVzaWdwcm86YXJ0ZGVzaWdwcm9fc2VjcmV0'
}

export default Object.freeze(globalConfig)
