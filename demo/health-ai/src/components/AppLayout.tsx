'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

// 不需要认证的页面
const publicPages = ['/login', '/register'];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  
  const isPublicPage = publicPages.includes(pathname);
  
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated && !isPublicPage) {
        router.push('/login');
      } else if (isAuthenticated && isPublicPage) {
        router.push('/');
      }
    }
  }, [isAuthenticated, isLoading, isPublicPage, router]);
  
  // 加载状态
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center animate-pulse">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <p className="text-white/60">加载中...</p>
        </div>
      </div>
    );
  }
  
  // 公开页面（登录/注册）不显示侧边栏
  if (isPublicPage) {
    return <>{children}</>;
  }
  
  // 未认证但不是公开页面时不渲染（会被redirect）
  if (!isAuthenticated) {
    return null;
  }
  
  // 需要认证的页面显示完整布局
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-[280px] transition-all duration-300">
        <Header />
        <main className="p-8 gradient-mesh min-h-[calc(100vh-80px)]">
          {children}
        </main>
      </div>
    </div>
  );
}

