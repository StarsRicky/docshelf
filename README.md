<div align="center">

# 📚 书简小窝

### `DOCSHELF · A COZY HOME FOR YOUR NOTES`

一个可爱、安静、专属于你的 Markdown 笔记小窝。  
写下灵感，整理知识，把散落的文字慢慢收藏起来。

<br />

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Fastify](https://img.shields.io/badge/Fastify-5-000000?style=flat-square&logo=fastify&logoColor=white)](https://fastify.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

<br />

```text
┌──────────────────────────────────────────────────┐
│  DOCSHELF.EXE                             ● ● ●  │
├──────────────────────────────────────────────────┤
│                                                  │
│            .--.          WELCOME HOME!           │
│           / 📖 \         今天也要记录些什么吗？  │
│          |      |                                │
│           \____/         STATUS: WRITING...      │
│                                                  │
│     [ NEW NOTE ]  [ MY LIBRARY ]  [ SEARCH ]     │
│                                                  │
└──────────────────────────────────────────────────┘
```

</div>

---

## ✦ 关于书简小窝

**书简小窝**是一个用于集中管理个人 Markdown 笔记的全栈应用。

你可以在这里边写边预览，将文档按分类归档、使用多个标签标记主题，并通过标题和摘要快速检索内容。每个账号都拥有完全独立的文档库，其他用户无法查看你的笔记。

```text
WRITE  →  PREVIEW  →  ORGANIZE  →  SEARCH  →  KEEP
 写作       预览        整理        检索       收藏
```

> `MAIN QUEST`：为每一段文字找到一个安静、可靠又舒适的家。

## ✦ 核心能力

### 📝 文档与 Markdown

- 新建、编辑、查看和确认删除文档
- 草稿可以发布，已发布文档也可以转回草稿
- 发布仅代表个人文档库中的状态，其他人无法通过链接访问
- 支持 Markdown 编辑、预览和实时分屏
- 提供常用格式快捷按钮
- 支持 GFM 表格与任务列表
- 手动保存文档，避免自动保存覆盖重要内容
- 编辑后离开页面时提示是否放弃修改

### 🗂️ 分类与标签

- 每篇文档可以选择一个分类
- 每篇文档最多可以添加 30 个标签
- 支持创建、改名和删除分类与标签
- 编辑器中的管理入口会在新标签页中打开
- 删除分类后，关联文档仍然保留，分类会被置空

### 🔍 搜索与筛选

- 对搜索输入进行 320 毫秒防抖
- 根据标题和摘要检索文档
- 支持状态、分类和标签组合筛选
- 支持按更新时间升序或降序排列
- 列表条件会保存在 URL 中，刷新和分享页面时不丢失

### 🔐 账号与会话

- 注册成功后直接建立登录会话
- 支持使用用户名或邮箱登录
- 刷新页面后自动恢复会话
- 支持安全退出并清理本地查询缓存
- 每个账号拥有独立的数据空间
- 会话过期后需要重新登录
- 长文建议分段、分次保存

### 🎨 界面体验

- 适配桌面端和移动端
- 英文标识使用 **Bangers**
- 代码与时间使用 **JetBrains Mono**
- 中文使用系统字体
- 字体与原创像素插画均在本地打包
- 编辑器与 Markdown 渲染器按需加载

> [!NOTE]
> Markdown 渲染默认不会执行原始 HTML。图片只加载 HTTPS 地址，但浏览器仍会向图片所在站点发送网络请求。

## ✦ 技术装备

| 区域         | 技术选型                                         |
| :----------- | :----------------------------------------------- |
| 🖥️ 前端       | React 19、TypeScript、Vite、Tailwind CSS 4       |
| 🧭 路由与数据 | React Router、TanStack Query                     |
| 📝 表单与内容 | React Hook Form、Zod、react-markdown、remark-gfm |
| ✨ UI 图标    | Lucide React                                     |
| ⚙️ 后端       | Node.js 24、Fastify 5、TypeScript                |
| 🗄️ 数据存储   | better-sqlite3、SQLite                           |
| 🔐 认证与日志 | JWT、bcryptjs、Pino                              |
| 🧪 质量验证   | ESLint、Vitest、Fastify inject                   |
| 🚀 部署       | Docker Compose、Caddy 2                          |

## ✦ 系统地图

```text
                         HTTPS
┌────────────┐         ┌─────────┐
│  Browser   │ ──────▶ │  Caddy  │
└────────────┘         └────┬────┘
                            │
              ┌─────────────┴─────────────┐
              │                           │
           /api/*                    其他路径
              │                           │
              ▼                           ▼
       ┌─────────────┐           ┌────────────────┐
       │  Fastify 5  │           │ Vite 静态产物  │
       └──────┬──────┘           │ 及 SPA 回退    │
              │                  └────────────────┘
              ▼
       ┌─────────────┐
       │   SQLite    │
       │ /app/data   │
       └─────────────┘
```

### 前端区域

`frontend/src` 包含：

- 登录与注册
- 文档库
- Markdown 编辑器
- 文档详情
- 分类与标签管理页面

`api.ts` 统一封装 HTTP 请求、会话处理和缓存逻辑。编辑器与 Markdown 渲染器采用按需加载，减少初始资源体积。

### 后端区域

```text
backend/src/
├── app.ts       # 组装中间件、路由和错误响应
├── server.ts    # 监听端口与关闭服务
├── db.ts        # 数据库迁移和连接设置
└── modules/     # 认证、文档、分类与标签业务
```

### 服务入口

`deploy/Caddyfile` 负责：

- HTTPS 统一入口
- 静态资源服务
- SPA 路由回退
- 安全响应头
- TLS 证书
- API 反向代理

只有 Caddy 映射宿主机的 `80` 和 `443` 端口。API 容器仅加入内部网络，生产模式信任直接相连的一层代理。

## ✦ 认证与安全

```text
REGISTER / LOGIN
       │
       ▼
┌────────────────────┐
│ IP Rate Limit      │  每个路由每分钟 10 次
├────────────────────┤
│ Zod Validation     │  参数与成功响应校验
├────────────────────┤
│ bcryptjs           │  密码哈希，成本参数 12
├────────────────────┤
│ JWT                │  默认有效期 2 小时
├────────────────────┤
│ HttpOnly Cookie    │  Path=/api
│ SameSite=Lax       │  生产环境强制 Secure
└────────────────────┘
```

安全策略包括：

- 密码使用 `bcryptjs` 哈希保存，正常运行时成本参数为 `12`
- 注册与登录接口分别按 IP 限制为每分钟 `10` 次
- 账号不存在和密码错误返回相同消息，避免泄漏账号状态
- 请求体大小上限为 `1 MiB`
- 使用 Zod 约束请求参数与成功响应
- 用户身份从已验证会话中读取，不接受请求体中的身份声明
- 后端检查 `Origin` 并限制 CORS
- 使用 Helmet 配置安全响应头
- Pino 只记录必要的运行信息与异常信息

系统使用单个 JWT，默认有效期为 `2` 小时。令牌存储在以下 Cookie 中：

```text
HttpOnly: true
SameSite: Lax
Path: /api
Secure: production only
```

浏览器不会将令牌写入 `localStorage`。

单令牌设计简化了部署与维护，但会话到期后需要重新登录。退出时会清除浏览器 Cookie 和查询缓存；已经签发的令牌在到期前仍然可以通过签名校验。更换 JWT 签名密钥可以使所有已有会话失效。

## ✦ 数据库图鉴

| 数据表          | 主要字段与约束                                               |
| :-------------- | :----------------------------------------------------------- |
| `users`         | `id`、`username`、`email`、`password_hash`；用户名和邮箱分别唯一 |
| `documents`     | `id`、`user_id`、`title`、`slug`、`summary`、`content`、`status`、`category_id`、`published_at`；同一用户下 slug 唯一 |
| `categories`    | `id`、`user_id`、`name`；用户内名称唯一，删除后关联文档的分类置空 |
| `tags`          | `id`、`user_id`、`name`；用户内名称唯一                      |
| `document_tags` | `document_id`、`tag_id`、`user_id`；文档和标签组成联合主键   |

`document_tags` 两侧使用复合外键，确保文档、标签与用户的所有者一致。

### 数据规则

- 所有主要数据表均包含 UTC 时间字段 `created_at` 和 `updated_at`
- 文档状态只允许 `draft` 和 `published`
- 文档转回草稿时清空 `published_at`
- 文档与标签关系在同一事务内写入
- 为用户、更新时间、状态、分类和标签反向查询建立索引
- 搜索对标题和摘要执行字面量子串匹配，适合个人数据规模

### SQLite 配置

启动时自动启用：

```text
FOREIGN KEYS   ON
JOURNAL MODE   WAL
BUSY TIMEOUT   5000 ms
```

迁移根据 `PRAGMA user_version` 在事务中顺序执行。升级数据库时，需要在 migrations 末尾追加新迁移并保留旧版本。

当前部署模型使用：

- 单个后端实例
- 单个 SQLite 数据库
- 本地持久化磁盘

## ✦ API 指令手册

所有 API 路径均以 `/api` 开头。

### 响应格式

成功响应：

```json
{
  "data": {},
  "message": "success"
}
```

失败响应：

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "请求参数不合法，请检查填写内容"
  }
}
```

创建资源返回 HTTP `201`，其他成功请求返回 HTTP `200`。

常用错误状态码：

```text
400  Bad Request
401  Unauthorized
403  Forbidden
404  Not Found
409  Conflict
413  Content Too Large
429  Too Many Requests
```

### API 路由

| 方法                   | 路径                           | 用途                         |
| :--------------------- | :----------------------------- | :--------------------------- |
| `GET`                  | `/health`                      | 检查服务和数据库连接         |
| `POST`                 | `/auth/register`               | 创建账号并建立会话           |
| `POST`                 | `/auth/login`                  | 使用用户名或邮箱登录         |
| `POST`                 | `/auth/logout`                 | 清除会话 Cookie              |
| `GET`                  | `/auth/me`                     | 返回当前用户信息             |
| `GET`、`POST`          | `/documents`                   | 获取文档列表、创建文档       |
| `GET`、`PUT`、`DELETE` | `/documents/:id`               | 获取详情、全量替换、删除文档 |
| `PATCH`                | `/documents/:id/status`        | 更新文档状态                 |
| `GET`、`POST`          | `/categories`、`/tags`         | 获取列表、创建分类或标签     |
| `PUT`、`DELETE`        | `/categories/:id`、`/tags/:id` | 改名或删除分类与标签         |

### 账号规则

注册时需要提交：

```json
{
  "username": "reader_01",
  "email": "reader@example.com",
  "password": "your-password"
}
```

字段限制：

- 用户名长度为 2–24 个字符
- 用户名可以包含汉字、字母、数字、短横线和下划线
- 密码至少 8 位
- 密码最多 72 个 UTF-8 字节
- 分类与标签名称最长 32 个字符

登录时提交：

```json
{
  "account": "reader_01",
  "password": "your-password"
}
```

`account` 可以是用户名或邮箱。

### 文档数据

创建和全量更新文档使用：

```json
{
  "title": "阅读笔记",
  "summary": "记录本周阅读内容",
  "content": "## 第一章",
  "status": "draft",
  "category_id": null,
  "tag_ids": []
}
```

字段限制：

| 字段          | 规则                     |
| :------------ | :----------------------- |
| `title`       | 必填，最长 120 个字符    |
| `summary`     | 最长 300 个字符          |
| `content`     | 最多 200000 个字符       |
| `status`      | `draft` 或 `published`   |
| `category_id` | 分类 ID 或 `null`        |
| `tag_ids`     | 标签 ID 数组，最多 30 个 |

全量更新时，未提供的可选字段会恢复默认值。

### 查询文档列表

```http
GET /api/documents?page=1&pageSize=9&q=阅读&status=draft&category_id=1&tag_id=2&sort=desc
```

| 参数          | 说明                      |
| :------------ | :------------------------ |
| `page`        | 当前页码                  |
| `pageSize`    | 每页数量，默认 9，最大 50 |
| `q`           | 标题与摘要搜索词          |
| `status`      | `draft` 或 `published`    |
| `category_id` | 分类 ID                   |
| `tag_id`      | 标签 ID                   |
| `sort`        | `asc` 或 `desc`           |

列表响应中的 `data` 包含：

```text
items
page
pageSize
total
totalPages
```

列表结果省略正文，文档详情包含完整正文。两者都会返回 `tags` 数组和 `category_name`。

## ✦ 本地开发

### 准备开发环境

需要安装：

- [Node.js 24 LTS](https://nodejs.org/)
- npm

前端与后端分别维护独立的依赖和锁文件。首次运行时，需要打开两个终端。

### TERMINAL 01 · 启动后端

```sh
cd backend
npm ci
npm run dev
```

### TERMINAL 02 · 启动前端

```sh
cd frontend
npm ci
npm run dev
```

打开浏览器访问：

```text
http://localhost:5173
```

Vite 会将 `/api` 请求代理到：

```text
http://127.0.0.1:3000
```

请保持浏览器地址与 `CORS_ORIGIN` 一致。

本地数据库默认位于：

```text
backend/data/docshelf.db
```

数据库会在首次启动时自动创建。开发模式会生成进程级随机 JWT 密钥，因此后端服务重启后需要重新登录。

> [!TIP]
> 如果 Windows PowerShell 阻止运行 `npm.ps1`，可以将命令中的 `npm` 替换为 `npm.cmd`。

例如：

```powershell
npm.cmd ci
npm.cmd run dev
```

### 再次启动

依赖已经安装且锁文件没有变化时，只需要在两个目录分别运行：

```sh
npm run dev
```

以下情况需要重新运行 `npm ci`：

- 首次安装项目
- 依赖目录损坏
- 锁文件发生变化
- 找不到 `tsx` 或 `vite`

`npm ci` 会清空并重建 `node_modules`。执行前请先在两个开发终端按 `Ctrl+C` 停止服务，避免 Windows 锁定 `esbuild.exe`。

如果提示 `5173` 端口已被占用，请先确认是否已经有本项目的前端服务正在运行。

### 手动运行构建后的后端

在 `backend` 目录执行：

```sh
npm run build
npm start
```

后端直接读取进程环境变量；仓库根目录的 `.env` 主要供 Docker Compose 使用。

### better-sqlite3 说明

后端使用 `better-sqlite3 13`，npm 包已包含以下平台的预编译二进制文件：

```text
Windows  · x64 / arm64
Linux    · x64 / arm64
macOS    · x64 / arm64
```

为避免 npm 11.6 在干净安装时额外调用 `node-gyp`，`backend/.npmrc` 只在后端项目中禁用安装生命周期脚本。

以下命令仍可正常运行：

```sh
npm run dev
npm test
npm run build
```

> [!IMPORTANT]
> 如果以后引入依赖安装脚本的新包，请重新检查 `backend/.npmrc` 中的设置。

## ✦ 测试与验收

### 自动检查

在仓库根目录依次运行：

```sh
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix backend run lint
npm --prefix backend run test
npm --prefix backend run build
docker compose --env-file .env.example config --quiet
```

### 后端测试

测试文件位于：

```text
backend/src/app.test.ts
```

测试使用 Fastify inject 和独立的内存数据库。持久化相关用例会单独创建临时目录并重新打开数据库。

测试覆盖：

- 注册账号
- 重复用户名或邮箱
- 用户登录
- 登录与注册限流
- 未认证访问
- 用户数据隔离
- 文档完整生命周期
- 搜索与分页
- 分类删除
- 标签关联
- 请求体大小限制
- 环境配置
- 健康检查

### 浏览器验收任务

```text
QUEST 01  创建一个分类
QUEST 02  创建两个标签
QUEST 03  保存一篇包含标题和列表的 Markdown 草稿
QUEST 04  切换编辑器分屏模式
QUEST 05  发布文档并刷新详情页
QUEST 06  返回列表，按状态与标签筛选
QUEST 07  编辑文档并移除一个标签
QUEST 08  删除分类，确认文档仍然存在
QUEST 09  更换账号，确认无法看到前一个账号的数据
```

## ✦ Docker 部署

### 部署条件

在 Ubuntu 服务器上准备：

- Docker Engine
- Docker Compose v2
- 已指向服务器的真实域名
- 可访问的 TCP `80` 和 `443` 端口
- 允许 Caddy 出站申请 TLS 证书

所有命令均从项目根目录执行。

### 01 · 创建生产环境配置

```sh
cp .env.example .env
chmod 600 .env
openssl rand -hex 32
```

将生成的随机值填入 `.env` 的 `JWT_SECRET`。

同时将 `CORS_ORIGIN` 修改为真实 HTTPS 地址：

```dotenv
CORS_ORIGIN=https://docs.example.com
```

地址末尾不要添加 `/`。

> [!IMPORTANT]
> 项目会拒绝使用占位符作为 JWT 密钥。请勿将 `.env` 提交到版本控制。

### 02 · 校验并构建

```sh
docker compose config --quiet
docker compose build backend
docker compose build caddy
```

分别构建后端和 Caddy 镜像，可以降低双核服务器上的瞬时构建资源峰值。

### 03 · 启动服务

```sh
docker compose up -d --wait
docker compose ps
```

### 04 · 检查健康状态

```sh
curl -fsS https://docs.example.com/api/health
```

将示例域名替换为实际域名。

预期响应：

```json
{
  "data": {
    "ok": true
  },
  "message": "success"
}
```

### 容器资源

| 服务    | 内存上限 | 重启策略         |
| :------ | :------- | :--------------- |
| Backend | 256 MiB  | `unless-stopped` |
| Caddy   | 128 MiB  | `unless-stopped` |

两个服务均配置健康检查。Caddy 通过容器回环地址的 `8080` 端口验证内部代理链路。

### 持久化数据

| 数据卷         | 用途                                   |
| :------------- | :------------------------------------- |
| `docs_data`    | 挂载到 `/app/data`，保存 SQLite 数据库 |
| `caddy_data`   | 保存 TLS 证书等运行数据                |
| `caddy_config` | 保存 Caddy 配置数据                    |

### 查看日志

```sh
docker compose logs --tail 80 backend caddy
```

### 更新应用

更新前请先备份数据库，然后运行：

```sh
docker compose up -d --build --wait
```

> [!CAUTION]
> 不要使用 `docker compose down -v` 进行常规更新。`-v` 会删除包括数据库在内的数据卷。

## ✦ 数据库备份

可以通过 SQLite 在线备份功能创建一致性备份：

```sh
docker compose exec -T backend node -e "const DB=require('better-sqlite3');const db=new DB(process.env.DATABASE_PATH);db.backup('/tmp/docshelf-backup.db').finally(()=>db.close())"
```

将备份复制到宿主机：

```sh
docker compose cp backend:/tmp/docshelf-backup.db ./docshelf-backup.db
```

复制完成后，请将备份文件移动到安全位置。

> [!WARNING]
> 数据库与备份文件可能包含账号、密码哈希和私人笔记，禁止将它们提交到版本控制或公开存储。

## ✦ 环境变量

| 变量             | 开发默认值              | 生产配置                                          |
| :--------------- | :---------------------- | :------------------------------------------------ |
| `NODE_ENV`       | `development`           | Compose 固定为 `production`                       |
| `PORT`           | `3000`                  | API 内部端口，与 Caddy 共用                       |
| `JWT_SECRET`     | 每次启动随机生成        | 必填，建议使用 32 字节随机值编码成 64 位十六进制  |
| `JWT_EXPIRES_IN` | `2h`                    | 正整数配合 `s`、`m`、`h`、`d` 单位                |
| `DATABASE_PATH`  | `data/docshelf.db`      | `/app/data/docshelf.db`，修改时必须位于挂载目录中 |
| `CORS_ORIGIN`    | `http://localhost:5173` | 单个 HTTPS 源，同时作为 Caddy 站点地址            |
| `COOKIE_SECURE`  | `false`                 | Compose 固定为 `true`                             |

