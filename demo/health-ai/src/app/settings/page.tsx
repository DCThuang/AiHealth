'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  User,
  Bell,
  Shield,
  Moon,
  Globe,
  Heart,
  HelpCircle,
  LogOut,
  ChevronRight,
  Check,
  Smartphone,
  Mail,
  Key,
  Trash2,
  Download,
} from 'lucide-react';

const settingsSections = [
  {
    title: '账户设置',
    icon: User,
    items: [
      { id: 'profile', label: '个人资料', description: '编辑姓名、头像等信息' },
      { id: 'password', label: '修改密码', description: '更新登录密码' },
      { id: 'email', label: '邮箱地址', description: 'your@email.com' },
      { id: 'phone', label: '手机号码', description: '138****8888' },
    ],
  },
  {
    title: '通知设置',
    icon: Bell,
    items: [
      { id: 'medication_reminder', label: '用药提醒', description: '按时服药提醒通知', toggle: true, enabled: true },
      { id: 'health_diary', label: '健康日记提醒', description: '每日记录提醒', toggle: true, enabled: true },
      { id: 'family_alert', label: '家人健康异常', description: '接收家人健康异常提醒', toggle: true, enabled: true },
      { id: 'appointment', label: '就医提醒', description: '复诊和预约提醒', toggle: true, enabled: false },
      { id: 'report', label: '周报推送', description: '每周健康数据报告', toggle: true, enabled: true },
    ],
  },
  {
    title: '隐私与安全',
    icon: Shield,
    items: [
      { id: 'data_sharing', label: '数据共享', description: '控制您的数据如何被使用', toggle: true, enabled: false },
      { id: 'biometric', label: '生物识别登录', description: '使用指纹或面部识别', toggle: true, enabled: true },
      { id: 'export_data', label: '导出数据', description: '下载您的所有健康数据' },
      { id: 'delete_account', label: '删除账户', description: '永久删除您的账户和数据', danger: true },
    ],
  },
  {
    title: '外观与语言',
    icon: Globe,
    items: [
      { id: 'dark_mode', label: '深色模式', description: '切换深色/浅色主题', toggle: true, enabled: false },
      { id: 'language', label: '语言', description: '简体中文' },
      { id: 'font_size', label: '字体大小', description: '标准' },
    ],
  },
];

export default function SettingsPage() {
  const [toggleStates, setToggleStates] = useState<Record<string, boolean>>({
    medication_reminder: true,
    health_diary: true,
    family_alert: true,
    appointment: false,
    report: true,
    data_sharing: false,
    biometric: true,
    dark_mode: false,
  });

  const handleToggle = (id: string) => {
    setToggleStates(prev => ({ ...prev, [id]: !prev[id] }));
    if (id === 'dark_mode') {
      document.documentElement.classList.toggle('dark');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-[var(--color-text-muted)]/10 flex items-center justify-center">
          <Settings className="w-7 h-7 text-[var(--color-text-muted)]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">设置</h1>
          <p className="text-[var(--color-text-secondary)]">管理您的账户和偏好设置</p>
        </div>
      </motion.div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center">
            <User className="w-10 h-10 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">用户</h2>
            <p className="text-[var(--color-text-secondary)]">健康达人 · 已记录 30 天</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="badge badge-primary">
                <Heart className="w-3 h-3 mr-1" />
                健康积分: 1,250
              </span>
            </div>
          </div>
          <button className="btn btn-secondary">
            编辑资料
          </button>
        </div>
      </motion.div>

      {/* Settings Sections */}
      {settingsSections.map((section, sectionIndex) => {
        const SectionIcon = section.icon;
        return (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + sectionIndex * 0.05 }}
            className="card overflow-hidden"
          >
            <div className="p-4 border-b border-[var(--color-border-light)] bg-[var(--color-bg)]">
              <div className="flex items-center gap-2">
                <SectionIcon className="w-5 h-5 text-[var(--color-text-muted)]" />
                <h3 className="font-semibold text-[var(--color-text)]">{section.title}</h3>
              </div>
            </div>
            <div>
              {section.items.map((item, itemIndex) => (
                <motion.div
                  key={item.id}
                  className={`
                    flex items-center gap-4 p-4 cursor-pointer transition-colors
                    hover:bg-[var(--color-bg)]
                    ${itemIndex < section.items.length - 1 ? 'border-b border-[var(--color-border-light)]' : ''}
                  `}
                  whileHover={{ x: 4 }}
                >
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium ${item.danger ? 'text-[#FF3B30]' : 'text-[var(--color-text)]'}`}>
                      {item.label}
                    </p>
                    <p className="text-sm text-[var(--color-text-muted)]">{item.description}</p>
                  </div>
                  {item.toggle ? (
                    <button
                      onClick={() => handleToggle(item.id)}
                      className={`
                        w-12 h-7 rounded-full transition-colors relative
                        ${toggleStates[item.id] ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'}
                      `}
                    >
                      <motion.div
                        className="w-5 h-5 bg-white rounded-full shadow absolute top-1"
                        animate={{ left: toggleStates[item.id] ? 'calc(100% - 24px)' : '4px' }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    </button>
                  ) : item.danger ? (
                    <Trash2 className="w-5 h-5 text-[#FF3B30]" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)]" />
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        );
      })}

      {/* Help & About */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card overflow-hidden"
      >
        <div className="p-4 border-b border-[var(--color-border-light)] bg-[var(--color-bg)]">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[var(--color-text-muted)]" />
            <h3 className="font-semibold text-[var(--color-text)]">帮助与关于</h3>
          </div>
        </div>
        <div>
          {[
            { label: '帮助中心', description: '常见问题与使用指南' },
            { label: '意见反馈', description: '告诉我们如何改进' },
            { label: '隐私政策', description: '了解我们如何保护您的数据' },
            { label: '用户协议', description: '服务条款' },
            { label: '关于我们', description: '版本 1.0.0' },
          ].map((item, index, arr) => (
            <motion.div
              key={item.label}
              className={`
                flex items-center gap-4 p-4 cursor-pointer transition-colors
                hover:bg-[var(--color-bg)]
                ${index < arr.length - 1 ? 'border-b border-[var(--color-border-light)]' : ''}
              `}
              whileHover={{ x: 4 }}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[var(--color-text)]">{item.label}</p>
                <p className="text-sm text-[var(--color-text-muted)]">{item.description}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)]" />
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Logout Button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="w-full btn btn-secondary text-[#FF3B30] border-[#FF3B30]/30 hover:bg-[#FF3B30]/10"
      >
        <LogOut className="w-5 h-5" />
        退出登录
      </motion.button>

      {/* Version Info */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-center text-sm text-[var(--color-text-muted)]"
      >
        健康AI助手 v1.0.0 · 用心守护每一天
      </motion.p>
    </div>
  );
}

