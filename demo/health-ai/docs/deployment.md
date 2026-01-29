# 部署指南

## 本地开发环境

### 1. 前置要求

- Node.js 18.x 或更高版本
- MongoDB 4.4+ (本地或 Docker)
- npm 或 yarn
- Git

### 2. 安装 MongoDB (Docker)

```bash
# 创建 docker-compose.yml
cat > docker-compose.yml << EOF
version: '3.8'
services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=your_password
    volumes:
      - mongodb_data:/data/db

volumes:
  mongodb_data:
EOF

# 启动 MongoDB
docker-compose up -d
```

### 3. 克隆并配置项目

```bash
# 克隆项目
git clone git@github.com:DCThuang/AiHealth.git
cd AiHealth/demo/health-ai

# 安装依赖
npm install

# 创建环境变量文件
cp env.example .env.local
```

### 4. 配置环境变量

编辑 `.env.local`:

```env
# MongoDB 连接字符串
MONGODB_URI=mongodb://admin:your_password@localhost:27017/health-ai?authSource=admin

# JWT 密钥（请使用强随机字符串）
JWT_SECRET=your-super-secret-jwt-key-change-this

# Deepseek AI API Key
DEEPSEEK_API_KEY=sk-your-deepseek-api-key
```

### 5. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

---

## 生产环境部署

### 方式一：Vercel 部署（推荐）

1. **准备工作**
   - 注册 Vercel 账号
   - 连接 GitHub 仓库

2. **部署步骤**
   ```bash
   # 安装 Vercel CLI
   npm i -g vercel

   # 登录
   vercel login

   # 部署
   vercel --prod
   ```

3. **配置环境变量**
   
   在 Vercel 控制台设置：
   - `MONGODB_URI`: MongoDB Atlas 连接字符串
   - `JWT_SECRET`: JWT 密钥
   - `DEEPSEEK_API_KEY`: Deepseek API Key

### 方式二：Docker 部署

1. **创建 Dockerfile**

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
```

2. **更新 next.config.ts**

```typescript
const nextConfig = {
  output: 'standalone',
  // ... 其他配置
};
```

3. **构建和运行**

```bash
# 构建镜像
docker build -t health-ai .

# 运行容器
docker run -p 3000:3000 \
  -e MONGODB_URI="mongodb://..." \
  -e JWT_SECRET="..." \
  -e DEEPSEEK_API_KEY="..." \
  health-ai
```

### 方式三：传统服务器部署

1. **服务器要求**
   - Ubuntu 20.04+ / CentOS 7+
   - Node.js 18+
   - Nginx
   - PM2

2. **安装 Node.js**

```bash
# 使用 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18
```

3. **部署项目**

```bash
# 克隆项目
git clone git@github.com:DCThuang/AiHealth.git
cd AiHealth/demo/health-ai

# 安装依赖
npm ci --production

# 构建
npm run build

# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start npm --name "health-ai" -- start
pm2 save
pm2 startup
```

4. **配置 Nginx**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

5. **配置 SSL (推荐)**

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com
```

---

## MongoDB Atlas 配置（云数据库）

1. **创建集群**
   - 访问 https://cloud.mongodb.com
   - 创建免费集群

2. **配置网络访问**
   - 允许所有 IP (0.0.0.0/0) 或特定 IP

3. **创建数据库用户**
   - 创建具有读写权限的用户

4. **获取连接字符串**
   ```
   mongodb+srv://username:password@cluster.xxxxx.mongodb.net/health-ai?retryWrites=true&w=majority
   ```

---

## 环境变量说明

| 变量名 | 必需 | 说明 |
|--------|------|------|
| `MONGODB_URI` | ✅ | MongoDB 连接字符串 |
| `JWT_SECRET` | ✅ | JWT 签名密钥，建议 32+ 字符 |
| `DEEPSEEK_API_KEY` | ✅ | Deepseek AI API 密钥 |
| `NODE_ENV` | ❌ | 环境：development / production |

---

## 常见问题

### 1. MongoDB 连接失败

```
Error: MongoServerSelectionError
```

解决方案：
- 检查 MongoDB 是否启动
- 检查连接字符串格式
- 检查网络/防火墙设置

### 2. AI API 调用失败

```
Error: AI服务调用失败
```

解决方案：
- 检查 DEEPSEEK_API_KEY 是否正确
- 检查 API 余额
- 检查网络是否能访问 api.deepseek.com

### 3. 构建内存不足

```
FATAL ERROR: CALL_AND_RETRY_LAST Allocation failed
```

解决方案：
```bash
# 增加 Node.js 内存限制
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

