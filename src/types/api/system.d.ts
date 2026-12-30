/**
 * namespace: Api
 *
 * 所有接口相关类型定义
 * 在.vue文件使用会报错，需要在 eslint.config.mjs 中配置 globals: { Api: 'readonly' }
 */

declare namespace Api {
  /** 缓存管理 */
  namespace CacheManage {
    /** 可清理缓存项 */
    interface CacheItem {
      /** 缓存名称（cacheName） */
      cacheName: string
      /** 中文说明 */
      remark: string
    }
  }

  /**
   * 主机 / JVM 内存汇总监控（来自 EventBus 上报，非 DB）
   */
  namespace HostMetricManage {
    /** 主机列表行：ip 为汇总键 */
    interface HostRow {
      ip: string
      metric: HostMetric
    }

    /** JVM 列表行：key 一般为 appName@ip:port */
    interface JvmRow {
      key: string
      metric: JvmMetric
    }

    interface HostMetric {
      ip?: string
      hostName?: string
      collectTime?: number
      hardware?: HardwareMetric
      os?: OsMetric
      cpu?: CpuMetric
      memory?: MemoryMetric
      disks?: DiskMetric[]
      diskIos?: DiskIoMetric[]
      networks?: NetworkMetric[]
      sensor?: SensorMetric
    }

    interface JvmMetric {
      ip?: string
      port?: number
      address?: string
      appName?: string
      collectTime?: number
      vmName?: string
      vmVersion?: string
      vmVendor?: string
      javaVersion?: string
      startTimeMs?: number
      userDir?: string
      javaHome?: string
      pid?: number
      userName?: string
      uptimeMs?: number
      inputArgs?: string[]
      heap?: HeapMetric
      nonHeap?: HeapMetric
      memoryPools?: MemoryPoolMetric[]
      classLoading?: ClassLoadingMetric
      compilation?: CompilationMetric
      bufferPools?: BufferPoolMetric[]
      threadLive?: number
      threadDaemon?: number
      threadPeak?: number
      threadTotalStarted?: number
      processCpu?: number
      gcList?: GcMetric[]
    }

    interface HardwareMetric {
      manufacturer?: string
      model?: string
      serialNumber?: string
    }

    interface DiskIoMetric {
      name?: string
      model?: string
      serial?: string
      size?: number
      readBytes?: number
      writeBytes?: number
      transferTimeMs?: number
      readBytesPerSec?: number
      writeBytesPerSec?: number
    }

    interface MemoryPoolMetric {
      name?: string
      used?: number
      committed?: number
      max?: number
    }

    interface ClassLoadingMetric {
      loadedClassCount?: number
      unloadedClassCount?: number
      totalLoadedClassCount?: number
    }

    interface CompilationMetric {
      name?: string
      totalCompilationTimeMs?: number
    }

    interface BufferPoolMetric {
      name?: string
      count?: number
      memoryUsed?: number
      totalCapacity?: number
    }

    interface OsMetric {
      manufacturer?: string
      family?: string
      version?: string
      bitness?: number
      bootTime?: number
      uptime?: number
    }

    interface CpuMetric {
      physicalCores?: number
      logicalCores?: number
      name?: string
      vendor?: string
      systemUsage?: number
      load1?: number | null
      load5?: number | null
      load15?: number | null
      perCoreUsage?: number[]
    }

    interface MemoryMetric {
      total?: number
      available?: number
      used?: number
      swapTotal?: number
      swapUsed?: number
      swapAvailable?: number
    }

    interface DiskMetric {
      name?: string
      mount?: string
      type?: string
      total?: number
      usable?: number
      used?: number
    }

    interface NetworkMetric {
      name?: string
      displayName?: string
      mac?: string
      ipv4?: string[]
      ipv6?: string[]
      bytesRecv?: number
      bytesSent?: number
      packetsRecv?: number
      packetsSent?: number
      speed?: number
      inErrors?: number
      outErrors?: number
      inDrops?: number
      /** 出站丢包或冲突数（平台差异） */
      outDrops?: number
    }

    interface SensorMetric {
      cpuTemperature?: number | null
      fanSpeeds?: number[]
      cpuVoltage?: number | null
    }

    interface HeapMetric {
      used?: number
      committed?: number
      max?: number
    }

    interface GcMetric {
      name?: string
      collectionCount?: number
      collectionTimeMs?: number
    }
  }

