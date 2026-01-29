'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Search,
  Sun,
  Moon,
  User,
  ChevronDown,
  LogOut,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function Header() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isDark, setIsDark] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const notifications = [
    { id: 1, title: '用药提醒', message: '该服用降压药了', time: '5分钟前', type: 'medication' },
    { id: 2, title: '健康日记', message: '今天还没有记录，点击填写', time: '2小时前', type: 'diary' },
    { id: 3, title: '家人关爱', message: '妈妈今日血压偏高，请关注', time: '3小时前', type: 'alert' },
  ];

  return (
    <header className="h-20 bg-[var(--color-bg-card)]/80 backdrop-blur-lg border-b border-[var(--color-border-light)] sticky top-0 z-40">
      <div className="h-full px-8 flex items-center justify-between">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder="搜索功能、记录..."
              className="input pl-12 bg-[var(--color-bg)] border-transparent focus:border-[var(--color-primary)] focus:bg-[var(--color-bg-card)]"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <motion.button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-xl bg-[var(--color-bg)] flex items-center justify-center
              text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </motion.button>

          {/* Notifications */}
          <div className="relative">
            <motion.button
              onClick={() => setShowNotifications(!showNotifications)}
              className="w-10 h-10 rounded-xl bg-[var(--color-bg)] flex items-center justify-center
                text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors relative"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--color-danger)] rounded-full
                text-white text-xs flex items-center justify-center font-medium">
                3
              </span>
            </motion.button>

            {/* Notification Dropdown */}
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-14 w-80 bg-[var(--color-bg-card)] rounded-2xl
                    border border-[var(--color-border-light)] shadow-lg overflow-hidden"
                >
                  <div className="p-4 border-b border-[var(--color-border-light)]">
                    <h3 className="font-semibold text-[var(--color-text)]">通知</h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        className="p-4 border-b border-[var(--color-border-light)] last:border-0
                          hover:bg-[var(--color-bg)] transition-colors cursor-pointer"
                        whileHover={{ x: 4 }}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`
                            w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                            ${notification.type === 'medication' ? 'bg-[#E8846C]/10 text-[#E8846C]' : ''}
                            ${notification.type === 'diary' ? 'bg-[#4A90A4]/10 text-[#4A90A4]' : ''}
                            ${notification.type === 'alert' ? 'bg-[#FF3B30]/10 text-[#FF3B30]' : ''}
                          `}>
                            <Bell className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-[var(--color-text)]">
                              {notification.title}
                            </p>
                            <p className="text-sm text-[var(--color-text-secondary)] truncate">
                              {notification.message}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)] mt-1">
                              {notification.time}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="p-3 border-t border-[var(--color-border-light)]">
                    <button className="w-full py-2 text-center text-sm font-medium text-[var(--color-primary)]
                      hover:bg-[var(--color-primary)]/10 rounded-lg transition-colors">
                      查看全部通知
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile */}
          <div className="relative">
            <motion.button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-[var(--color-bg)] transition-colors"
              whileHover={{ scale: 1.02 }}
            >
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="text-left hidden md:block">
                <p className="font-medium text-sm text-[var(--color-text)]">
                  {user?.name || '用户'}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {user?.email || '健康达人'}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-[var(--color-text-muted)] hidden md:block" />
            </motion.button>

            {/* User Menu Dropdown */}
            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-14 w-56 bg-[var(--color-bg-card)] rounded-2xl
                    border border-[var(--color-border-light)] shadow-lg overflow-hidden"
                >
                  <div className="p-4 border-b border-[var(--color-border-light)]">
                    <p className="font-semibold text-[var(--color-text)]">{user?.name}</p>
                    <p className="text-sm text-[var(--color-text-muted)]">{user?.email}</p>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        router.push('/settings');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl
                        text-[var(--color-text-secondary)] hover:bg-[var(--color-bg)] transition-colors"
                    >
                      <Settings className="w-5 h-5" />
                      <span>设置</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl
                        text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>退出登录</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
