'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Home,
  BookHeart,
  Pill,
  Brain,
  Moon,
  Dumbbell,
  Users,
  Stethoscope,
  MapPin,
  AlertTriangle,
  Settings,
  ChevronLeft,
  ChevronRight,
  Heart,
  FileText,
} from 'lucide-react';
import { useState } from 'react';

const menuItems = [
  {
    title: '首页',
    icon: Home,
    href: '/',
    color: '#2D9D78',
  },
  {
    title: '健康日记',
    icon: BookHeart,
    href: '/diary',
    color: '#4A90A4',
    description: '记录症状、发现规律',
  },
  {
    title: '用药管家',
    icon: Pill,
    href: '/medication',
    color: '#E8846C',
    description: '药物管理、用药提醒',
  },
  {
    title: '心理助手',
    icon: Brain,
    href: '/mental',
    color: '#9B8EC5',
    description: '情绪记录、心理疏导',
  },
  {
    title: '睡眠优化',
    icon: Moon,
    href: '/sleep',
    color: '#5A6B72',
    description: '睡眠追踪、改善建议',
  },
  {
    title: '康复指导',
    icon: Dumbbell,
    href: '/rehab',
    color: '#F5A623',
    description: '康复运动、进度追踪',
  },
  {
    title: '家人关爱',
    icon: Users,
    href: '/family',
    color: '#D4A5A5',
    description: '远程照护、健康监测',
  },
  {
    title: '康复随访',
    icon: Stethoscope,
    href: '/followup',
    color: '#4DB896',
    description: '术后随访、风险评估',
  },
  {
    title: '就医助手',
    icon: MapPin,
    href: '/medical',
    color: '#6BADC0',
    description: '就医流程、材料准备',
  },
  {
    title: '急救指南',
    icon: AlertTriangle,
    href: '/emergency',
    color: '#FF3B30',
    description: '急救指导、紧急处理',
  },
  {
    title: '我的报告',
    icon: FileText,
    href: '/reports',
    color: '#9B8EC5',
    description: '查看、导出历史报告',
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen bg-[var(--color-bg-card)] border-r border-[var(--color-border-light)] z-50 flex flex-col"
    >
      {/* Logo */}
      <div className="h-20 flex items-center px-6 border-b border-[var(--color-border-light)]">
        <motion.div
          className="flex items-center gap-3"
          animate={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
        >
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
            <Heart className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
            >
              <h1 className="text-lg font-bold text-[var(--color-text)]">健康AI助手</h1>
              <p className="text-xs text-[var(--color-text-muted)]">全方位健康管理</p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        <ul className="space-y-1">
          {menuItems.map((item, index) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            
            return (
              <motion.li
                key={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <Link href={item.href}>
                  <motion.div
                    className={`
                      relative flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer
                      transition-all duration-200
                      ${isActive 
                        ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' 
                        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-border-light)] hover:text-[var(--color-text)]'
                      }
                    `}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    )}
                    <div
                      className={`
                        w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0
                        transition-all duration-200
                        ${isActive ? '' : 'bg-[var(--color-border-light)]'}
                      `}
                      style={isActive ? { backgroundColor: `${item.color}20` } : {}}
                    >
                      <Icon
                        className="w-5 h-5"
                        style={{ color: isActive ? item.color : 'inherit' }}
                      />
                    </div>
                    {!collapsed && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex-1 min-w-0"
                      >
                        <p className="font-medium text-sm truncate">{item.title}</p>
                        {item.description && (
                          <p className="text-xs text-[var(--color-text-muted)] truncate">
                            {item.description}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </nav>

      {/* Settings & Collapse */}
      <div className="p-3 border-t border-[var(--color-border-light)]">
        <Link href="/settings">
          <motion.div
            className={`
              flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer
              text-[var(--color-text-secondary)] hover:bg-[var(--color-border-light)] hover:text-[var(--color-text)]
              transition-all duration-200
            `}
            whileHover={{ x: 4 }}
          >
            <div className="w-9 h-9 rounded-lg bg-[var(--color-border-light)] flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            {!collapsed && <span className="font-medium text-sm">设置</span>}
          </motion.div>
        </Link>
        
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2 rounded-lg
            text-[var(--color-text-muted)] hover:bg-[var(--color-border-light)] hover:text-[var(--color-text)]
            transition-all duration-200"
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm">收起菜单</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}