  namespace UserOnLineManage {
    /** 在线用户列表 */
    type UserOnLineList = Api.Common.PaginatedResponse<UserOnLineListItem>

    /** 在线用户列表项 */
    interface UserOnLineListItem {
      /**
       * 用户ID（关联业务系统用户表主键）
       */
      adminId: string

      /**
       * token唯一标识
       */
      tokenId: string

      /**
       * 账号
       */
      username: string

      /**
       * token过期时间
       */
      tokenExpired: string

      /**
       * 头像
       */
      avatar: string

      /**
       * 昵称
       */
      nickname: string

      /**
       * 手机号
       */
      phone: string
      /**
       * 邮箱
       */
      email: string

      /**
       * WebSocket连接唯一标识（服务器端连接实例ID，便于定位连接）
       */
      wsOnlyId: string

      /**
       * 客户端IP地址（记录连接来源）
       */
      clientIp: string
    }
  }
  /** 用户相关 */
  namespace UserManage {
    /** 用户列表 */
    type UserList = Api.Common.PaginatedResponse<UserListItem>

    /** 用户列表项 */
    interface UserListItem {
      /**用户id */
      id: string

      /**
       * 账号
       */
      username: string

      /**
       * 头像
       */
      avatar: string

      /**
       * 昵称
       */
      nickname: string

      /**
       * 账号状态（1正常 0停用）
       */
      status: number

      /**
       * 性别
       */
      sex: string

      /**
       * 手机号
       */
      phone: string
      /**
       * 邮箱
       */
      email: string
      /**
       * 创建时间
       */
      createTime: string
    }

    /** 用户提交表单 */
    type UserListFormData = Omit<UserListItem, 'createTime' | 'status'> & {
      remark: string
      password: string
      roleIds: string[]
      deptIds: string[]
    }

    /** 个人信息修改表单 */
    type UserProfileFormData = Pick<
      UserListFormData,
      'avatar' | 'nickname' | 'sex' | 'phone' | 'email' | 'remark'
    >

    /** 用户返回表单 */
    type UserListDetail = Omit<UserListItem, 'createTime'> & {
      remark: string
      adminRole: { roleId: string; roleName: string; roleAlias: string }[]
      adminDept: { deptId: string; deptName: string }[]
    }

    /** 用户搜索参数 */
    type UserSearchParams = Partial<
      Pick<UserListItem, 'username' | 'nickname' | 'sex' | 'phone' | 'status'> &
        Api.Common.CommonSearchParams
    >
  }

  /** 角色相关 */
  namespace RoleManage {
    /** 角色列表 */
    type RolePageList = Api.Common.PaginatedResponse<RoleListItem>

    /** 角色列表项 */
    interface RoleListItem {
      /**角色id */
      id: string
      /**
       * 角色名称
       */
      roleName: string
      /**
       * 角色别名
       */
      roleAlias: string
      /**
       * 角色排序
       */
      sort: number
      /**
       * 角色描述
       */
      remark: string
      /**
       * 创建时间
       */
      createTime?: string
    }
    /**保存数据或者接口权限 */
    interface RoleSubmitPermissionParam {
      /**
       * 角色ID
       */
      roleId: string

      /**
       * 权限类型，1--->接口权限，2---->数据权限
       */
      permType?: number

      /**
       * 权限id集合
       */
      permissionIds: string[]
    }
    /** 角色搜索参数 */
    type RoleSearchParams = Partial<Pick<RoleListItem, 'roleName' | 'roleAlias'>>
    /** 角色分页搜索参数 */
    type RolePageSearchParams = RoleSearchParams & Api.Common.CommonSearchParams
  }
  /** 数据权限 */
  namespace DataPermission {
    /** 权限列表 */
    type DataPermissionPage = Api.Common.PaginatedResponse<DataPermissionListItem>
    /** 权限列表项 */
    interface DataPermissionListItem {
      /**权限id */
      id: string

      /**菜单id */
      menuId: string
      /**权限名称 */
      name: string

      /**
       * Mapper方法唯一标识（格式：全限定类名.方法名，如com.bedrock.mapper.UserMapper.list）
       */
      mapperId: string

      /**
       * 数据范围类型（枚举：如ALL-全部数据、DEPT-本部门、OWN-本人等）
       */
      scopeType: string