生产环境中：

- 禁止提交 `.env`
- 禁止提交 SQLite 数据库
- 禁止提交数据库备份
- 容器只接收运行所需的环境变量
- 前端构建产物中不包含 JWT 签名密钥

## ✦ 冒险地图

```text
书简小窝
├── frontend/
│   └── src/
│       ├── 登录与注册
│       ├── 文档列表
│       ├── Markdown 编辑器
│       ├── 文档详情
│       ├── 分类管理
│       ├── 标签管理
│       └── api.ts                # 请求、会话与缓存
│
├── backend/
│   ├── src/
│   │   ├── app.ts                # 应用组装与错误处理
│   │   ├── server.ts             # 服务启动与关闭
│   │   ├── db.ts                 # 数据库与迁移
│   │   ├── app.test.ts           # 后端测试
│   │   └── modules/              # 认证、文档、分类和标签
│   └── data/
│       └── docshelf.db           # 本地开发数据库
│
├── deploy/
│   └── Caddyfile                 # HTTPS、静态资源与反向代理
│
├── compose.yaml                  # 容器编排
├── .env.example                  # 环境变量示例
└── README.md                     # 当前冒险手册
```

## ✦ 发布检查清单

### 🖥️ 界面与交互

- [ ] 检查桌面端布局
- [ ] 检查移动端布局
- [ ] 测试 Markdown 编辑与预览
- [ ] 测试实时分屏模式
- [ ] 检查长文编辑体验
- [ ] 检查离开页面时的未保存提示
- [ ] 确认本地字体和像素插画正常加载

