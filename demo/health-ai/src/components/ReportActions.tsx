'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Save, 
  Download, 
  Loader2, 
  CheckCircle2, 
  X,
  FileText,
  Calendar,
  Trash2,
  Eye,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

// 报告类型映射
const reportTypeNames: Record<string, string> = {
  diary: '健康日记',
  medication: '用药分析',
  mental: '心理咨询',
  sleep: '睡眠分析',
  rehab: '康复指导',
  family: '家人关爱',
  followup: '康复随访',
  medical: '就医助手',
  emergency: '急救指南',
  general: '健康报告',
};

interface SavedReport {
  _id: string;
  type: string;
  title: string;
  content: string;
  createdAt: string;
  aiProvider?: string;
}

interface ReportActionsProps {
  type: string;
  title: string;
  content: string;
  context?: Record<string, unknown>;
  aiProvider?: string;
  aiModel?: string;
  onSaved?: () => void;
}

// PDF 导出函数
async function exportToPDF(element: HTMLElement, filename: string) {
  // 动态导入 html2pdf.js (仅在客户端)
  const html2pdf = (await import('html2pdf.js')).default;
  
  const opt = {
    margin: [10, 10, 10, 10],
    filename: `${filename}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { 
      scale: 2, 
      useCORS: true,
      letterRendering: true,
    },
    jsPDF: { 
      unit: 'mm', 
      format: 'a4', 
      orientation: 'portrait' 
    },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  };
  
  return html2pdf().set(opt).from(element).save();
}

export default function ReportActions({ 
  type, 
  title, 
  content, 
  context = {},
  aiProvider = 'AI',
  aiModel,
  onSaved,
}: ReportActionsProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [selectedReport, setSelectedReport] = useState<SavedReport | null>(null);
  
  const contentRef = useRef<HTMLDivElement>(null);

  // 保存报告
  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          title,
          content,
          context,
          aiProvider,
          aiModel,
        }),
      });
      
      if (response.ok) {
        setSaveSuccess(true);
        onSaved?.();
        // 3秒后重置状态
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Save report error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 导出当前内容为 PDF
  const handleExport = async () => {
    if (!contentRef.current) return;
    
    setIsExporting(true);
    
    try {
      const timestamp = new Date().toLocaleDateString('zh-CN').replace(/\//g, '-');
      const filename = `${reportTypeNames[type] || '健康报告'}_${timestamp}`;
      await exportToPDF(contentRef.current, filename);
    } catch (error) {
      console.error('Export PDF error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // 加载历史报告
  const loadHistory = async () => {
    setIsLoadingHistory(true);
    
    try {
      const response = await fetch(`/api/reports?type=${type}&limit=20`);
      if (response.ok) {
        const data = await response.json();
        setSavedReports(data.reports || []);
      }
    } catch (error) {
      console.error('Load history error:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // 删除报告
  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/reports?id=${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setSavedReports(prev => prev.filter(r => r._id !== id));
        if (selectedReport?._id === id) {
          setSelectedReport(null);
        }
      }
    } catch (error) {
      console.error('Delete report error:', error);
    }
  };

  // 导出已保存的报告为 PDF
  const handleExportSaved = async (report: SavedReport) => {
    setIsExporting(true);
    
    try {
      // 创建临时元素
      const tempDiv = document.createElement('div');
      tempDiv.className = 'pdf-export-content';
      tempDiv.innerHTML = `
        <div style="padding: 40px; font-family: 'Noto Sans SC', sans-serif; max-width: 800px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2D9D78; padding-bottom: 20px;">
            <h1 style="color: #1A2E35; font-size: 24px; margin: 0;">${report.title}</h1>
            <p style="color: #5A6B72; font-size: 14px; margin-top: 10px;">
              ${reportTypeNames[report.type] || '健康报告'} | ${new Date(report.createdAt).toLocaleString('zh-CN')}
            </p>
          </div>
          <div class="markdown-content" style="line-height: 1.8; color: #1A2E35;">
            ${report.content}
          </div>
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #E2E8E6; text-align: center;">
            <p style="color: #8A9BA3; font-size: 12px;">
              由 AI 健康助手生成 | ${report.aiProvider || 'AI'}
            </p>
          </div>
        </div>
      `;
      
      document.body.appendChild(tempDiv);
      
      const timestamp = new Date(report.createdAt).toLocaleDateString('zh-CN').replace(/\//g, '-');
      const filename = `${reportTypeNames[report.type] || '健康报告'}_${timestamp}`;
      await exportToPDF(tempDiv, filename);
      
      document.body.removeChild(tempDiv);
    } catch (error) {
      console.error('Export saved report error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    if (showHistory) {
      loadHistory();
    }
  }, [showHistory, type]);

  return (
    <>
      {/* 操作按钮 */}
      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[var(--color-border-light)]">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="btn btn-primary flex-1"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              保存中...
            </>
          ) : saveSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              已保存
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              保存报告
            </>
          )}
        </button>
        
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="btn btn-secondary flex-1"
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
          onClick={() => setShowHistory(true)}
          className="btn btn-ghost"
        >
          <FileText className="w-4 h-4" />
        </button>
      </div>

      {/* 用于 PDF 导出的隐藏内容 */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <div ref={contentRef} style={{ 
          padding: '40px', 
          fontFamily: "'Noto Sans SC', sans-serif",
          maxWidth: '800px',
          backgroundColor: 'white',
        }}>
          <div style={{ 
            textAlign: 'center', 
            marginBottom: '30px', 
            borderBottom: '2px solid #2D9D78', 
            paddingBottom: '20px' 
          }}>
            <h1 style={{ color: '#1A2E35', fontSize: '24px', margin: 0 }}>{title}</h1>
            <p style={{ color: '#5A6B72', fontSize: '14px', marginTop: '10px' }}>
              {reportTypeNames[type] || '健康报告'} | {new Date().toLocaleString('zh-CN')}
            </p>
          </div>
          <div className="markdown-content" style={{ lineHeight: '1.8', color: '#1A2E35' }}>
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
          <div style={{ 
            marginTop: '40px', 
            paddingTop: '20px', 
            borderTop: '1px solid #E2E8E6', 
            textAlign: 'center' 
          }}>
            <p style={{ color: '#8A9BA3', fontSize: '12px' }}>
              由 AI 健康助手生成 | {aiProvider}
            </p>
          </div>
        </div>
      </div>

      {/* 历史报告弹窗 */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => {
              setShowHistory(false);
              setSelectedReport(null);
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[var(--color-bg-card)] rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-[var(--color-border-light)] flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-[var(--color-text)]">
                    历史报告
                  </h2>
                  <p className="text-sm text-[var(--color-text-muted)] mt-1">
                    {reportTypeNames[type] || '健康报告'} - 共 {savedReports.length} 份
                  </p>
                </div>
                <button
                  className="btn btn-ghost p-2"
                  onClick={() => {
                    setShowHistory(false);
                    setSelectedReport(null);
                  }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex h-[60vh]">
                {/* 报告列表 */}
                <div className="w-1/3 border-r border-[var(--color-border-light)] overflow-y-auto">
                  {isLoadingHistory ? (
                    <div className="flex items-center justify-center h-full">
                      <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)]" />
                    </div>
                  ) : savedReports.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)]">
                      <FileText className="w-12 h-12 mb-3 opacity-30" />
                      <p>暂无保存的报告</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--color-border-light)]">
                      {savedReports.map((report) => (
                        <div
                          key={report._id}
                          className={`p-4 cursor-pointer transition-colors hover:bg-[var(--color-bg)] ${
                            selectedReport?._id === report._id ? 'bg-[var(--color-primary)]/5' : ''
                          }`}
                          onClick={() => setSelectedReport(report)}
                        >
                          <h4 className="font-medium text-[var(--color-text)] line-clamp-1">
                            {report.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-2 text-xs text-[var(--color-text-muted)]">
                            <Calendar className="w-3 h-3" />
                            {new Date(report.createdAt).toLocaleString('zh-CN', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* 报告详情 */}
                <div className="flex-1 overflow-y-auto">
                  {selectedReport ? (
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-[var(--color-text)]">
                            {selectedReport.title}
                          </h3>
                          <p className="text-sm text-[var(--color-text-muted)] mt-1">
                            {new Date(selectedReport.createdAt).toLocaleString('zh-CN')}
                            {selectedReport.aiProvider && ` | ${selectedReport.aiProvider}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleExportSaved(selectedReport)}
                            disabled={isExporting}
                            className="btn btn-secondary py-2 px-3"
                          >
                            {isExporting ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <Download className="w-4 h-4" />
                                导出
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('确定要删除这份报告吗？')) {
                                handleDelete(selectedReport._id);
                              }
                            }}
                            className="btn btn-ghost py-2 px-3 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="markdown-content">
                        <ReactMarkdown>{selectedReport.content}</ReactMarkdown>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)]">
                      <Eye className="w-12 h-12 mb-3 opacity-30" />
                      <p>选择一份报告查看详情</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

