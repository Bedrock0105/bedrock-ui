# Bedrock UI

Bedrock 平台管理端前端项目。

## 在线演示

| 项目 | 说明 |
| --- | --- |
| 演示地址 | http://24.233.0.202/ |
| 账号 / 密码 | `superadmin` / `superadmin` |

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

在 Art Design Pro 基础上，本项目已接入 Bedrock 后端接口，并扩展了系统管理、集成配置（OSS / SMS / Email）、以及完整的 AI 管理与创作能力。业务页面位于 `src/views/`，接口定义位于 `src/api/`。

## 功能截图

截图按功能模块排序，更多细节可登录 [在线演示](http://24.233.0.202/) 体验。

### AI 管理

#### API Key 管理

![API Key 管理](docs/screenshots/01-api-key.png)

#### 模型管理

![模型管理](docs/screenshots/02-model.png)

#### AI 角色管理

![AI 角色管理](docs/screenshots/03-ai-role.png)

#### AI 聊天（流式对话 / 工具调用 / 附件）

![AI 聊天](docs/screenshots/04-ai-chat.png)

#### Token 用量

![Token 用量](docs/screenshots/05-token-usage.png)

![Token 用量详情](docs/screenshots/06-token-usage-detail.png)

#### 向量数据库

![向量数据库](docs/screenshots/07-vector-db.png)

#### 知识库管理（文档分片 / RAG）

![知识库管理](docs/screenshots/08-knowledge.png)

### AI 创作

#### AI 绘画

![AI 绘画](docs/screenshots/09-painting.png)

#### 思维导图

![思维导图](docs/screenshots/10-mindmap.png)

#### AI 文章

![AI 文章](docs/screenshots/11-article.png)

### MCP 与会话

#### MCP 管理

![MCP 管理](docs/screenshots/12-mcp.png)

#### 聊天记录

![聊天记录](docs/screenshots/13-chat-records.png)

### 集成配置

#### OSS 配置

![OSS 配置](docs/screenshots/14-oss.png)

### 系统管理

#### 在线用户

![在线用户](docs/screenshots/15-online-users.png)

#### 字典管理

![字典管理](docs/screenshots/16-dict.png)

#### 菜单管理

![菜单管理](docs/screenshots/17-menu.png)

#### 操作日志

![操作日志](docs/screenshots/18-operation-logs.png)
