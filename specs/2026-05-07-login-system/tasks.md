# Tasks: 简单登录系统

## 任务总览

| ID | 标题 | 负责人 | 优先级 | 预估 |
|----|------|--------|--------|------|
| T01 | 项目脚手架 & Prisma Schema | fullstack | P0 | 15min |
| T02 | 认证 API（注册/登录/退出/获取用户） | fullstack | P0 | 30min |
| T03 | 认证中间件 & JWT 工具 | fullstack | P0 | 20min |
| T04 | 登录 & 注册页面 | frontend | P0 | 25min |
| T05 | 仪表盘 & 个人资料页 & 导航 | frontend | P0 | 20min |
| T06 | 表单验证 & 错误处理 | frontend | P1 | 15min |
| T07 | 首页重定向 & 受保护路由守卫 | fullstack | P0 | 10min |
| T08 | 数据库连接 & 生产部署 | delivery | P0 | 15min |

---

## T01: 项目脚手架 & Prisma Schema

### Summary
初始化 Next.js 项目，安装依赖，创建 Prisma Schema

### Frame
- `npx create-next-app` 初始化项目
- 安装 prisma, @prisma/client, jose, bcryptjs
- 安装 @types/bcryptjs
- 创建 prisma/schema.prisma (User model)
- 配置 Tailwind CSS
- 创建 lib/prisma.ts 单例

### Scope Boundary
**In**: 项目初始化、Prisma schema、依赖安装、Tailwind 配置、Prisma 客户端
**Out**: 任何页面/API 代码

### Troubleshooting Protocol
- 若 create-next-app 失败：手动创建 package.json + 安装依赖
- 若 Prisma generate 失败：检查 schema 语法
- 若 Tailwind 未生效：检查 PostCSS 配置

### Build Protocol
1. 使用 create-next-app 或手动初始化
2. 写入 prisma/schema.prisma
3. `npm install` 依赖包
4. 创建 lib/prisma.ts
5. `npx prisma generate`

### Build Verification Gate
- `npx tsc --noEmit` 通过（初期可能无 TS 源文件，可跳过）
- `npx prisma generate` 成功
- `npm run build` 通过（空项目构建）

### Adversarial Review
- `.gitignore` 包含 `.env`, `node_modules`, `.next`
- package.json scripts 包含 dev/build/start
- Prisma schema 有正确的 unique 约束

### Deployment E2E Protocol
not_applicable（本任务仅做脚手架）

### Checkpoint / Commit / Done Rule
- `npx prisma generate` 成功
- `npm run build` 成功
- 提交到 Git

### Learning
Next.js 14 App Router + Prisma 是最常见的全栈组合，Prisma 客户端使用单例模式避免热重载时创建多个实例。

---

## T02: 认证 API（注册/登录/退出/获取用户）

### Summary
实现 4 个 API 路由：注册、登录、退出、获取当前用户

### Frame
- POST /api/auth/register — bcrypt 哈希密码，jose 签发 JWT，设置 cookie
- POST /api/auth/login — 验证邮箱密码，签发 JWT，设置 cookie
- POST /api/auth/logout — 清除 cookie
- GET /api/user/me — 读取 cookie 中的 JWT，返回用户信息

### Scope Boundary
**In**: 4 个 API 路由文件，JWT 签发/验证，cookie 操作，bcrypt 密码哈希
**Out**: 前端页面、中间件

### Troubleshooting Protocol
- 若 jose 签名失败：确认 secret key 从环境变量读取
- 若 Prisma 查询失败：确认 `npx prisma generate` 已执行
- 若 cookie 未设置：检查 Next.js Route Handler 中 cookies() API 用法
- 若 bcrypt 报错：确认使用 bcryptjs 而非 bcrypt（兼容性更好）

### Build Protocol
1. 创建 lib/auth.ts（JWT sign/verify 函数）
2. 创建 api/auth/register/route.ts
3. 创建 api/auth/login/route.ts
4. 创建 api/auth/logout/route.ts
5. 创建 api/user/me/route.ts

### Build Verification Gate
- `npx tsc --noEmit` 零错误
- 手动 curl 测试 4 个端点

### Adversarial Review
- 密码使用 bcrypt，不在日志中输出
- JWT secret 从环境变量读取，有默认 fallback（仅开发）
- 错误响应不泄露数据库错误详情
- email 唯一性在注册时检查

### Deployment E2E Protocol
not_applicable（本地验证即可）

### Checkpoint / Commit / Done Rule
- 4 个 API 端点 curl 验证通过
- TypeScript 编译零错误
- 提交到 Git

### Learning
Next.js Route Handler 使用 `cookies()` 操作 cookie，jose 库比 jsonwebtoken 更适合 Edge 环境。

