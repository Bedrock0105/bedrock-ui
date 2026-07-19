# Bedrock UI

Bedrock 平台管理端前端项目。

## 技术基础

本项目基于开源后台管理模板 [Art Design Pro](https://github.com/Daymychen/art-design-pro) 进行二次开发，沿用其技术栈与工程化规范：

- Vue 3 + TypeScript + Vite
- Element Plus
- Tailwind CSS

### 相关链接

| 说明 | 地址 |
| --- | --- |
| 后端 bedrock-cloud | https://github.com/Bedrock0105/bedrock-cloud.git |
| Art Design Pro GitHub 仓库 | https://github.com/Daymychen/art-design-pro |
| Art Design Pro 官方文档 | https://www.artd.pro/docs/zh/guide/quick-start.html |

如需了解原模板的组件、Hooks、路由菜单等能力，可参考上述官方文档。

## 环境要求

- Node.js >= 20.19.0
- pnpm >= 8.8.0

## 快速开始

```bash
# 安装依赖
pnpm install

# 若安装失败可尝试
pnpm install --ignore-scripts

# 启动开发服务
pnpm dev

# 生产构建
pnpm build
```

## 项目说明

在 Art Design Pro 基础上，本项目已接入 Bedrock 后端接口，并扩展了系统管理、集成配置（OSS / SMS / Email）等业务模块。业务页面位于 `src/views/`，接口定义位于 `src/api/`。
