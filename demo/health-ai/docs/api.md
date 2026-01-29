# API 文档

## 基础信息

- **Base URL**: `/api`
- **认证方式**: JWT Token (HttpOnly Cookie)
- **响应格式**: JSON

## 认证 API

### 注册用户

```http
POST /api/auth/register
```

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "用户名"
}
```

**响应**:
```json
{
  "message": "注册成功",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "用户名"
  }
}
```

---

### 用户登录

```http
POST /api/auth/login
```

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应**:
```json
{
  "message": "登录成功",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "用户名"
  }
}
```

---

### 获取当前用户

```http
GET /api/auth/me
```

**响应**:
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "用户名",
    "avatar": null,
    "settings": {}
  }
}
```

---

### 用户登出

```http
POST /api/auth/logout
```

**响应**:
```json
{
  "message": "登出成功"
}
```

---

## 健康日记 API

### 创建日记

```http
POST /api/diary
```

**请求体**:
```json
{
  "symptoms": ["头痛", "乏力"],
  "severity": 5,
  "description": "早上起来感觉头疼",
  "bodyParts": ["头部"],
  "triggers": ["睡眠不足"]
}
```

---

### 获取日记列表

```http
GET /api/diary?limit=10
```

**响应**:
```json
{
  "logs": [
    {
      "_id": "log_id",
      "symptoms": ["头痛"],
      "severity": 5,
      "description": "...",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

## 药物管理 API

### 添加药物

```http
POST /api/medications
```

**请求体**:
```json
{
  "name": "布洛芬",
  "dosage": "200mg",
  "frequency": "每天三次",
  "times": ["08:00", "14:00", "20:00"],
  "purpose": "止痛"
}
```

---

### 获取药物列表

```http
GET /api/medications?active=true
```

**响应**:
```json
{
  "medications": [
    {
      "_id": "med_id",
      "name": "布洛芬",
      "dosage": "200mg",
      "frequency": "每天三次",
      "isActive": true
    }
  ]
}
```

---

## AI 分析 API

### 症状分析

```http
POST /api/ai/symptoms
```

**请求体**:
```json
{
  "symptoms": ["头痛", "发烧"],
  "duration": "2天",
  "severity": 6
}
```

**响应**:
```json
{
  "analysis": {
    "possibleConditions": ["感冒", "流感"],
    "recommendations": ["多休息", "多喝水"],
    "shouldSeeDoctor": true,
    "urgency": "moderate"
  }
}
```

---

### 药品识别

```http
POST /api/ai/recognize-medicine
Content-Type: multipart/form-data
```

**请求参数**:
- `medicineName` (string): 药品名称
- `image` (file): 药品图片（可选，开发中）

**响应**:
```json
{
  "success": true,
  "medicine": {
    "name": "布洛芬",
    "brand": "芬必得、美林",
    "specification": "200mg/片",
    "dosagePerUnit": 200,
    "unit": "mg",
    "form": "片剂",
    "usage": "成人每次200-400mg，每日3-4次",
    "indications": ["头痛", "牙痛", "退热"],
    "sideEffects": ["胃肠不适", "头晕"],
    "contraindications": ["胃溃疡", "阿司匹林过敏"]
  }
}
```

---

### 药物交互检查

```http
POST /api/ai/drugs
```

**请求体**:
```json
{
  "medications": ["布洛芬", "阿司匹林"]
}
```

**响应**:
```json
{
  "interactions": [
    {
      "drugs": ["布洛芬", "阿司匹林"],
      "severity": "high",
      "description": "两者都是NSAIDs类药物，合用增加胃肠道出血风险"
    }
  ],
  "recommendations": ["避免同时使用", "咨询医生"]
}
```

---

## 健康报告 API

### 生成报告

```http
POST /api/reports
```

**请求体**:
```json
{
  "type": "diary",
  "title": "周健康报告",
  "content": "AI 生成的报告内容...",
  "data": {}
}
```

---

### 获取报告列表

```http
GET /api/reports?type=diary&limit=20
```

---

### 获取单个报告

```http
GET /api/reports/:id
```

---

### 删除报告

```http
DELETE /api/reports/:id
```

---

## 睡眠记录 API

### 添加睡眠记录

```http
POST /api/sleep
```

**请求体**:
```json
{
  "sleepTime": "2024-01-01T23:00:00Z",
  "wakeTime": "2024-01-02T07:00:00Z",
  "quality": 4,
  "notes": "睡眠质量不错"
}
```

---

### 获取睡眠记录

```http
GET /api/sleep?limit=7
```

---

## 心理记录 API

### 添加情绪记录

```http
POST /api/mental
```

**请求体**:
```json
{
  "mood": 4,
  "emotions": ["开心", "平静"],
  "notes": "今天心情不错",
  "triggers": []
}
```

---

### 获取情绪统计

```http
GET /api/mental?days=7
```

---

## 错误响应

所有 API 错误响应格式：

```json
{
  "error": "错误描述信息"
}
```

### 常见错误码

| 状态码 | 说明 |
|--------|------|
| 400 | 请求参数错误 |
| 401 | 未登录或 Token 过期 |
| 403 | 无权限访问 |
| 404 | 资源不存在 |
| 429 | 请求过于频繁 |
| 500 | 服务器内部错误 |