---

## T03: 认证中间件 & JWT 工具

### Summary
创建 Next.js middleware 保护 `/dashboard` 和 `/profile` 路由

### Frame
- 创建 src/middleware.ts
- 创建 src/lib/auth.ts（getUserFromToken）
- 中间件读取 cookie 中的 token
- 验证 JWT，未登录重定向 /login
- 已登录访问 /login 或 /register 重定向 /dashboard

### Scope Boundary
**In**: middleware.ts, lib/auth.ts JWT 验证
**Out**: 页面实现

### Troubleshooting Protocol
- 若中间件无限重定向：检查 matcher config 排除 API 路由
- 若 JWT 验证失败：确认 sign 和 verify 使用相同的 secret
- 若 cookie 读取失败：确认 cookie 名称一致

### Build Protocol
1. 完善 lib/auth.ts（getUserFromToken 函数）
2. 创建 src/middleware.ts

### Build Verification Gate
- `npx tsc --noEmit` 零错误
- curl 访问 /dashboard（无 cookie）→ 返回重定向

### Adversarial Review
- 中间件 matcher 正确配置
- 登录页面可正常访问（无 cookie 时不被拦截）
- API 路由不被中间件拦截（matcher 排除 /api）

### Deployment E2E Protocol
not_applicable

### Checkpoint / Commit / Done Rule
- 中间件重定向验证通过
- 提交到 Git

### Learning
Next.js middleware 运行在 Edge Runtime，不能使用 Prisma（Node.js 原生模块），所以 JWT 验证放在中间件，数据库查询放在 API Routes。

---

## T04: 登录 & 注册页面

### Summary
创建登录和注册两个页面的 UI

### Frame
- /login 页面：邮箱 + 密码输入框 + 登录按钮 + 跳转注册链接
- /register 页面：用户名 + 邮箱 + 密码 + 确认密码输入框 + 注册按钮 + 跳转登录链接
- 使用 Tailwind CSS 做简洁美观的居中卡片样式
- 表单提交到对应的 API 端点
- 成功后跳转到 /dashboard

### Scope Boundary
**In**: login/page.tsx, register/page.tsx, 基础表单 UI
**Out**: 高级表单验证（T06）、仪表盘页面

### Troubleshooting Protocol
- 若 Tailwind 样式不生效：检查 tailwind.config.ts content 路径
- 若 fetch 失败：确认 API 路由已实现
- 若表单提交后无反应：检查事件处理器

### Build Protocol
1. 创建 src/app/login/page.tsx
2. 创建 src/app/register/page.tsx
3. 可选的共享表单组件

### Build Verification Gate
- `npx tsc --noEmit` 零错误
- `npm run build` 成功
- 浏览器验证页面渲染

### Adversarial Review
- 表单有 CSRF 基本防护（SameSite cookie）
- 密码输入框 type="password"
- 输入框有 placeholder 和 label

### Deployment E2E Protocol
not_applicable

### Checkpoint / Commit / Done Rule
- 两个页面构建通过
- 提交到 Git

### Learning
Tailwind CSS 的 form 样式需要额外的 @tailwindcss/forms 插件或手动编写 input 样式。

---

## T05: 仪表盘 & 个人资料页 & 导航

### Summary
创建仪表盘欢迎页和个人资料页，添加导航栏

### Frame
- /dashboard 页面：显示欢迎信息 + 用户名
- /profile 页面：显示用户信息 + 退出登录按钮
- 共享导航组件：显示用户名 + 退出按钮
- 退出登录调用 /api/auth/logout

### Scope Boundary
**In**: dashboard/page.tsx, profile/page.tsx, 导航组件
**Out**: 无

### Troubleshooting Protocol
- 若用户信息获取失败：检查 /api/user/me 端点
- 若退出后未跳转：确认 cookie 被清除且页面刷新

### Build Protocol
1. 创建导航组件
2. 创建 src/app/dashboard/page.tsx
3. 创建 src/app/profile/page.tsx

### Build Verification Gate
- `npx tsc --noEmit` 零错误
- `npm run build` 成功

### Adversarial Review
- 退出登录后 cookie 被清除
- 用户信息从 API 获取而非客户端硬编码
- 导航在所有已登录页面一致

### Deployment E2E Protocol
not_applicable

### Checkpoint / Commit / Done Rule
- 仪表盘和个人资料页构建通过
- 提交到 Git

### Learning
使用 fetch 调用 /api/user/me 获取用户信息并在页面渲染。退出时调用 logout API 后使用 router.push 或 window.location 跳转。

---

## T06: 表单验证 & 错误处理

