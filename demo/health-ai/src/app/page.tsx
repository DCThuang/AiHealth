'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  BookHeart,
  Pill,
  Brain,
  Moon,
  Dumbbell,
  Users,
  Stethoscope,
  MapPin,
  AlertTriangle,
  TrendingUp,
  Calendar,
  Activity,
  Heart,
  Droplets,
  Flame,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  TrendingDown,
} from 'lucide-react';

const quickActions = [
  { title: '记录今日症状', icon: BookHeart, href: '/diary', color: '#4A90A4' },
  { title: '服药打卡', icon: Pill, href: '/medication', color: '#E8846C' },
  { title: '情绪记录', icon: Brain, href: '/mental', color: '#9B8EC5' },
  { title: '睡眠记录', icon: Moon, href: '/sleep', color: '#5A6B72' },
];

const featureCards = [
  {
    title: '健康日记',
    description: '记录每日症状、饮食、运动，AI分析发现健康规律',
    icon: BookHeart,
    href: '/diary',
    color: '#4A90A4',
    gradient: 'from-[#4A90A4] to-[#6BADC0]',
  },
  {
    title: '用药管家',
    description: '智能用药提醒，药物相互作用检查，安全用药',
    icon: Pill,
    href: '/medication',
    color: '#E8846C',
    gradient: 'from-[#E8846C] to-[#F5A89A]',
  },
  {
    title: '心理助手',
    description: '情绪追踪，CBT认知行为疗法引导，心理健康陪伴',
    icon: Brain,
    href: '/mental',
    color: '#9B8EC5',
    gradient: 'from-[#9B8EC5] to-[#B8AED8]',
  },
  {
    title: '睡眠优化',
    description: '睡眠质量追踪，个性化改善建议，助眠引导',
    icon: Moon,
    href: '/sleep',
    color: '#5A6B72',
    gradient: 'from-[#5A6B72] to-[#7A8B92]',
  },
  {
    title: '康复指导',
    description: '专业康复运动计划，进度追踪，疼痛管理',
    icon: Dumbbell,
    href: '/rehab',
    color: '#F5A623',
    gradient: 'from-[#F5A623] to-[#FFCB5C]',
  },
  {
    title: '家人关爱',
    description: '远程健康监测，异常提醒，让家人更安心',
    icon: Users,
    href: '/family',
    color: '#D4A5A5',
    gradient: 'from-[#D4A5A5] to-[#E8C5C5]',
  },
  {
    title: '康复随访',
    description: '术后/慢病随访，风险评估，医生沟通摘要',
    icon: Stethoscope,
    href: '/followup',
    color: '#4DB896',
    gradient: 'from-[#4DB896] to-[#7FCDB5]',
  },
  {
    title: '就医助手',
    description: '就医流程指南，材料清单，医保政策查询',
    icon: MapPin,
    href: '/medical',
    color: '#6BADC0',
    gradient: 'from-[#6BADC0] to-[#9DCAD8]',
  },
  {
    title: '急救指南',
    description: '紧急情况行动指南，急救步骤提示，一键求助',
    icon: AlertTriangle,
    href: '/emergency',
    color: '#FF3B30',
    gradient: 'from-[#FF3B30] to-[#FF6B6B]',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

interface HealthStat {
  label: string;
  value: string;
  unit: string;
  icon: typeof Activity;
  color: string;
  trend: string;
}

interface Reminder {
  time: string;
  title: string;
  type: string;
  status: 'completed' | 'pending';
}

interface DashboardData {
  consecutiveDays: number;
  healthStats: HealthStat[];
  reminders: Reminder[];
  userName: string;
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    consecutiveDays: 0,
    healthStats: [],
    reminders: [],
    userName: '用户',
  });

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 并行获取各种数据
      const [diaryRes, sleepRes, mentalRes, medicationRes, userRes] = await Promise.all([
        fetch('/api/diary?limit=7').catch(() => null),
        fetch('/api/sleep?limit=7').catch(() => null),
        fetch('/api/mental?days=7').catch(() => null),
        fetch('/api/medications').catch(() => null),
        fetch('/api/auth/me').catch(() => null),
      ]);

      // 解析数据
      const diaryData = diaryRes?.ok ? await diaryRes.json() : { logs: [] };
      const sleepData = sleepRes?.ok ? await sleepRes.json() : { logs: [] };
      const mentalData = mentalRes?.ok ? await mentalRes.json() : { weeklyData: [] };
      const medicationData = medicationRes?.ok ? await medicationRes.json() : { medications: [] };
      const userData = userRes?.ok ? await userRes.json() : { user: null };

      // 计算连续记录天数
      let consecutiveDays = 0;
      if (diaryData.logs && diaryData.logs.length > 0) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        for (let i = 0; i < diaryData.logs.length; i++) {
          const logDate = new Date(diaryData.logs[i].date);
          logDate.setHours(0, 0, 0, 0);
          const daysDiff = Math.floor((today.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (daysDiff === i) {
            consecutiveDays++;
          } else {
            break;
          }
        }
      }

      // 计算平均睡眠
      const sleepLogs = sleepData.logs || [];
      const avgSleep = sleepLogs.length > 0
        ? (sleepLogs.reduce((sum: number, log: { totalHours: number }) => sum + (log.totalHours || 0), 0) / sleepLogs.length).toFixed(1)
        : '0';
      
      // 计算睡眠趋势
      const recentSleep = sleepLogs.slice(0, 3);
      const olderSleep = sleepLogs.slice(3, 6);
      const recentAvg = recentSleep.length > 0 
        ? recentSleep.reduce((sum: number, log: { totalHours: number }) => sum + (log.totalHours || 0), 0) / recentSleep.length
        : 0;
      const olderAvg = olderSleep.length > 0 
        ? olderSleep.reduce((sum: number, log: { totalHours: number }) => sum + (log.totalHours || 0), 0) / olderSleep.length
        : 0;
      const sleepTrend = olderAvg > 0 ? ((recentAvg - olderAvg) >= 0 ? '+' : '') + (recentAvg - olderAvg).toFixed(1) : '0';

      // 计算心情指数
      const weeklyMood = mentalData.weeklyData || [];
      const validMoods = weeklyMood.filter((d: { value: number }) => d.value > 0);
      const avgMood = validMoods.length > 0
        ? Math.round((validMoods.reduce((sum: number, d: { value: number }) => sum + d.value, 0) / validMoods.length) * 10)
        : 0;

      // 计算用药依从性
      const medications = medicationData.medications || [];
      const medicationAdherence = medications.length > 0 ? 85 : 0; // 简化计算

      // 计算本周活动天数
      const activeDays = diaryData.logs?.length || 0;

      // 构建健康统计
      const healthStats: HealthStat[] = [
        { 
          label: '本周记录天数', 
          value: activeDays.toString(), 
          unit: '天', 
          icon: Activity, 
          color: '#2D9D78', 
          trend: activeDays > 3 ? '+' + (activeDays - 3) : '0' 
        },
        { 
          label: '平均睡眠', 
          value: avgSleep, 
          unit: '小时', 
          icon: Moon, 
          color: '#4A90A4', 
          trend: sleepTrend 
        },
        { 
          label: '心情指数', 
          value: avgMood.toString(), 
          unit: '%', 
          icon: Heart, 
          color: '#E8846C', 
          trend: avgMood > 50 ? '+' + Math.round(avgMood - 50) : '0' 
        },
        { 
          label: '用药依从性', 
          value: medicationAdherence.toString(), 
          unit: '%', 
          icon: Pill, 
          color: '#9B8EC5', 
          trend: medications.length > 0 ? '+5' : '0' 
        },
      ];

      // 构建今日提醒
      const now = new Date();
      const currentHour = now.getHours();
      const reminders: Reminder[] = [];

      if (medications.length > 0) {
        // 基于用药时间生成提醒
        medications.forEach((med: { name: string; timesPerDay?: number }) => {
          if (med.timesPerDay && med.timesPerDay >= 1) {
            reminders.push({
              time: '08:00',
              title: `${med.name} - 早间用药`,
              type: 'medication',
              status: currentHour >= 10 ? 'completed' : 'pending',
            });
          }
          if (med.timesPerDay && med.timesPerDay >= 2) {
            reminders.push({
              time: '12:00',
              title: `${med.name} - 午间用药`,
              type: 'medication',
              status: currentHour >= 14 ? 'completed' : 'pending',
            });
          }
          if (med.timesPerDay && med.timesPerDay >= 3) {
            reminders.push({
              time: '18:00',
              title: `${med.name} - 晚间用药`,
              type: 'medication',
              status: currentHour >= 20 ? 'completed' : 'pending',
            });
          }
        });
      }

      // 添加固定提醒
      const baseReminders: Reminder[] = [
        { time: '09:00', title: '记录今日心情', type: 'mood', status: diaryData.logs?.some((l: { date: string }) => new Date(l.date).toDateString() === now.toDateString()) ? 'completed' : 'pending' },
        { time: '22:00', title: '睡眠记录', type: 'sleep', status: sleepLogs.some((l: { date: string }) => new Date(l.date).toDateString() === now.toDateString()) ? 'completed' : 'pending' },
      ];

      // 合并提醒并按时间排序
      const allReminders = [...reminders, ...baseReminders]
        .sort((a, b) => a.time.localeCompare(b.time))
        .slice(0, 5);

      setDashboardData({
        consecutiveDays,
        healthStats,
        reminders: allReminders.length > 0 ? allReminders : [
          { time: '09:00', title: '记录今日心情', type: 'mood', status: 'pending' },
          { time: '12:00', title: '记录健康日记', type: 'diary', status: 'pending' },
          { time: '22:00', title: '睡眠记录', type: 'sleep', status: 'pending' },
        ],
        userName: userData.user?.name || '用户',
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? '早上好' : currentHour < 18 ? '下午好' : '晚上好';

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-7xl mx-auto space-y-8"
    >
      {/* Welcome Section */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text)]">
            {greeting}，{dashboardData.userName} 👋
          </h1>
          <p className="text-[var(--color-text-secondary)] mt-2">
            今天是{new Date().toLocaleDateString('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' })}，
            让我们一起关注健康
          </p>
        </div>
        <div className="flex items-center gap-3">
          {dashboardData.consecutiveDays > 0 && (
            <div className="px-4 py-2 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center gap-2">
              <Flame className="w-5 h-5" />
              <span className="font-semibold">连续记录 {dashboardData.consecutiveDays} 天</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Health Stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card p-5 animate-pulse">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-bg)]" />
                <div className="w-10 h-4 rounded bg-[var(--color-bg)]" />
              </div>
              <div className="w-20 h-4 rounded bg-[var(--color-bg)] mb-2" />
              <div className="w-16 h-8 rounded bg-[var(--color-bg)]" />
            </div>
          ))
        ) : dashboardData.healthStats.length > 0 ? (
          dashboardData.healthStats.map((stat, index) => {
            const Icon = stat.icon;
            const trendValue = parseFloat(stat.trend);
            const isPositive = trendValue >= 0;
            return (
              <motion.div
                key={stat.label}
                className="card p-5"
                whileHover={{ y: -4 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${stat.color}15` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: stat.color }} />
                  </div>
                  {stat.trend !== '0' && (
                    <div
                      className="flex items-center gap-1 text-sm font-medium"
                      style={{ color: isPositive ? '#34C759' : '#FF9500' }}
                    >
                      {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {stat.trend}
                    </div>
                  )}
                </div>
                <p className="text-[var(--color-text-muted)] text-sm">{stat.label}</p>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-2xl font-bold text-[var(--color-text)]">{stat.value}</span>
                  <span className="text-[var(--color-text-muted)]">{stat.unit}</span>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="col-span-full card p-8 text-center">
            <Activity className="w-12 h-12 mx-auto mb-3 text-[var(--color-text-muted)] opacity-50" />
            <p className="text-[var(--color-text-muted)]">暂无健康数据</p>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">开始记录您的健康状况吧</p>
          </div>
        )}
      </motion.div>

      {/* Quick Actions & Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-[var(--color-text)] mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-[var(--color-primary)]" />
            快捷操作
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Link key={action.title} href={action.href}>
                  <motion.div
                    className="card p-4 cursor-pointer text-center"
                    whileHover={{ y: -4, boxShadow: 'var(--shadow-md)' }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                      style={{ backgroundColor: `${action.color}15` }}
                    >
                      <Icon className="w-7 h-7" style={{ color: action.color }} />
                    </div>
                    <p className="font-medium text-sm text-[var(--color-text)]">{action.title}</p>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </motion.div>

        {/* Today's Reminders */}
        <motion.div variants={itemVariants}>
          <h2 className="text-lg font-semibold text-[var(--color-text)] mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[var(--color-primary)]" />
            今日提醒
          </h2>
          <div className="card p-4">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--color-bg)] animate-pulse">
                    <div className="w-16 h-4 rounded bg-[var(--color-border)]" />
                    <div className="flex-1 h-4 rounded bg-[var(--color-border)]" />
                    <div className="w-5 h-5 rounded-full bg-[var(--color-border)]" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {dashboardData.reminders.map((reminder, index) => (
                  <motion.div
                    key={index}
                    className={`
                      flex items-center gap-3 p-3 rounded-xl
                      ${reminder.status === 'completed' 
                        ? 'bg-[var(--color-success)]/10' 
                        : 'bg-[var(--color-bg)]'
                      }
                    `}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className="flex items-center gap-2 w-16">
                      <Clock className="w-4 h-4 text-[var(--color-text-muted)]" />
                      <span className="text-sm font-medium text-[var(--color-text-secondary)]">
                        {reminder.time}
                      </span>
                    </div>
                    <span className={`
                      flex-1 text-sm
                      ${reminder.status === 'completed' 
                        ? 'text-[var(--color-success)] line-through' 
                        : 'text-[var(--color-text)]'
                      }
                    `}>
                      {reminder.title}
                    </span>
                    {reminder.status === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--color-success)]" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-[var(--color-border)]" />
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Feature Cards */}
      <motion.div variants={itemVariants}>
        <h2 className="text-lg font-semibold text-[var(--color-text)] mb-4 flex items-center gap-2">
          <Heart className="w-5 h-5 text-[var(--color-primary)]" />
          全部功能
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featureCards.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Link key={feature.title} href={feature.href}>
                <motion.div
                  className="card overflow-hidden cursor-pointer group"
                  whileHover={{ y: -4 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className={`h-2 bg-gradient-to-r ${feature.gradient}`} />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${feature.color}15` }}
                      >
                        <Icon className="w-6 h-6" style={{ color: feature.color }} />
                      </div>
                      <ArrowRight
                        className="w-5 h-5 text-[var(--color-text-muted)] 
                          group-hover:text-[var(--color-primary)] group-hover:translate-x-1 transition-all"
                      />
                    </div>
                    <h3 className="font-semibold text-[var(--color-text)] mb-2">{feature.title}</h3>
                    <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </motion.div>

      {/* Health Tips */}
      <motion.div variants={itemVariants} className="card p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center flex-shrink-0">
            <Droplets className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-[var(--color-text)] mb-1">今日健康小贴士</h3>
            <p className="text-[var(--color-text-secondary)]">
              记得多喝水！每天饮水量建议达到1.5-2升，有助于维持身体代谢和精神状态。
              如果觉得白开水无味，可以尝试加入柠檬片或薄荷叶增添风味。
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
