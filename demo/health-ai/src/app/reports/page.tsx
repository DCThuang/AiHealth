'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Download,
  Trash2,
  Search,
  Filter,
  Calendar,
  Loader2,
  X,
  Eye,
  ChevronRight,
  Pill,
  BookHeart,
  Brain,
  Moon,
  Dumbbell,
  Users,
  Stethoscope,
  Briefcase,
  AlertTriangle,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { exportToPdf, reportTypeNames } from '@/lib/pdf-export';

interface Report {
  _id: string;
  type: string;
  title: string;
  content: string;
  context?: Record<string, unknown>;
  aiProvider?: string;
  createdAt: string;
}

// 报告类型图标映射
const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  diary: BookHeart,
  medication: Pill,
  mental: Brain,
  sleep: Moon,
  rehab: Dumbbell,
  family: Users,
  followup: Stethoscope,
  medical: Briefcase,
  emergency: AlertTriangle,
  general: FileText,
};

// 报告类型颜色映射
const typeColors: Record<string, string> = {
  diary: '#4DB896',
  medication: '#E8846C',
  mental: '#9B8EC5',
  sleep: '#4A90A4',
  rehab: '#F5A623',
  family: '#FF6B6B',
  followup: '#34C759',
  medical: '#5AC8FA',
  emergency: '#FF3B30',
  general: '#6B7280',
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 加载报告
  const loadReports = useCallback(async () => {
    setIsLoading(true);
    try {
      const typeParam = selectedType !== 'all' ? `&type=${selectedType}` : '';
      const response = await fetch(`/api/reports?limit=100${typeParam}`);
      if (response.ok) {
        const data = await response.json();
        setReports(data.reports || []);
      }
    } catch (error) {
      console.error('Load reports error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedType]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  // 删除报告
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这份报告吗？')) return;
    
    try {
      const response = await fetch(`/api/reports?id=${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setReports(prev => prev.filter(r => r._id !== id));
        if (selectedReport?._id === id) {
          setSelectedReport(null);
        }
        setMessage({ type: 'success', text: '报告已删除' });
      }
    } catch (error) {
      console.error('Delete report error:', error);
      setMessage({ type: 'error', text: '删除失败' });
    }
  };

  // 导出 PDF
  const handleExport = async (report: Report) => {
    setIsExporting(true);
    try {
      await exportToPdf({
        title: report.title,
        content: report.content,
        type: report.type,
        date: new Date(report.createdAt),
        provider: report.aiProvider || 'AI',
      });
      setMessage({ type: 'success', text: 'PDF 已下载' });
    } catch (error) {
      console.error('Export PDF error:', error);
      setMessage({ type: 'error', text: 'PDF 导出失败' });
    } finally {
      setIsExporting(false);
    }
  };

  // 批量导出
  const handleExportAll = async () => {
    if (filteredReports.length === 0) return;
    
    setIsExporting(true);
    setMessage({ type: 'success', text: `正在导出 ${filteredReports.length} 份报告...` });
    
    for (const report of filteredReports) {
      try {
        await exportToPdf({
          title: report.title,
          content: report.content,
          type: report.type,
          date: new Date(report.createdAt),
          provider: report.aiProvider || 'AI',
        });
        // 小延迟避免浏览器阻止多次下载
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error('Export error:', error);
      }
    }
    
    setIsExporting(false);
    setMessage({ type: 'success', text: `已导出 ${filteredReports.length} 份报告` });
  };

  // 过滤报告
  const filteredReports = reports.filter(report => {
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        report.title.toLowerCase().includes(search) ||
        report.content.toLowerCase().includes(search)
      );
    }
    return true;
  });

  // 获取类型统计
  const typeStats = reports.reduce((acc, report) => {
    acc[report.type] = (acc[report.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // 自动清除消息
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] p-6 lg:p-8">
      {/* Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 right-6 z-50 px-6 py-3 rounded-xl shadow-lg ${
              message.type === 'success' 
                ? 'bg-emerald-500 text-white' 
                : 'bg-red-500 text-white'
            }`}
          >
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary)]/10 flex items-center justify-center">
            <FileText className="w-7 h-7 text-[var(--color-primary)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">我的报告</h1>
            <p className="text-[var(--color-text-secondary)]">
              共 {reports.length} 份报告
            </p>
          </div>
        </div>
        <button
          onClick={handleExportAll}
          disabled={isExporting || filteredReports.length === 0}
          className="btn btn-primary"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              导出中...
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              全部导出
            </>
          )}
        </button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card-flat p-4 mb-6"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder="搜索报告..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-12 w-full"
            />
          </div>
          
          {/* Type Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                selectedType === 'all'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10'
              }`}
            >
              全部 ({reports.length})
            </button>
            {Object.entries(typeStats).map(([type, count]) => {
              const Icon = typeIcons[type] || FileText;
              return (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                    selectedType === type
                      ? 'text-white'
                      : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10'
                  }`}
                  style={selectedType === type ? { backgroundColor: typeColors[type] } : undefined}
                >
                  <Icon className="w-4 h-4" />
                  {reportTypeNames[type] || type} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <div className="flex gap-6">
        {/* Report List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex-1"
        >
          {isLoading ? (
            <div className="card p-12 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--color-primary)]" />
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="card p-12 text-center">
              <FileText className="w-16 h-16 mx-auto mb-4 text-[var(--color-text-muted)] opacity-50" />
              <p className="text-[var(--color-text-secondary)]">
                {searchTerm ? '没有找到匹配的报告' : '暂无保存的报告'}
              </p>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                在各功能模块中使用 AI 分析后可以保存报告
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReports.map((report, index) => {
                const Icon = typeIcons[report.type] || FileText;
                const color = typeColors[report.type] || '#6B7280';
                const isSelected = selectedReport?._id === report._id;
                
                return (
                  <motion.div
                    key={report._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`card p-4 cursor-pointer transition-all ${
                      isSelected ? 'ring-2 ring-[var(--color-primary)]' : ''
                    }`}
                    onClick={() => setSelectedReport(report)}
                  >
                    <div className="flex items-start gap-4">
                      <div 
                        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${color}20` }}
                      >
                        <Icon className="w-6 h-6" style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-[var(--color-text)] line-clamp-1">
                              {report.title}
                            </h3>
                            <div className="flex items-center gap-3 mt-1">
                              <span 
                                className="px-2 py-0.5 rounded-full text-xs text-white"
                                style={{ backgroundColor: color }}
                              >
                                {reportTypeNames[report.type] || report.type}
                              </span>
                              <span className="text-xs text-[var(--color-text-muted)] flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(report.createdAt).toLocaleDateString('zh-CN')}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleExport(report);
                              }}
                              disabled={isExporting}
                              className="btn btn-ghost p-2"
                              title="导出 PDF"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(report._id);
                              }}
                              className="btn btn-ghost p-2 text-red-500 hover:bg-red-50"
                              title="删除"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-[var(--color-text-muted)] mt-2 line-clamp-2">
                          {report.content.replace(/[#*`]/g, '').substring(0, 150)}...
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Report Preview */}
        <AnimatePresence>
          {selectedReport && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-[500px] flex-shrink-0 hidden lg:block"
            >
              <div className="card sticky top-6">
                <div className="p-6 border-b border-[var(--color-border-light)]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h2 className="text-lg font-semibold text-[var(--color-text)] line-clamp-2">
                        {selectedReport.title}
                      </h2>
                      <div className="flex items-center gap-3 mt-2">
                        <span 
                          className="px-2 py-0.5 rounded-full text-xs text-white"
                          style={{ backgroundColor: typeColors[selectedReport.type] }}
                        >
                          {reportTypeNames[selectedReport.type] || selectedReport.type}
                        </span>
                        <span className="text-sm text-[var(--color-text-muted)]">
                          {new Date(selectedReport.createdAt).toLocaleString('zh-CN')}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedReport(null)}
                      className="btn btn-ghost p-2"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="p-6 max-h-[60vh] overflow-y-auto">
                  <div className="markdown-content">
                    <ReactMarkdown>{selectedReport.content}</ReactMarkdown>
                  </div>
                </div>
                <div className="p-4 border-t border-[var(--color-border-light)] bg-[var(--color-bg)]">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleExport(selectedReport)}
                      disabled={isExporting}
                      className="btn btn-primary flex-1"
                    >
                      {isExporting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          导出中...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          导出 PDF
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(selectedReport._id)}
                      className="btn btn-secondary text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