      /**
       * 数据库过滤列名（如dept_id、create_user_id）
       */
      scopeColumn: string

      /**
       * 对应Java实体类字段名（如deptId、createUserId，用于ORM映射）
       */
      scopeField: string

      /**
       * 数据范围值
       */
      scopeValue: string

      /**
       * 描述
       */
      remark: string

      /**
       * 创建时间
       */
      createTime: string
    }

    /** 提交表单 */
    type DataPermissionFormData = Omit<DataPermissionListItem, 'createTime'>
    /** 权限搜索参数 */
    type DataPermissionSearchParams = Partial<
      Pick<DataPermissionListItem, 'menuId' | 'name' | 'mapperId'>
    >
    /** 权限分页搜索参数 */
    type DataPermissionPageSearchParams = DataPermissionSearchParams & Api.Common.CommonSearchParams
  }
  /** 部门管理 */
  namespace DeptManage {
    /** 部门列表项 */
    interface DeptListItem {
      /**部门id */
      id: string

      /**
       * 上级id
       */
      parentId: string

      /**
       * 组织类型(保留字段)
       */
      category?: number

      /**
       * 部门名称
       */
      deptName: string

      /**
       * 部门编号
       */
      deptCode: string
      /**
       * 排序
       */
      sort: number
      /**备注 */
      remark: string

      /**
       * 创建时间
       */
      createTime: string
      /**
       * 子部门
       */
      children: DeptListItem[]
      /**
       * 是否有下级
       */
      hasChildren: boolean
    }
    /** 部门详情 */
    type DeptDetail = Omit<DeptListItem, 'createTime' | 'children' | 'hasChildren'> & {
      /**上级名称 */
      parentName: string
    }
    /** 部门提交表单 */
    type DeptFormData = Omit<DeptListItem, 'createTime' | 'children' | 'hasChildren'>
  }
  /**客户端 */
  namespace ClientManage {
    /** 客户端分页 */
    type ClientList = Api.Common.PaginatedResponse<ClientListItem>
    /** 客户端列表 */
    interface ClientListItem {
      /** id */
      id: string
      /**
       * 客户端唯一标识（主键）
       */
      clientId: string

      /**
       * 客户端可访问的资源ID列表（多个用逗号分隔）
       */
      resourceIds: string

      /**
       * 客户端密钥（加密存储）
       */
      clientSecret: string

      /**
       * 客户端权限范围（多个用空格分隔，如read write）
       */
      scope: string

      /**
       * 支持的授权类型（多个用逗号分隔，如password,refresh_token）
       */
      authorizedGrantTypes: string

      /**
       * 注册的重定向URI（多个用逗号分隔）
       */
      registeredRedirectUri: string

      /**
       * access_token有效期（秒，NULL表示使用默认值）
       */
      accessTokenValidity: number

      /**
       * refresh_token有效期（秒，NULL表示使用默认值）
       */
      refreshTokenValidity: number

      /**
       * 额外信息（通常存储JSON格式的扩展配置）
       */
      additionalInformation: string

      /**
       * 不需要确定的鉴权
       */
      autoApprove: string
      /**描述 */
      remark: string
    }
    /** 提交表单 */
    type ClientFormData = ClientListItem
    /** 用户搜索参数 */
    type ClientSearchParams = Partial<
      Pick<ClientListItem, 'clientId'> & Api.Common.CommonSearchParams
    >
  }
  /**租户套餐 */
  namespace TenantManage {
    /** 客户端分页 */
    type TenantList = Api.Common.PaginatedResponse<TeanntListItem>
    /** 客户端列表 */
    interface TeanntListItem {
      /** id */
      id: string

      /**租户ID */
      tenantId: string
      /**
       * 账号
       */
      username: string
      /**
       * 租户全称（如 阿里巴巴集团有限公司）
       */
      tenantName: string

      /**
       * 租户简称（如 阿里，用于显示优化）
       */
      tenantShortName: string

      /**
       * 租户Logo地址（OSS/CDN链接）
       */
      tenantLogo: string

      /**
       * 所属行业（如 互联网、金融、制造，可关联字典表）
       */
      industry: string

      /**
       * 联系人姓名
       */
      contactPerson: string

      /**
       * 联系人手机号（用于登录验证、通知）
       */
      contactPhone: string

      /**
       * 联系人邮箱（用于找回密码、系统通知）
       */
      contactEmail: string

