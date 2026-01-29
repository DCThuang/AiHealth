# 技术架构

## 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        客户端 (Browser)                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Next.js React Application               │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐            │   │
│  │  │  Pages   │ │Components│ │ Contexts │            │   │
│  │  └──────────┘ └──────────┘ └──────────┘            │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Next.js API Routes                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │   Auth   │ │   AI     │ │  Health  │ │  CRUD    │      │
│  │  Routes  │ │  Routes  │ │  Routes  │ │  Routes  │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
┌──────────────────┐ ┌──────────────┐ ┌──────────────────┐
│     MongoDB      │ │  Deepseek    │ │   Medical API    │
│    Database      │ │   AI API     │ │   (External)     │
└──────────────────┘ └──────────────┘ └──────────────────┘
```

## 技术栈详情

### 前端技术

| 技术 | 版本 | 用途 |
|------|------|------|
| Next.js | 15.x | React 全栈框架 |
| React | 19.x | UI 组件库 |
| TypeScript | 5.x | 类型安全 |
| Tailwind CSS | 3.x | 样式框架 |
| Framer Motion | 11.x | 动画效果 |

### 后端技术

| 技术 | 版本 | 用途 |
|------|------|------|
| Next.js API Routes | - | RESTful API |
| Mongoose | 8.x | MongoDB ODM |
| jsonwebtoken | 9.x | JWT 认证 |
| bcryptjs | 2.x | 密码加密 |

### 数据存储

| 技术 | 用途 |
|------|------|
| MongoDB | 主数据库 |
| Cookie | JWT Token 存储 |

### AI 服务

| 服务 | 用途 |
|------|------|
| Deepseek API | AI 分析、对话、药品识别 |

## 目录结构

```
health-ai/
├── docs/                    # 项目文档
├── public/                  # 静态资源
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── api/            # API 路由
│   │   │   ├── ai/         # AI 相关 API
│   │   │   ├── auth/       # 认证 API
│   │   │   └── ...         # 其他 CRUD API
│   │   ├── diary/          # 健康日记页面
│   │   ├── medication/     # 用药管家页面
│   │   ├── mental/         # 心理助手页面
│   │   ├── sleep/          # 睡眠优化页面
│   │   ├── rehab/          # 康复指导页面
│   │   ├── family/         # 家人关爱页面
│   │   ├── followup/       # 康复随访页面
│   │   ├── medical/        # 就医助手页面
│   │   ├── emergency/      # 急救指南页面
│   │   ├── settings/       # 设置页面
│   │   ├── login/          # 登录页面
│   │   ├── register/       # 注册页面
│   │   ├── globals.css     # 全局样式
│   │   ├── layout.tsx      # 根布局
│   │   └── page.tsx        # 首页
│   ├── components/         # 公共组件
│   │   ├── AppLayout.tsx   # 应用布局
│   │   ├── Header.tsx      # 顶部导航
│   │   ├── Sidebar.tsx     # 侧边栏
│   │   ├── Providers.tsx   # Context 提供者
│   │   ├── QuickInput.tsx  # 快速录入组件
│   │   └── ...
│   ├── contexts/           # React Context
│   │   └── AuthContext.tsx # 认证上下文
│   └── lib/                # 工具库
│       ├── ai-service.ts   # AI 服务封装
│       ├── auth.ts         # 认证工具
│       ├── medical-api.ts  # 医疗 API
│       ├── mongodb.ts      # 数据库连接
│       └── models/         # Mongoose 模型
├── .env.local              # 环境变量
├── package.json            # 依赖配置
├── tailwind.config.ts      # Tailwind 配置
└── tsconfig.json           # TypeScript 配置
```

## 数据流

### 用户认证流程

```
1. 用户提交登录表单
2. API 验证用户名密码
3. 生成 JWT Token
4. 存储 Token 到 HttpOnly Cookie
5. 前端更新 AuthContext
6. 后续请求自动携带 Cookie
```

### AI 分析流程

```
1. 用户提交数据（症状/药品名等）
2. API 构建 AI Prompt
3. 调用 Deepseek API
4. 解析 AI 返回的 JSON
5. 存储结果到数据库
6. 返回结果给前端展示
```

## 安全考虑

- **密码安全**: 使用 bcrypt 加密存储
- **Token 安全**: JWT 存储在 HttpOnly Cookie
- **API 认证**: 所有敏感 API 需要登录
- **输入验证**: 前后端双重验证
- **CORS**: 限制跨域请求

