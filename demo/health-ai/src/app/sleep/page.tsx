'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Moon,
  Sun,
  Clock,
  TrendingUp,
  Coffee,
  Wine,
  Dumbbell,
  Smartphone,
  ThermometerSun,
  Volume2,
  Lightbulb,
  Save,
  Sparkles,
  Loader2,
  X,
  ChevronRight,
  AlertCircle,
  Download,
  RefreshCw,
  FileText,
  Calendar,
} from 'lucide-react';

interface SleepLog {
  _id: string;
  date: string;
  bedtime: string;
  wakeTime: string;
  totalHours: number;
  quality: number;
  latency: number;
  awakenings: number;
  morningFeeling: number;
  factors: {
    caffeine: boolean;
    alcohol: boolean;
    exercise: boolean;
    screenTime: boolean;
    stress: boolean;
    lateNightEating: boolean;
  };
  environment: {
    temperature: string;
    noise: string;
    light: string;
  };
  notes?: string;
}

const sleepFactors = [
  { key: 'caffeine', label: '咖啡因', icon: Coffee, color: '#8B4513' },
  { key: 'alcohol', label: '饮酒', icon: Wine, color: '#722F37' },
  { key: 'exercise', label: '运动', icon: Dumbbell, color: '#4DB896' },
  { key: 'screenTime', label: '电子屏幕', icon: Smartphone, color: '#4A90A4' },
  { key: 'stress', label: '压力', icon: ThermometerSun, color: '#FF9500' },
  { key: 'lateNightEating', label: '宵夜', icon: Moon, color: '#E8846C' },
];

const environmentOptions = {
  temperature: ['偏冷', '适宜', '偏热'],
  noise: ['安静', '轻微噪音', '嘈杂'],
  light: ['全黑', '微光', '较亮'],
};