      /**
       * 过期时间（为空表示永久有效，用于付费租户）
       */
      expireTime: string

      /**
       * 租户状态（1-正常，0-禁用）
       */
      status: number
    }
    /** 提交表单 */
    type TenantFormData = Partial<
      TeanntListItem & {
        //业务描述（租户核心业务简介）
        businessDesc: string
        //联系地址
        contactAddress: string
        //套餐ID（关联套餐表）
        packageId: string
        //租户专属域名
        tenantDomain: string
        // 最大用户数 （0表示无限制）
        maxUserNum: number
        // 备注
        remark: string
        //扩展配置
        extConfig: string
        // 禁用/注销原因
        disableReason: string
        //独立数据库实例ID
        dbInstanceId: string
        /**
         * 密码
         */
        password: string
      }
    >
    /** 用户搜索参数 */
    type TenantSearchParams = Partial<
      Pick<
        TeanntListItem,
        'tenantId' | 'tenantName' | 'contactPerson' | 'contactPhone' | 'contactEmail' | 'status'
      > &
        Api.Common.CommonSearchParams
    >
  }
  /**租户套餐 */
  namespace TenantPackageManage {
    /** 客户端分页 */
    type TenantPackageList = Api.Common.PaginatedResponse<TeanntPackageListItem>
    /** 客户端列表 */
    interface TeanntPackageListItem {
      /** id */
      id: string
      /**
       * 套餐名称
       */
      name: string

      /**
       * 备注
       */
      remark: string
    }
    /** 提交表单 */
    type TenantPackageFormData = TeanntPackageListItem & { menuIdList: string[] }
    /** 用户搜索参数 */
    type TenantPackageSearchParams = Partial<
      Pick<TeanntPackageListItem, 'name'> & Api.Common.CommonSearchParams
    >
  }
  /** 参数配置 */
  namespace ParamConfigManage {
    /** 参数配置列表 */
    type ParamConfigPage = Api.Common.PaginatedResponse<ParamConfigListItem>
    /** 参数配置列表项 */
    interface ParamConfigListItem {
      /**参数id */
      id: string
      /**
       * 配置键（唯一标识，如"sys_api_timeout"=接口超时时间、"sys_file_max_size"=文件最大上传大小）
       */
      configKey: string

      /**
       * 配置值（具体配置内容，如"3000"（毫秒）、"10"（MB））
       */
      configValue: string

      /**
       * 配置名称（显示用描述，如"接口超时时间（毫秒）"、"文件最大上传大小（MB）"）
       */
      configName: string

      /**
       * 备注（如"该配置超过10MB可能导致服务器存储压力增大"）
       */
      remark: string
    }
    /**提交表单 */
    type ParamConfigFormData = ParamConfigListItem
    /** 搜索参数 */
    type ParamConfigSearchParams = Partial<
      Pick<ParamConfigListItem, 'configName' | 'configKey'> & Api.Common.CommonSearchParams
    >
  }
  /** 接口权限 */
  namespace ApiPermission {
    /** 权限列表 */
    type ApiPermissionPage = Api.Common.PaginatedResponse<ApiPermissionListItem>
    /** 权限列表项 */
    interface ApiPermissionListItem {
      /**权限id */
      id: string

      /**菜单id */
      menuId: string

      /**权限名称 */
      name: string

      /**
       * 权限标识
       */
      permission: string

      /**
       * 接口路径（例：/api/user/list，与bedrock_api表path字段保持一致）
       */
      path: string

      /**
       * HTTP请求方法（枚举：GET、POST、PUT、DELETE、PATCH等）
       */
      method: string

      /**
       * 描述
       */
      remark: string
      /**
       * 创建时间
       */
      createTime: string
    }

    /** 提交表单 */
    type ApiPermissionFormData = Omit<ApiPermissionListItem, 'createTime'>
    /** 权限搜索参数 */
    type ApiPermissionSearchParams = Partial<
      Pick<ApiPermissionListItem, 'menuId' | 'name' | 'permission'>
    >
    /** 权限分页搜索参数 */
    type ApiPermissionPageSearchParams = ApiPermissionSearchParams & Api.Common.CommonSearchParams
  }
  /** 菜单类型 */
  namespace MeunManage {
    /**菜单列表 */
    interface MeunListItem {
      /**
       * 菜单ID
       */
      id: string
      /**
       * 菜单名称
       */
      menuName: string