### Summary
添加客户端和服务端表单验证，显示友好的错误提示

### Frame
- 注册：用户名 3-20 字符、邮箱格式、密码 ≥ 6 字符、密码确认匹配
- 登录：邮箱格式、密码非空
- 服务端返回具体错误信息
- 客户端显示红色错误提示
- 提交按钮 loading 状态

### Scope Boundary
**In**: 表单验证逻辑、错误提示 UI、loading 状态
**Out**: 无

### Troubleshooting Protocol
- 若验证不生效：检查 form onSubmit 处理逻辑
- 若错误信息不显示：检查 state 更新

### Build Protocol
1. 在登录/注册页面添加客户端验证
2. 添加错误状态管理
3. 服务端返回结构化错误信息

### Build Verification Gate
- 提交空表单 → 显示验证错误
- 提交无效邮箱 → 显示错误
- 密码过短 → 显示错误
- 密码不匹配 → 显示错误

### Adversarial Review
- XSS: 用户输入不直接渲染为 HTML（React 默认安全）
- 错误信息不泄露系统内部信息
- 表单提交期间按钮 disabled

### Deployment E2E Protocol
not_applicable

### Checkpoint / Commit / Done Rule
- 所有验证场景通过
- 提交到 Git

### Learning
Next.js 表单推荐使用 Server Actions，但为简单起见本项目使用客户端 fetch。表单验证分两层：客户端即时反馈 + 服务端最终校验。

---

## T07: 首页重定向 & 受保护路由守卫

### Summary
完善首页 `/` 的重定向逻辑（根据登录状态）和路由守卫

### Frame
- `/` 页面根据登录状态重定向
- 确保所有受保护路由有中间件守卫
- 确保登录页的已登录跳转

### Scope Boundary
**In**: page.tsx（首页重定向）, 中间件完善
**Out**: 无

### Troubleshooting Protocol
- 若客户端重定向闪烁：使用服务端重定向（redirect from next/navigation）

### Build Protocol
1. 创建/修改 src/app/page.tsx
2. 检查中间件配置完整性

### Build Verification Gate
- 未登录访问 / → 跳转 /login
- 已登录访问 / → 跳转 /dashboard
- `npm run build` 成功

### Adversarial Review
- 无死循环重定向
- 所有受保护路由都在 matcher 中

### Deployment E2E Protocol
not_applicable

### Checkpoint / Commit / Done Rule
- 所有重定向行为正确
- 提交到 Git

### Learning
Next.js 的 redirect() 函数可在服务端组件中使用，实现无闪烁重定向。

---

## T08: 数据库连接 & 生产部署

### Summary
创建 Neon 数据库，连接 Prisma，部署到 Vercel

### Frame
- 创建 Neon 项目/数据库
- 获取 DATABASE_URL
- 执行 prisma db push 创建表
- 创建 .env 文件（本地）和 Vercel 环境变量
- 推送到 GitHub
- 导入 Vercel 并部署

### Scope Boundary
**In**: Neon 数据库创建、Prisma 迁移、Vercel 部署、环境变量配置、公网验证
**Out**: 无

### Troubleshooting Protocol
- 若 Neon 连接失败：检查 DATABASE_URL 格式、IP 白名单
- 若 Vercel 构建失败：查看构建日志，确认环境变量已设置
- 若部署后 API 报错：检查 Vercel 环境变量和 Neon 连接字符串

### Build Protocol
1. 创建 Neon 数据库
2. 配置 DATABASE_URL
3. `npx prisma db push`
4. 推送到 GitHub
5. Vercel 导入项目
6. 配置 Vercel 环境变量（DATABASE_URL, JWT_SECRET）
7. 触发部署

### Build Verification Gate
- `npx prisma db push` 成功
- Vercel 构建成功
- 公网访问所有页面正常

### Adversarial Review
- .env 不在 Git 中
- Vercel 环境变量已设置
- 生产数据库不是开发数据库

### Deployment E2E Protocol
**Provider**: Vercel
**Public URL**: 部署后获取
**Checks**:
- GET / → 重定向到 /login
- POST /api/auth/register → 创建用户
- POST /api/auth/login → 返回 token cookie
- GET /dashboard → 200（带 cookie）
- GET /profile → 200（带 cookie）
- POST /api/auth/logout → 清除 cookie

### Checkpoint / Commit / Done Rule
- 所有 E2E 检查通过
- Secret Guard 通过
- 公开部署 URL 可访问
- 提交最终代码

### Learning
Vercel + Neon 是最简单的 Next.js 全栈部署组合。Neon 提供免费 PostgreSQL，Vercel 提供免费托管。Prisma db push 比 migrate 更适合原型项目。
