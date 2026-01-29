# 🏥 AI 健康管理平台

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-blue?logo=react" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/MongoDB-6-green?logo=mongodb" alt="MongoDB">
  <img src="https://img.shields.io/badge/AI-Deepseek-purple" alt="AI">
</p>

> 一个基于 AI 的全方位健康管理应用，帮助用户轻松记录、分析和管理个人健康数据。

## ✨ 功能特点

| 模块 | 功能 | 亮点 |
|------|------|------|
| 📝 **健康日记** | 症状记录、AI 分析 | 自动发现健康规律，生成可下载报告 |
| 💊 **用药管家** | 药物管理、用药提醒 | 拍照/语音识别，智能搜索药品信息 |
| 🧠 **心理助手** | 情绪记录、心理疏导 | AI 心理支持对话 |
| 😴 **睡眠优化** | 睡眠追踪、改善建议 | 睡眠质量分析 |
| 🏃 **康复指导** | 康复运动、进度追踪 | 个性化康复计划 |
| 👨‍👩‍👧 **家人关爱** | 远程照护、健康监测 | 家庭成员健康管理 |
| 📋 **康复随访** | 术后随访、风险评估 | 复诊提醒 |
| 🏥 **就医助手** | 就诊记录、材料准备 | 就医流程指导 |
| 🚨 **急救指南** | 急救指导、紧急处理 | AI 即时急救指导 |

## 🚀 快速开始

### 环境要求

- Node.js 18+
- MongoDB 4.4+
- npm

### 安装

```bash
# 克隆项目
git clone git@github.com:DCThuang/AiHealth.git
cd AiHealth/demo/health-ai

# 安装依赖
npm install

# 配置环境变量
cp env.example .env.local
```

### 配置 `.env.local`

```env
MONGODB_URI=mongodb://admin:password@localhost:27017/health-ai?authSource=admin
JWT_SECRET=your-secret-key
DEEPSEEK_API_KEY=your-deepseek-api-key
```

### 启动

```bash
npm run dev
```

访问 http://localhost:3000

## 📖 文档

详细文档请查看 [docs/](./docs/) 目录：

- [功能介绍](./docs/features.md)
- [技术架构](./docs/architecture.md)
- [API 文档](./docs/api.md)
- [数据模型](./docs/models.md)
- [部署指南](./docs/deployment.md)
- [使用指南](./docs/user-guide.md)

## 🛠 技术栈

- **前端**: Next.js 15 + React 19 + TypeScript + Tailwind CSS
- **后端**: Next.js API Routes + Mongoose
- **数据库**: MongoDB
- **AI**: Deepseek API
- **认证**: JWT

## 📸 截图

<details>
<summary>点击查看截图</summary>

### 首页
![Dashboard](./docs/screenshots/dashboard.png)

### 用药管家
![Medication](./docs/screenshots/medication.png)

</details>

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

[MIT License](./LICENSE)

## 🙏 致谢

- [Next.js](https://nextjs.org/)
- [Deepseek](https://www.deepseek.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