      /**
       * 菜单编码（唯一标识）
       */
      menuCode: string

      /**
       * 父菜单ID（0表示根菜单）
       */
      parentId: string
      /**
       * 祖级列表（逗号分隔的父ID列表）
       */
      ancestors: string
      /**
       * 菜单类型：1-目录，2-菜单，3-按钮, 4-外部链接
       */
      menuType: number

      /**
       * 是否为iframe ：0-否，1-是
       */
      isIframe: number
      /**
       * 菜单图标
       */
      menuIcon: string

      /**
       * 排序号（从小到大）
       */
      sort: number

      /**
       * 路由路径
       */
      routePath: string

      /**
       * 组件路径
       */
      componentPath: string

      /**
       * 外链地址
       */
      externalUrl: string
      /**
       * 激活路径
       * 用于详情页等隐藏菜单，指定高亮显示的父级菜单路径\n例如：用户详情页高亮显示"用户管理"菜单
       */
      activePath: string

      /**
       * 是否缓存页面：0-否，1-是
       */
      isCache: number

      /**
       * 是否在标签页中隐藏：0-隐藏，1-显示
       */
      isHideTab: number
      /**
       * 是否在菜单中隐藏：0-隐藏，1-显示
       */
      isHide: number
      /**
       * 是否固定标签：0-否，1-是（前端多标签页使用）
       */
      isAffix: number

      /**
       * 是否显示徽章：0-否，1-是
       */
      isShowBadge: number

      /**
       * 文本徽章
       */
      showTextBadge: string

      /**
       * 是否全屏显示：0-否，1-是
       */
      isFullScreen: number

      /**
       * 状态：0-禁用，1-启用
       */
      status: number

      /**
       * 修改时间
       */
      updateTime: string

      /**
       * 是否有下级
       */
      hasChildren: boolean

      /**
       * 子节点
       */
      children: Array<MeunListItem>
    }
    /** 菜单表单 */
    interface MenuFormData {
      id: string
      menuName: string
      menuCode: string
      parentId: string
      menuType: number
      routePath: string
      componentPath: string
      menuIcon: string
      status: number
      sort: number
      isCache: number
      isHideTab: number
      isHide: number
      externalUrl: string
      isIframe: number
      isShowBadge: number
      showTextBadge: string
      isAffix: number
      isFullScreen: number
      activePath: string
    }

    /** 菜单搜索参数 */
    type MenuSearchParams = Partial<Pick<MeunListItem, 'menuName' | 'menuCode' | 'parentId'>>
  }

  /** 字典类型 */
  namespace DictManage {
    /** 字典列表 */
    type DictList = Api.Common.PaginatedResponse<DictListItem>

    /** 字典列表项 */
    interface DictListItem {
      /**
       * 字典ID
       */
      id: string
      /**
       * 字典编码
       */
      dictCode: string

      /**
       * 字典标签（显示用文本，如"男"、"待支付"）
       */
      dictLabel: string

      /**
       * 字典值（实际存储/使用的编码，如"1"、"0"）
       */
      dictValue: string

      /**
       * 父字典ID（支持多级字典，顶级字典为0，
       */
      parentId: string
      /**
       * 标签类型（如"primary"、"success"、"warning"、"danger"、"info"）
       */
      tagType: 'primary' | 'success' | 'warning' | 'info' | 'danger' | '' | null

      /**
       * 排序号（数值越小越靠前，控制字典项展示顺序）
       */
      sort: number

      /**
       * 状态：1=启用（可选可回显），2=封存（不可选可回显），0=禁用（不可选不可回显）
       */
      status: number

      /**
       * 备注（如"该字典项仅用于C端订单展示"）
       */
      remark: string

      /**
       * 父字典名称
       */
      parentName: string

      /**
       * 是否有子节点
       */
      hasChildren: boolean
    }
    /** 指定搜索参数 */
    type DictSearchParams = Partial<Pick<DictListItem, 'dictLabel' | 'parentId' | 'dictCode'>>
    /** 提交表单 */
    type DictFormData = Omit<DictListItem, 'parentName', 'hasChildren'>
    /** 指定搜索参数 */
    type DictSearchPageParams = DictSearchParams & Api.Common.CommonSearchParams
  }
}
