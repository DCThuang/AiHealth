# AI 健康管理平台 - 项目文档

> 一个基于 AI 的全方位健康管理应用，帮助用户轻松记录、分析和管理个人健康数据。

## 📑 文档目录

- [功能介绍](./features.md) - 详细的功能说明
- [技术架构](./architecture.md) - 系统架构和技术栈
- [API 文档](./api.md) - 后端 API 接口说明
- [数据模型](./models.md) - 数据库模型设计
- [部署指南](./deployment.md) - 本地和生产环境部署
- [使用指南](./user-guide.md) - 用户操作手册

## 🚀 快速开始

### 环境要求

- Node.js 18+
- MongoDB 4.4+
- npm 或 yarn

### 安装步骤

```bash
# 克隆项目
git clone git@github.com:DCThuang/AiHealth.git
cd AiHealth/demo/health-ai

# 安装依赖
npm install

# 配置环境变量
cp env.example .env.local
# 编辑 .env.local 填入必要的配置

# 启动开发服务器
npm run dev
```

### 环境变量配置

```env
# MongoDB 连接
MONGODB_URI=mongodb://admin:password@localhost:27017/health-ai?authSource=admin

# JWT 密钥
JWT_SECRET=your-secret-key

# Deepseek AI API
DEEPSEEK_API_KEY=your-deepseek-api-key
```

## 📱 功能模块

| 模块 | 功能 | 说明 |
|------|------|------|
| 🏠 首页 | Dashboard | 健康统计、今日提醒、快捷入口 |
| 📝 健康日记 | 症状记录 | 记录症状、AI 分析、生成健康报告 |
| 💊 用药管家 | 药物管理 | 拍照识别、语音录入、用药提醒 |
| 🧠 心理助手 | 情绪管理 | 情绪记录、AI 心理疏导 |
| 😴 睡眠优化 | 睡眠追踪 | 睡眠记录、质量分析、改善建议 |
| 🏃 康复指导 | 康复运动 | 康复计划、运动记录、进度追踪 |
| 👨‍👩‍👧 家人关爱 | 远程照护 | 家庭成员健康监测 |
| 📋 康复随访 | 术后管理 | 复诊提醒、随访记录 |
| 🏥 就医助手 | 就诊管理 | 就诊记录、材料准备 |
| 🚨 急救指南 | 紧急处理 | AI 急救指导 |

## 🛠 技术栈

- **前端**: Next.js 15 + React 19 + TypeScript
- **样式**: Tailwind CSS + Framer Motion
- **后端**: Next.js API Routes
- **数据库**: MongoDB + Mongoose
- **AI**: Deepseek API
- **认证**: JWT

## 📄 许可证

MIT License