### 🔐 账号与隔离

- [ ] 测试注册后自动登录
- [ ] 测试用户名登录
- [ ] 测试邮箱登录
- [ ] 测试刷新后恢复会话
- [ ] 测试会话过期行为
- [ ] 测试安全退出
- [ ] 确认不同账号无法访问彼此的数据

### 📝 文档流程

- [ ] 创建草稿
- [ ] 编辑并保存文档
- [ ] 发布文档
- [ ] 将文档转回草稿
- [ ] 删除文档并检查确认提示
- [ ] 检查分类删除后的文档状态
- [ ] 检查标签增删与数量限制

### 🔍 搜索与路由

- [ ] 搜索标题
- [ ] 搜索摘要
- [ ] 组合状态、分类与标签筛选
- [ ] 检查升序和降序排列
- [ ] 刷新页面后确认列表条件仍然保留
- [ ] 检查无效页面与 API 错误响应

### 🚀 生产部署

- [ ] 使用真实随机值设置 `JWT_SECRET`
- [ ] 将 `CORS_ORIGIN` 设置为 HTTPS 域名
- [ ] 确认域名末尾没有斜线
- [ ] 校验 Docker Compose 配置
- [ ] 检查 Backend 与 Caddy 健康状态
- [ ] 检查 HTTPS 证书
- [ ] 检查 `/api/health`
- [ ] 创建并转移数据库备份
- [ ] 确认 `.env`、数据库和备份未被 Git 跟踪

