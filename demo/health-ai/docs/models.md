# 数据模型

## 用户模型 (User)

```typescript
interface IUser {
  _id: ObjectId;
  email: string;          // 邮箱（唯一）
  password: string;       // 加密密码
  name: string;           // 用户名
  avatar?: string;        // 头像 URL
  phone?: string;         // 手机号
  birthday?: Date;        // 生日
  gender?: 'male' | 'female' | 'other';  // 性别
  height?: number;        // 身高 (cm)
  weight?: number;        // 体重 (kg)
  bloodType?: string;     // 血型
  allergies: string[];    // 过敏史
  chronicConditions: string[];  // 慢性病
  emergencyContact?: {    // 紧急联系人
    name: string;
    phone: string;
    relationship: string;
  };
  settings: {             // 用户设置
    notifications: {
      medication: boolean;
      diary: boolean;
      family: boolean;
      appointment: boolean;
    };
    theme: 'light' | 'dark' | 'system';
    language: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 症状日记模型 (SymptomLog)

```typescript
interface ISymptomLog {
  _id: ObjectId;
  userId: ObjectId;           // 关联用户
  symptoms: string[];         // 症状列表
  severity: number;           // 严重程度 1-10
  description?: string;       // 详细描述
  bodyParts?: string[];       // 身体部位
  triggers?: string[];        // 触发因素
  medications?: string[];     // 服用的药物
  mood?: number;              // 当时情绪
  weather?: string;           // 天气
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 药物模型 (Medication)

```typescript
interface IMedication {
  _id: ObjectId;
  userId: ObjectId;           // 关联用户
  name: string;               // 药品名称
  dosage: string;             // 剂量
  frequency: string;          // 服用频率
  times: string[];            // 服药时间
  startDate: Date;            // 开始日期
  endDate?: Date;             // 结束日期
  purpose?: string;           // 用途
  prescribedBy?: string;      // 处方医生
  pharmacy?: string;          // 购买药房
  sideEffects?: string[];     // 副作用
  notes?: string;             // 备注
  isActive: boolean;          // 是否在用
  reminders: {                // 提醒设置
    enabled: boolean;
    times: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 情绪记录模型 (MoodLog)

```typescript
interface IMoodLog {
  _id: ObjectId;
  userId: ObjectId;           // 关联用户
  mood: number;               // 情绪值 1-5
  emotions: string[];         // 情绪标签
  notes?: string;             // 备注
  triggers?: string[];        // 触发因素
  activities?: string[];      // 当时活动
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 睡眠记录模型 (SleepLog)

```typescript
interface ISleepLog {
  _id: ObjectId;
  userId: ObjectId;           // 关联用户
  sleepTime: Date;            // 入睡时间
  wakeTime: Date;             // 起床时间
  duration: number;           // 睡眠时长（分钟）
  quality: number;            // 睡眠质量 1-5
  interruptions?: number;     // 中途醒来次数
  dreams?: boolean;           // 是否做梦
  notes?: string;             // 备注
  factors?: string[];         // 影响因素
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 康复运动模型 (RehabExercise)

```typescript
interface IRehabExercise {
  _id: ObjectId;
  userId: ObjectId;           // 关联用户
  name: string;               // 运动名称
  type: string;               // 运动类型
  duration: number;           // 持续时间（分钟）
  sets?: number;              // 组数
  reps?: number;              // 次数
  intensity: 'low' | 'medium' | 'high';  // 强度
  painLevel?: number;         // 疼痛程度 0-10
  notes?: string;             // 备注
  completed: boolean;         // 是否完成
  scheduledDate: Date;        // 计划日期
  completedDate?: Date;       // 完成日期
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 家庭成员模型 (FamilyCare)

```typescript
interface IFamilyCare {
  _id: ObjectId;
  userId: ObjectId;           // 关联用户（主账号）
  name: string;               // 家庭成员姓名
  relationship: string;       // 与用户关系
  birthday?: Date;            // 生日
  gender?: string;            // 性别
  phone?: string;             // 手机号
  healthConditions?: string[]; // 健康状况
  medications?: string[];     // 正在服用的药物
  allergies?: string[];       // 过敏信息
  notes?: string;             // 备注
  lastCheckIn?: Date;         // 最后签到时间
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 随访记录模型 (FollowUp)

```typescript
interface IFollowUp {
  _id: ObjectId;
  userId: ObjectId;           // 关联用户
  type: string;               // 随访类型
  doctor?: string;            // 医生
  hospital?: string;          // 医院
  department?: string;        // 科室
  scheduledDate: Date;        // 计划日期
  completedDate?: Date;       // 完成日期
  status: 'pending' | 'completed' | 'cancelled';  // 状态
  notes?: string;             // 备注
  results?: string;           // 结果
  nextFollowUp?: Date;        // 下次随访日期
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 就诊记录模型 (MedicalVisit)

```typescript
interface IMedicalVisit {
  _id: ObjectId;
  userId: ObjectId;           // 关联用户
  date: Date;                 // 就诊日期
  hospital: string;           // 医院
  department: string;         // 科室
  doctor?: string;            // 医生
  reason: string;             // 就诊原因
  diagnosis?: string;         // 诊断结果
  treatment?: string;         // 治疗方案
  prescriptions?: string[];   // 处方药物
  cost?: number;              // 费用
  insurance?: boolean;        // 是否使用医保
  notes?: string;             // 备注
  attachments?: string[];     // 附件（报告等）
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 健康报告模型 (HealthReport)

```typescript
interface IHealthReport {
  _id: ObjectId;
  userId: ObjectId;           // 关联用户
  type: 'diary' | 'medication' | 'sleep' | 'mental' | 'comprehensive';  // 报告类型
  title: string;              // 报告标题
  content: string;            // 报告内容
  summary?: string;           // 摘要
  data?: object;              // 原始数据
  aiInsights?: string;        // AI 分析
  recommendations?: string[]; // 建议
  period?: {                  // 报告周期
    start: Date;
    end: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 数据关系图

```
User
 ├── SymptomLog (1:N)
 ├── Medication (1:N)
 ├── MoodLog (1:N)
 ├── SleepLog (1:N)
 ├── RehabExercise (1:N)
 ├── FamilyCare (1:N)
 ├── FollowUp (1:N)
 ├── MedicalVisit (1:N)
 └── HealthReport (1:N)
```

所有子模型都通过 `userId` 关联到用户，实现数据隔离。

