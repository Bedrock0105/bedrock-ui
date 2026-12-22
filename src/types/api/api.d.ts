/**
 * namespace: Api
 *
 * 所有接口相关类型定义
 * 在.vue文件使用会报错，需要在 eslint.config.mjs 中配置 globals: { Api: 'readonly' }
 */

declare namespace Api {
  /** 通用类型 */
  namespace Common {
    /** 分页参数 */
    interface PaginationParams {
      /** 当前页码 */
      current: number
      /** 每页条数 */
      size: number
      /** 总条数 */
      total: number
    }
    interface TreeNode {
      /**节点唯一标识 */
      id: string
      /** 上级节点id */
      parentId: string
      /** 节点排序 */
      sort: string
      /**节点名称 */
      name: string

      /**
       * 子孙节点
       */
      children: TreeNode[]
    }

    /** 通用搜索参数 */
    type CommonSearchParams = Pick<PaginationParams, 'current' | 'size'>

    /** 分页响应基础结构 */
    interface PaginatedResponse<T = any> {
      records: T[]
      current: number
      size: number
      total: number
    }

    /** 启用状态 */
    type EnableStatus = '1' | '2'
  }

  /** 认证类型 */
  namespace Auth {
    /** 登录参数（password 模式需 username/password；social 模式附加参数放 params） */
    interface LoginParams {
      username?: string
      password?: string
      grantType: string
      params?: Record<string, string>
      scope: string
    }

    /** 社交登录平台（GET /oauth/social/providers） */
    interface SocialProvider {
      /** 平台标识，用于 /oauth/social/render/{source} */
      source: string
      /** Iconify 图标名（如 ri:github-fill）；非 Iconify 时前端回落默认图标 */
      icon: string
    }

    /** 登录响应 */
    interface LoginResponse {
      access_token: string
      token_type: string
      refresh_token: string
    }

    /** 授权确认项（对应后端 OAuth2AuthorizeParam.Approval） */
    interface OAuth2Approval {
      scope: string
      clientId: string
      approved: boolean
    }

    /** 当前授权请求参数（对应后端 OAuth2AuthorizeParam） */
    interface OAuth2AuthorizeParam {
      responseType?: string
      clientId?: string
      redirectUri?: string
      scope?: string
      state?: string
      tenantId?: string
      approved?: boolean
      approvals?: OAuth2Approval[]
    }

    /** 用户信息 */
    interface UserInfo {
      id: string
      username: string
      nickname: string
      tenantId: string
      email?: string
      phone?: string
      sex?: string
      avatar: string
      remark?: string
      adminRole: AdminRole[]
      adminDept: AdminDept[]
      buttons?: string[]
    }
    /**
     * 角色信息
     */
    interface AdminRole {
      roleId: string
      roleName: string
      roleAlias: string
    }
    /**
     * 角色信息
     */
    interface AdminDept {
      deptId: string
      deptName: string
    }
  }
}