## ✦ 常用指令

| 指令                                          | 效果               |
| :-------------------------------------------- | :----------------- |
| `npm --prefix frontend run dev`               | 启动前端开发服务   |
| `npm --prefix backend run dev`                | 启动后端开发服务   |
| `npm --prefix frontend run lint`              | 检查前端代码       |
| `npm --prefix frontend run build`             | 构建前端           |
| `npm --prefix backend run lint`               | 检查后端代码       |
| `npm --prefix backend run test`               | 运行后端测试       |
| `npm --prefix backend run build`              | 构建后端           |
| `docker compose config --quiet`               | 校验 Compose 配置  |
| `docker compose up -d --build --wait`         | 构建并更新生产服务 |
| `docker compose ps`                           | 查看服务状态       |
| `docker compose logs --tail 80 backend caddy` | 查看最近日志       |

## ✦ 小窝状态

```text
╔════════════════════════════════════════╗
║  APP STATUS        READY               ║
║  DATABASE          SQLITE · WAL        ║
║  SESSION           HTTPONLY · SECURE   ║
║  NOTES             PRIVATE BY DEFAULT  ║
║  WRITING MOOD      ████████░░ 80%      ║
║  COZY LEVEL        ██████████ 100%      ║
╚════════════════════════════════════════╝
```

---

<div align="center">

### 🌙 愿每一段认真写下的文字，都能被好好收藏。

`WRITE SLOWLY · KEEP THINKING · STAY CURIOUS`

如果你喜欢这个项目，欢迎点亮一颗 ⭐

</div>