export default function SleepPage() {
  // 表单状态
  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState(7);
  const [latency, setLatency] = useState(15);
  const [awakenings, setAwakenings] = useState(0);
  const [morningFeeling, setMorningFeeling] = useState(7);
  const [factors, setFactors] = useState({
    caffeine: false,
    alcohol: false,
    exercise: false,
    screenTime: false,
    stress: false,
    lateNightEating: false,
  });
  const [environment, setEnvironment] = useState({
    temperature: '适宜',
    noise: '安静',
    light: '全黑',
  });
  const [notes, setNotes] = useState('');
  
  // API状态
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recentLogs, setRecentLogs] = useState<SleepLog[]>([]);
  const [aiInsights, setAiInsights] = useState('');
  const [showInsightModal, setShowInsightModal] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // 计算睡眠时长
  const calculateSleepHours = () => {
    const [bedH, bedM] = bedtime.split(':').map(Number);
    const [wakeH, wakeM] = wakeTime.split(':').map(Number);
    
    let hours = wakeH - bedH;
    let mins = wakeM - bedM;
    
    if (hours < 0) hours += 24;
    if (mins < 0) {
      hours -= 1;
      mins += 60;
    }
    
    return Math.round((hours + mins / 60) * 10) / 10;
  };
  
  const totalHours = calculateSleepHours();
  
  // 加载历史记录
  const loadRecentLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/sleep?limit=7&days=30');
      if (response.ok) {
        const data = await response.json();
        setRecentLogs(data.logs);
      }
    } catch (error) {
      console.error('Failed to load sleep logs:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    loadRecentLogs();
  }, [loadRecentLogs]);
  
  // 切换因素
  const toggleFactor = (key: string) => {
    setFactors(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  };
  
  // 保存记录
  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/sleep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bedtime,
          wakeTime,
          totalHours,
          quality,
          latency,
          awakenings,
          morningFeeling,
          factors,
          environment,
          notes,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: data.message || '睡眠记录已保存！' });
        loadRecentLogs();
      } else {
        setMessage({ type: 'error', text: data.error || '保存失败' });
      }
    } catch (error) {
      console.error('Save error:', error);
      setMessage({ type: 'error', text: '保存失败，请稍后重试' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // AI分析
  const handleAiAnalysis = async () => {
    setIsAnalyzing(true);
    setShowInsightModal(true);
    setAiInsights('');
    
    try {
      const selectedFactors = Object.entries(factors)
        .filter(([, v]) => v)
        .map(([k]) => sleepFactors.find(f => f.key === k)?.label)
        .filter(Boolean);
      
      const context = `
用户睡眠数据：
- 就寝时间：${bedtime}
- 起床时间：${wakeTime}
- 总睡眠时长：${totalHours}小时
- 睡眠质量评分：${quality}/10
- 入睡时间：约${latency}分钟
- 夜间醒来次数：${awakenings}次
- 早晨感觉评分：${morningFeeling}/10
- 影响因素：${selectedFactors.length > 0 ? selectedFactors.join('、') : '无'}
- 睡眠环境：温度${environment.temperature}、噪音${environment.noise}、光线${environment.light}
- 备注：${notes || '无'}

最近睡眠记录摘要：
${recentLogs.slice(0, 7).map(log => {
  const date = new Date(log.date).toLocaleDateString('zh-CN');
  return `- ${date}: ${log.totalHours}小时, 质量${log.quality}/10, 早晨感觉${log.morningFeeling}/10`;
}).join('\n') || '暂无历史记录'}

请分析用户的睡眠模式，找出可能影响睡眠质量的因素，并提供具体的改善建议。
      `.trim();
      
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '请分析我的睡眠状况，找出可能的问题并给出改善建议。',
          context,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setAiInsights(data.response);
      } else {
        setAiInsights(data.error || 'AI分析失败，请稍后重试。');
      }
    } catch (error) {
      console.error('AI analysis error:', error);
      setAiInsights('AI分析服务暂时不可用，请稍后重试。');
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  // 下载报告
  const handleDownload = () => {
    const content = `
睡眠分析报告
生成时间：${new Date().toLocaleString('zh-CN')}
=====================================

${aiInsights}

=====================================
免责声明：此报告由AI生成，仅供参考。
    `.trim();
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `睡眠分析报告_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const getQualityColor = (value: number) => {
    if (value >= 8) return '#34C759';
    if (value >= 6) return '#F5A623';
    if (value >= 4) return '#FF9500';
    return '#FF3B30';
  };
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#5A6B72]/10 flex items-center justify-center">
            <Moon className="w-7 h-7 text-[#5A6B72]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">睡眠优化</h1>
            <p className="text-[var(--color-text-secondary)]">追踪睡眠质量，AI分析改善建议</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-secondary">
            <Calendar className="w-5 h-5" />
            睡眠日历
          </button>
          <button
            className="btn btn-primary"
            onClick={handleAiAnalysis}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            AI睡眠分析
          </button>
        </div>
      </motion.div>
      
      {/* Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl ${
              message.type === 'success'
                ? 'bg-green-500/10 border border-green-500/20 text-green-600'
                : 'bg-red-500/10 border border-red-500/20 text-red-600'
            }`}
          >
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Sleep Time */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">睡眠时间</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] mb-2">
                  <Moon className="w-4 h-4" />
                  就寝时间
                </label>
                <input
                  type="time"
                  value={bedtime}
                  onChange={(e) => setBedtime(e.target.value)}
                  className="input text-xl font-semibold"
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] mb-2">
                  <Sun className="w-4 h-4" />
                  起床时间
                </label>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  className="input text-xl font-semibold"
                />
              </div>
            </div>
            <div className="mt-4 p-4 rounded-xl bg-[var(--color-bg)] text-center">
              <p className="text-sm text-[var(--color-text-muted)]">总睡眠时长</p>
              <p className="text-3xl font-bold" style={{ color: getQualityColor(totalHours >= 7 ? 8 : totalHours >= 6 ? 6 : 4) }}>
                {totalHours} 小时
              </p>
            </div>
          </motion.div>

          {/* Sleep Quality */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">睡眠质量</h2>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-[var(--color-text-secondary)]">睡眠质量评分</label>
                  <span className="font-semibold" style={{ color: getQualityColor(quality) }}>{quality}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none bg-[var(--color-border)] cursor-pointer"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-[var(--color-text-secondary)]">早晨感觉</label>
                  <span className="font-semibold" style={{ color: getQualityColor(morningFeeling) }}>{morningFeeling}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={morningFeeling}
                  onChange={(e) => setMorningFeeling(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none bg-[var(--color-border)] cursor-pointer"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">入睡时间（分钟）</label>
                  <input
                    type="number"
                    min="0"
                    value={latency}
                    onChange={(e) => setLatency(Number(e.target.value))}
                    className="input"
                  />
                </div>
                <div>
                  <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">夜间醒来次数</label>
                  <input
                    type="number"
                    min="0"
                    value={awakenings}
                    onChange={(e) => setAwakenings(Number(e.target.value))}
                    className="input"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Factors */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">影响因素（今日是否有）</h2>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {sleepFactors.map((factor) => {
                const Icon = factor.icon;
                const isSelected = factors[factor.key as keyof typeof factors];
                return (
                  <motion.button
                    key={factor.key}
                    onClick={() => toggleFactor(factor.key)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all ${
                      isSelected ? 'ring-2 ring-offset-2' : 'hover:bg-[var(--color-bg)]'
                    }`}
                    style={{
                      backgroundColor: isSelected ? `${factor.color}15` : undefined,
                      ringColor: isSelected ? factor.color : undefined,
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon className="w-6 h-6" style={{ color: isSelected ? factor.color : 'var(--color-text-muted)' }} />
                    <span className={`text-xs ${isSelected ? 'font-medium' : 'text-[var(--color-text-muted)]'}`}
                      style={{ color: isSelected ? factor.color : undefined }}>
                      {factor.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Environment */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">睡眠环境</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] mb-2">
                  <ThermometerSun className="w-4 h-4" />
                  温度
                </label>
                <select
                  value={environment.temperature}
                  onChange={(e) => setEnvironment({ ...environment, temperature: e.target.value })}
                  className="input"
                >
                  {environmentOptions.temperature.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] mb-2">
                  <Volume2 className="w-4 h-4" />
                  噪音
                </label>
                <select
                  value={environment.noise}
                  onChange={(e) => setEnvironment({ ...environment, noise: e.target.value })}
                  className="input"
                >
                  {environmentOptions.noise.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] mb-2">
                  <Lightbulb className="w-4 h-4" />
                  光线
                </label>
                <select
                  value={environment.light}
                  onChange={(e) => setEnvironment({ ...environment, light: e.target.value })}
                  className="input"
                >
                  {environmentOptions.light.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>

          {/* Notes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">备注</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="记录其他影响睡眠的因素..."
              className="input min-h-[100px] resize-none"
            />
          </motion.div>

          {/* Save Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="btn btn-primary w-full py-4 text-lg"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {isSaving ? '保存中...' : '保存睡眠记录'}
          </motion.button>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* AI Analysis Button */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
          >
            <motion.button
              onClick={handleAiAnalysis}
              disabled={isAnalyzing}
              className="w-full card p-6 hover:shadow-lg transition-shadow group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-[var(--color-text)] group-hover:text-[var(--color-primary)] transition-colors">
                    AI 睡眠分析
                  </h3>
                  <p className="text-sm text-[var(--color-text-muted)]">分析睡眠模式，获取改善建议</p>
                </div>
                <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)] group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.button>
          </motion.div>

          {/* Weekly Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-[var(--color-text)]">近期睡眠</h2>
              <TrendingUp className="w-5 h-5 text-[var(--color-text-muted)]" />
            </div>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)]" />
              </div>
            ) : recentLogs.length === 0 ? (
              <div className="text-center py-8 text-[var(--color-text-muted)]">
                <Moon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>暂无睡眠记录</p>
              </div>
            ) : (
              <>
                <div className="flex items-end justify-between h-32 gap-2">
                  {recentLogs.slice(0, 7).reverse().map((log, index) => (
                    <div key={log._id} className="flex flex-col items-center gap-1 flex-1">
                      <motion.div
                        className="w-full rounded-t-lg"
                        style={{
                          height: `${(log.totalHours / 12) * 100}%`,
                          backgroundColor: getQualityColor(log.quality),
                        }}
                        initial={{ height: 0 }}
                        animate={{ height: `${(log.totalHours / 12) * 100}%` }}
                        transition={{ delay: 0.3 + index * 0.05 }}
                      />
                      <span className="text-xs text-[var(--color-text-muted)]">{formatDate(log.date)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-[var(--color-text-muted)]">平均睡眠</span>
                  <span className="font-semibold text-[var(--color-text)]">
                    {(recentLogs.reduce((a, b) => a + b.totalHours, 0) / recentLogs.length).toFixed(1)}小时
                  </span>
                </div>
              </>
            )}
          </motion.div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6 bg-gradient-to-br from-indigo-500/10 to-purple-500/10"
          >
            <h3 className="font-semibold text-[var(--color-text)] mb-3">睡眠小贴士</h3>
            <ul className="space-y-2 text-sm text-[var(--color-text-secondary)]">
              <li className="flex items-start gap-2">
                <span className="text-indigo-500">•</span>
                保持规律的作息时间
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500">•</span>
                睡前1小时避免电子屏幕
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500">•</span>
                下午3点后避免咖啡因
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-500">•</span>
                保持卧室凉爽、安静、黑暗
              </li>
            </ul>
          </motion.div>
        </div>
      </div>

      {/* AI Insight Modal */}
      <AnimatePresence>
        {showInsightModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowInsightModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[var(--color-bg-card)] rounded-3xl max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-[var(--color-border-light)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
                    <Moon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">AI 睡眠分析</h2>
                    <p className="text-sm text-[var(--color-text-muted)]">基于您的睡眠数据生成</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowInsightModal(false)}
                  className="w-8 h-8 rounded-lg hover:bg-[var(--color-bg)] flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-[var(--color-text-muted)]" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[50vh]">
                {isAnalyzing ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-10 h-10 animate-spin text-[var(--color-primary)] mb-4" />
                    <p className="text-[var(--color-text-secondary)]">AI正在分析您的睡眠数据...</p>
                  </div>
                ) : (
                  <div className="prose prose-sm max-w-none text-[var(--color-text-secondary)]">
                    <div className="whitespace-pre-wrap">{aiInsights}</div>
                  </div>
                )}
              </div>
              <div className="p-4 border-t border-[var(--color-border-light)] bg-[var(--color-bg)]">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    AI分析仅供参考
                  </p>
                  {!isAnalyzing && aiInsights && (
                    <div className="flex items-center gap-2">
                      <button onClick={handleDownload} className="btn btn-secondary py-2 px-4 text-sm">
                        <Download className="w-4 h-4" />
                        下载
                      </button>
                      <button onClick={handleAiAnalysis} className="btn btn-primary py-2 px-4 text-sm">
                        <RefreshCw className="w-4 h-4" />
                        重新生成
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
