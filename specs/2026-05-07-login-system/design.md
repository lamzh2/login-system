# Design: 简单登录系统

## 概述 (Overview)

采用 Next.js 14 App Router 全栈架构，前端页面与服务端 API 共存于同一项目。认证采用 JWT + httpOnly cookie 方案，数据库使用 Prisma ORM 连接 PostgreSQL。

## 架构 (Architecture)

```
┌─────────────────────────────────────────┐
│              Vercel Edge                 │
│  ┌───────────────────────────────────┐  │
│  │        Next.js App Router         │  │
│  │                                   │  │
│  │  Pages:        API Routes:        │  │
│  │  /login        /api/auth/register │  │
│  │  /register     /api/auth/login    │  │
│  │  /dashboard    /api/auth/logout   │  │
│  │  /profile      /api/user/me       │  │
│  │                                   │  │
│  │  Middleware:   auth.middleware.ts │  │
│  │  (route guard)                    │  │
│  └───────────┬───────────────────────┘  │
└──────────────┼──────────────────────────┘
               │
       ┌───────▼────────┐
       │  Neon PostgreSQL│
       └────────────────┘
```

## 路由设计

| 路径 | 类型 | 认证 | 描述 |
|------|------|------|------|
| `/` | Page | 否 | 首页（重定向到 /login 或 /dashboard） |
| `/login` | Page | 否（已登录跳转） | 登录表单 |
| `/register` | Page | 否（已登录跳转） | 注册表单 |
| `/dashboard` | Page | 是 | 仪表盘欢迎页 |
| `/profile` | Page | 是 | 个人资料 |
| `/api/auth/register` | API POST | 否 | 注册 |
| `/api/auth/login` | API POST | 否 | 登录 |
| `/api/auth/logout` | API POST | 否 | 退出 |
| `/api/user/me` | API GET | 是 | 获取当前用户 |

## 数据模型 (Prisma Schema)

```prisma
model User {
  id           String   @id @default(uuid())
  username     String   @unique
  email        String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
}
```

## API 契约

### POST /api/auth/register
- **Request**: `{ username: string, email: string, password: string }`
- **Response 201**: `{ user: { id, username, email } }` + Set-Cookie (token)
- **Response 409**: `{ error: "邮箱或用户名已被注册" }`
- **Response 400**: `{ error: "请填写所有必填字段" }`
- **验证**: username 3-20 字符, email 有效格式, password ≥ 6 字符

### POST /api/auth/login
- **Request**: `{ email: string, password: string }`
- **Response 200**: `{ user: { id, username, email } }` + Set-Cookie (token)
- **Response 401**: `{ error: "邮箱或密码错误" }`

### POST /api/auth/logout
- **Response 200**: `{ success: true }` + Clear-Cookie

### GET /api/user/me
- **Response 200**: `{ user: { id, username, email, createdAt } }`
- **Response 401**: `{ error: "未登录" }`

## 认证流程

```
1. 用户提交登录/注册表单
2. API 验证凭据 / 创建用户
3. 生成 JWT (jose, HS256, 7天过期)
4. 设置 httpOnly cookie (token)
5. 中间件读取 cookie 验证 JWT
6. 受保护路由：无有效 token → redirect /login
```

## 目录结构

```
login-system/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── page.tsx              # 首页重定向
│   │   ├── login/
│   │   │   └── page.tsx          # 登录页
│   │   ├── register/
│   │   │   └── page.tsx          # 注册页
│   │   ├── dashboard/
│   │   │   └── page.tsx          # 仪表盘
│   │   ├── profile/
│   │   │   └── page.tsx          # 个人资料
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── register/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── login/
│   │   │   │   │   └── route.ts
│   │   │   │   └── logout/
│   │   │   │       └── route.ts
│   │   │   └── user/
│   │   │       └── me/
│   │   │           └── route.ts
│   │   └── layout.tsx
│   ├── middleware.ts             # 认证中间件
│   └── lib/
│       ├── auth.ts               # JWT 工具函数
│       └── prisma.ts             # Prisma 客户端
├── .env.example
├── .gitignore
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

## 边界 (Boundary)

### Will Change（可变更）
- UI 样式和布局
- 表单验证错误信息措辞
- cookie 过期时间

### Will Not Change（不可变更）
- JWT 认证方案（不做 session）
- Prisma + PostgreSQL 数据层
- API 路由路径和契约
- httpOnly cookie 安全策略

## 验证策略

| 层级 | 方法 | 目标 |
|------|------|------|
| 类型检查 | `npx tsc --noEmit` | 零类型错误 |
| 构建 | `npm run build` | 构建成功 |
| 运行时 | 公网 HTTP 探测 | 所有页面可访问 |
| 功能 | curl/浏览器验证 AC | 验收标准满足 |

## 风险与回滚

| 风险 | 影响 | 缓解 |
|------|------|------|
| Neon 数据库不可用 | 注册/登录失败 | 使用 Neon free tier，稳定可靠 |
| Vercel 部署失败 | 无法访问 | 检查构建日志，本地验证通过再部署 |
| JWT secret 泄露 | 可伪造 token | .env 不入库，使用强随机 secret |
| 表单 XSS | 安全问题 | Next.js 默认转义；额外输入过滤 |
