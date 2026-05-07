# Requirements: 简单登录系统

## 背景 (Background)
构建一个包含用户认证的 3-4 页 Web 应用，支持用户注册、登录、受保护页面访问。目标是小而完整——数据库驱动、可部署到生产环境。

## 目标 (Goal)
一个可直接部署的登录系统，包含：
- 用户注册页面
- 用户登录页面
- 登录后的仪表盘/主页
- 一个简单的个人资料页（可选第4页）

## 非目标 (Non-Goals)
- 不做 OAuth/第三方登录
- 不做邮箱验证
- 不做密码重置
- 不做多租户 / RBAC
- 不做 API rate-limit 等高级安全

## 用户场景 (User Scenarios)

### 场景 1: 新用户注册
1. 用户访问注册页面 `/register`
2. 填写用户名、邮箱、密码
3. 提交后创建账户并自动登录
4. 重定向到仪表盘 `/dashboard`

### 场景 2: 已有用户登录
1. 用户访问登录页面 `/login`
2. 填写邮箱和密码
3. 验证通过后跳转到仪表盘 `/dashboard`

### 场景 3: 未登录访问受保护页面
1. 用户直接访问 `/dashboard` 或 `/profile`
2. 系统检测未登录，重定向到 `/login`
3. 登录成功后跳回原目标页面

### 场景 4: 用户查看个人资料
1. 已登录用户访问 `/profile`
2. 显示用户名、邮箱、注册时间
3. 提供退出登录按钮

### 场景 5: 用户退出
1. 用户点击退出登录
2. 清除会话
3. 重定向到登录页

## 功能需求 (Functional Requirements)

| ID | 需求 | 优先级 |
|----|------|--------|
| REQ-001 | 用户注册：用户名 + 邮箱 + 密码，自动登录 | P0 |
| REQ-002 | 用户登录：邮箱 + 密码验证 | P0 |
| REQ-003 | 会话管理：JWT-based 认证，受保护路由中间件 | P0 |
| REQ-004 | 仪表盘页面：登录后欢迎页 + 导航 | P0 |
| REQ-005 | 个人资料页：显示用户信息 | P1 |
| REQ-006 | 退出登录：清除会话并跳转 | P0 |
| REQ-007 | 表单验证：前端 + 后端双重校验 | P0 |
| REQ-008 | 密码 bcrypt 哈希存储 | P0 |
| REQ-009 | 已登录用户访问 /login 或 /register 时自动跳转到 /dashboard | P1 |

## 非功能需求 (NFR)

| ID | 需求 |
|----|------|
| NFR-001 | 页面加载时间 < 2 秒 |
| NFR-002 | 表单提交响应时间 < 1 秒 |
| NFR-003 | 移动端响应式适配 |
| NFR-004 | 密码最少 6 字符 |
| NFR-005 | 使用 Tailwind CSS 统一风格 |

## 安全约束 (SEC)

| ID | 约束 |
|----|------|
| SEC-001 | 密码使用 bcrypt 哈希，不存储明文 |
| SEC-002 | JWT token 使用 httpOnly cookie |
| SEC-003 | API 路由验证 token 有效性 |
| SEC-004 | 不暴露服务端错误细节给客户端 |
| SEC-005 | .env 不提交到 Git |

## 数据约束 (DATA)

| ID | 约束 |
|----|------|
| DATA-001 | 使用 Prisma ORM + PostgreSQL |
| DATA-002 | User 模型：id, username, email, passwordHash, createdAt |
| DATA-003 | email 唯一约束 |
| DATA-004 | username 唯一约束 |

## 可测试验收标准 (Testable Acceptance Criteria)

1. AC-001: 未登录用户访问 `/dashboard` → 重定向到 `/login`
2. AC-002: 使用有效凭据注册 → 账户创建成功，重定向到 `/dashboard`
3. AC-003: 使用已注册邮箱注册 → 显示错误提示
4. AC-004: 使用有效凭据登录 → 成功跳转 `/dashboard`
5. AC-005: 使用错误密码登录 → 显示错误提示
6. AC-006: 登录后访问 `/profile` → 显示用户信息
7. AC-007: 点击退出 → 清除 cookie，重定向到 `/login`
8. AC-008: 已登录访问 `/login` → 自动跳转 `/dashboard`
9. AC-009: 密码在数据库中为哈希值
10. AC-010: 部署后公网可访问所有页面

## 技术栈 (Tech Stack)
- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **ORM**: Prisma
- **数据库**: PostgreSQL (Neon)
- **认证**: jose (JWT) + bcrypt
- **样式**: Tailwind CSS
- **部署**: Vercel + Neon
