'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookHeart,
  Plus,
  Calendar,
  TrendingUp,
  AlertCircle,
  Smile,
  Meh,
  Frown,
  Angry,
  Laugh,
  ThermometerSun,
  Utensils,
  Droplets,
  Activity,
  Wind,
  Save,
  Lightbulb,
  ChevronRight,
  Loader2,
  Sparkles,
  X,
  Download,
  RefreshCw,
  FileText,
  Trash2,
  Clock,
} from 'lucide-react';

const moodIcons = [
  { value: 1, icon: Angry, label: '很差', color: '#FF3B30' },
  { value: 2, icon: Frown, label: '不好', color: '#FF9500' },
  { value: 3, icon: Meh, label: '一般', color: '#F5A623' },
  { value: 4, icon: Smile, label: '不错', color: '#4DB896' },
  { value: 5, icon: Laugh, label: '很好', color: '#34C759' },
];

const commonSymptoms = [
  '头痛', '头晕', '疲劳', '失眠', '焦虑', '胃痛', '腹胀', '恶心',
  '关节痛', '肌肉酸痛', '咳嗽', '鼻塞', '喉咙痛', '发热', '心悸', '气短'
];

const commonTriggers = [
  '压力大', '睡眠不足', '饮食不规律', '天气变化', '运动过度', '久坐',
  '咖啡因', '酒精', '辛辣食物', '乳制品', '过敏原'
];

interface DiaryLog {
  _id: string;
  date: string;
  mood: number;
  symptoms: { name: string; severity: number }[];
  stress: number;
  notes: string;
  triggers: string[];
  sleep: { hours: number; quality: number };
  diet: { water: number; meals: string[] };
}

interface HealthReport {
  _id: string;
  type: string;
  title: string;
  content: string;
  aiProvider: string;
  createdAt: string;
}

export default function DiaryPage() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [stressLevel, setStressLevel] = useState(5);
  const [notes, setNotes] = useState('');
  const [sleepHours, setSleepHours] = useState('7');
  const [waterCups, setWaterCups] = useState('6');
  const [dietRegularity, setDietRegularity] = useState('规律三餐');
  
  // API状态
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [recentLogs, setRecentLogs] = useState<DiaryLog[]>([]);
  const [aiInsights, setAiInsights] = useState<string>('');
  const [aiProvider, setAiProvider] = useState<string>('');
  const [showInsightModal, setShowInsightModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [savedReports, setSavedReports] = useState<HealthReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<HealthReport | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // 加载历史记录
  const loadRecentLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/diary?limit=5');
      if (response.ok) {
        const data = await response.json();
        setRecentLogs(data.logs);
      }
    } catch (error) {
      console.error('Failed to load diary logs:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  // 加载历史报告
  const loadSavedReports = useCallback(async () => {
    try {
      const response = await fetch('/api/reports?type=diary&limit=20');
      if (response.ok) {
        const data = await response.json();
        setSavedReports(data.reports);
      }
    } catch (error) {
      console.error('Failed to load reports:', error);
    }
  }, []);
  
  useEffect(() => {
    loadRecentLogs();
    loadSavedReports();
  }, [loadRecentLogs, loadSavedReports]);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const toggleTrigger = (trigger: string) => {
    setSelectedTriggers(prev =>
      prev.includes(trigger)
        ? prev.filter(t => t !== trigger)
        : [...prev, trigger]
    );
  };
  
  // 保存日记
  const handleSave = async () => {
    if (!selectedMood) {
      setMessage({ type: 'error', text: '请选择您今天的心情' });
      return;
    }
    
    setIsSaving(true);
    setMessage(null);
    
    try {
      const diaryData = {
        mood: selectedMood,
        symptoms: selectedSymptoms.map(name => ({ name, severity: 5 })),
        stress: stressLevel,
        notes,
        triggers: selectedTriggers,
        sleep: {
          hours: parseFloat(sleepHours) || 0,
          quality: Math.ceil(parseFloat(sleepHours) / 2),
        },
        diet: {
          water: parseInt(waterCups) || 0,
          meals: [dietRegularity],
        },
      };
      
      const response = await fetch('/api/diary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(diaryData),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: data.message || '记录保存成功！' });
        loadRecentLogs();
        // 重置表单
        setSelectedMood(null);
        setSelectedSymptoms([]);
        setSelectedTriggers([]);
        setStressLevel(5);
        setNotes('');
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
  
  // 构建分析上下文
  const buildAnalysisContext = () => {
    return `
用户当前健康状态：
- 心情：${selectedMood ? moodIcons.find(m => m.value === selectedMood)?.label : '未选择'}
- 症状：${selectedSymptoms.length > 0 ? selectedSymptoms.join('、') : '无'}
- 压力指数：${stressLevel}/10
- 睡眠时长：${sleepHours}小时
- 饮水量：${waterCups}杯
- 饮食规律：${dietRegularity}
- 可能诱因：${selectedTriggers.length > 0 ? selectedTriggers.join('、') : '无'}
- 备注：${notes || '无'}

最近5天记录摘要：
${recentLogs.slice(0, 5).map(log => {
  const date = new Date(log.date).toLocaleDateString('zh-CN');
  const symptoms = log.symptoms.map(s => s.name).join('、') || '无症状';
  return `- ${date}: 心情${log.mood}/5, 症状: ${symptoms}, 压力${log.stress}/10`;
}).join('\n')}
    `.trim();
  };
  
  // AI分析
  const handleAiAnalysis = async () => {
    setIsAnalyzing(true);
    setShowInsightModal(true);
    setAiInsights('');
    setAiProvider('');
    setSelectedReport(null);
    
    try {
      const context = buildAnalysisContext();
      
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '请根据我的健康状态和历史记录，分析可能的健康规律，并给出针对性的建议。',
          context,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setAiInsights(data.response);
        setAiProvider(data.provider || 'AI');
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
  
  // 保存报告
  const handleSaveReport = async () => {
    if (!aiInsights || isAnalyzing) return;
    
    setIsSavingReport(true);
    
    try {
      const now = new Date();
      const title = `健康分析报告 - ${now.toLocaleDateString('zh-CN')} ${now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
      
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'diary',
          title,
          content: aiInsights,
          aiProvider: aiProvider,
          context: {
            mood: selectedMood,
            symptoms: selectedSymptoms,
            stressLevel,
            sleepHours: parseFloat(sleepHours),
            triggers: selectedTriggers,
            notes,
          },
        }),
      });
      
      if (response.ok) {
        setMessage({ type: 'success', text: '报告已保存！' });
        loadSavedReports();
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.error || '保存失败' });
      }
    } catch (error) {
      console.error('Save report error:', error);
      setMessage({ type: 'error', text: '保存报告失败' });
    } finally {
      setIsSavingReport(false);
    }
  };
  
  // 下载报告
  const handleDownloadReport = (content: string, title: string) => {
    const now = new Date();
    const filename = `${title || '健康报告'}_${now.toISOString().split('T')[0]}.txt`;
    
    const reportContent = `
=====================================
${title || '健康分析报告'}
生成时间：${now.toLocaleString('zh-CN')}
=====================================

${content}

=====================================
免责声明：
此报告由AI生成，仅供参考。
如有健康问题，请咨询专业医生。
=====================================
    `.trim();
    
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setMessage({ type: 'success', text: '报告已下载！' });
  };
  
  // 删除报告
  const handleDeleteReport = async (id: string) => {
    if (!confirm('确定要删除这个报告吗？')) return;
    
    try {
      const response = await fetch(`/api/reports?id=${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setMessage({ type: 'success', text: '报告已删除' });
        loadSavedReports();
        if (selectedReport?._id === id) {
          setSelectedReport(null);
        }
      }
    } catch (error) {
      console.error('Delete report error:', error);
    }
  };
  
  // 查看历史报告
  const handleViewReport = async (report: HealthReport) => {
    setSelectedReport(report);
    setAiInsights(report.content);
    setAiProvider(report.aiProvider);
    setShowInsightModal(true);
  };
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return '今天';
    if (diffDays === 1) return '昨天';
    if (diffDays === 2) return '前天';
    return `${diffDays}天前`;
  };
  
  const formatReportDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
          <div className="w-14 h-14 rounded-2xl bg-[#4A90A4]/10 flex items-center justify-center">
            <BookHeart className="w-7 h-7 text-[#4A90A4]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">健康日记</h1>
            <p className="text-[var(--color-text-secondary)]">记录每日症状，AI分析健康规律</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            className="btn btn-secondary"
            onClick={() => setShowHistoryModal(true)}
          >
            <Calendar className="w-5 h-5" />
            历史报告
            {savedReports.length > 0 && (
              <span className="ml-1 px-2 py-0.5 bg-[var(--color-primary)]/20 text-[var(--color-primary)] rounded-full text-xs">
                {savedReports.length}
              </span>
            )}
          </button>
          <button 
            className="btn btn-primary"
            onClick={handleAiAnalysis}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <TrendingUp className="w-5 h-5" />
            )}
            AI分析报告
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
          {/* Mood Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">今天感觉怎么样？</h2>
            <div className="flex items-center justify-between gap-2">
              {moodIcons.map((mood) => {
                const Icon = mood.icon;
                const isSelected = selectedMood === mood.value;
                return (
                  <motion.button
                    key={mood.value}
                    onClick={() => setSelectedMood(mood.value)}
                    className={`
                      flex-1 flex flex-col items-center gap-2 p-4 rounded-2xl transition-all
                      ${isSelected
                        ? 'ring-2 ring-offset-2'
                        : 'hover:bg-[var(--color-bg)]'
                      }
                    `}
                    style={{
                      backgroundColor: isSelected ? `${mood.color}15` : undefined,
                      ringColor: isSelected ? mood.color : undefined,
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon
                      className="w-10 h-10"
                      style={{ color: isSelected ? mood.color : 'var(--color-text-muted)' }}
                    />
                    <span className={`text-sm font-medium ${isSelected ? '' : 'text-[var(--color-text-muted)]'}`}
                      style={{ color: isSelected ? mood.color : undefined }}
                    >
                      {mood.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Symptoms */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-[var(--color-text)]">今天有什么不适吗？</h2>
              <button className="text-sm text-[var(--color-primary)] hover:underline flex items-center gap-1">
                <Plus className="w-4 h-4" />
                添加自定义
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {commonSymptoms.map((symptom) => {
                const isSelected = selectedSymptoms.includes(symptom);
                return (
                  <motion.button
                    key={symptom}
                    onClick={() => toggleSymptom(symptom)}
                    className={`
                      px-4 py-2 rounded-full text-sm font-medium transition-all
                      ${isSelected
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-border-light)]'
                      }
                    `}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {symptom}
                  </motion.button>
                );
              })}
            </div>
            {selectedSymptoms.length > 0 && (
              <div className="mt-4 p-4 rounded-xl bg-[var(--color-bg)]">
                <p className="text-sm text-[var(--color-text-secondary)] mb-2">已选择症状：</p>
                <div className="flex flex-wrap gap-2">
                  {selectedSymptoms.map((symptom) => (
                    <span key={symptom} className="badge badge-primary">
                      {symptom}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-2">
                <ThermometerSun className="w-5 h-5 text-[#F5A623]" />
                <span className="text-sm text-[var(--color-text-muted)]">压力指数</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={stressLevel}
                onChange={(e) => setStressLevel(Number(e.target.value))}
                className="w-full h-2 rounded-full appearance-none bg-[var(--color-border)] cursor-pointer"
              />
              <div className="flex justify-between mt-1">
                <span className="text-xs text-[var(--color-text-muted)]">低</span>
                <span className="text-sm font-semibold text-[var(--color-text)]">{stressLevel}/10</span>
                <span className="text-xs text-[var(--color-text-muted)]">高</span>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-5 h-5 text-[#4A90A4]" />
                <span className="text-sm text-[var(--color-text-muted)]">睡眠时长</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max="24"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  className="input text-center py-1"
                />
                <span className="text-sm text-[var(--color-text-muted)]">小时</span>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Droplets className="w-5 h-5 text-[#6BADC0]" />
                <span className="text-sm text-[var(--color-text-muted)]">饮水量</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={waterCups}
                  onChange={(e) => setWaterCups(e.target.value)}
                  className="input text-center py-1"
                />
                <span className="text-sm text-[var(--color-text-muted)]">杯</span>
              </div>
            </div>
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Utensils className="w-5 h-5 text-[#E8846C]" />
                <span className="text-sm text-[var(--color-text-muted)]">饮食规律</span>
              </div>
              <select 
                className="input py-2"
                value={dietRegularity}
                onChange={(e) => setDietRegularity(e.target.value)}
              >
                <option>规律三餐</option>
                <option>偶尔不规律</option>
                <option>经常不规律</option>
              </select>
            </div>
          </motion.div>

          {/* Triggers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="card p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Wind className="w-5 h-5 text-[var(--color-text-muted)]" />
              <h2 className="font-semibold text-[var(--color-text)]">可能的诱因</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {commonTriggers.map((trigger) => {
                const isSelected = selectedTriggers.includes(trigger);
                return (
                  <motion.button
                    key={trigger}
                    onClick={() => toggleTrigger(trigger)}
                    className={`
                      px-4 py-2 rounded-full text-sm font-medium transition-all
                      ${isSelected
                        ? 'bg-[#F5A623] text-white'
                        : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-border-light)]'
                      }
                    `}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {trigger}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Notes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">补充说明</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="记录任何您觉得重要的信息..."
              className="input min-h-[120px] resize-none"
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
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {isSaving ? '保存中...' : '保存今日记录'}
          </motion.button>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* AI Quick Analysis Button */}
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
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-[var(--color-text)] group-hover:text-[var(--color-primary)] transition-colors">
                    AI 智能分析
                  </h3>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    基于您的健康数据生成个性化建议
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)] group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.button>
          </motion.div>

          {/* Recent Logs */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-[var(--color-text)]">近期记录</h2>
              <button className="text-sm text-[var(--color-primary)] hover:underline">查看全部</button>
            </div>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)]" />
              </div>
            ) : recentLogs.length === 0 ? (
              <div className="text-center py-8 text-[var(--color-text-muted)]">
                <BookHeart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>暂无记录</p>
                <p className="text-sm">开始记录您的健康状况吧</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentLogs.map((log) => {
                  const moodData = moodIcons.find(m => m.value === log.mood);
                  const MoodIcon = moodData?.icon || Meh;
                  return (
                    <motion.div
                      key={log._id}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-[var(--color-bg)] cursor-pointer transition-colors"
                      whileHover={{ x: 4 }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${moodData?.color}15` }}
                      >
                        <MoodIcon className="w-5 h-5" style={{ color: moodData?.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-[var(--color-text)]">
                          {formatDate(log.date)}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)] truncate">
                          {log.symptoms.length > 0 
                            ? log.symptoms.map(s => s.name).join('、') 
                            : '无不适'}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)]" />
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
          
          {/* Saved Reports Quick Access */}
          {savedReports.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-[var(--color-text)]">已保存报告</h2>
                <button 
                  className="text-sm text-[var(--color-primary)] hover:underline"
                  onClick={() => setShowHistoryModal(true)}
                >
                  查看全部
                </button>
              </div>
              <div className="space-y-2">
                {savedReports.slice(0, 3).map((report) => (
                  <motion.button
                    key={report._id}
                    onClick={() => handleViewReport(report)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-[var(--color-bg)] transition-colors text-left"
                    whileHover={{ x: 4 }}
                  >
                    <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-[var(--color-primary)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[var(--color-text)] truncate">{report.title}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {formatReportDate(report.createdAt)}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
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
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                    <Lightbulb className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">
                      {selectedReport ? selectedReport.title : 'AI 健康分析'}
                    </h2>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      {selectedReport 
                        ? `保存于 ${formatReportDate(selectedReport.createdAt)}`
                        : `由 ${aiProvider || 'AI'} 生成`
                      }
                    </p>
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
                    <p className="text-[var(--color-text-secondary)]">AI正在分析您的健康数据...</p>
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
                    AI分析仅供参考，如有健康问题请咨询专业医生
                  </p>
                  {!isAnalyzing && aiInsights && (
                    <div className="flex items-center gap-2">
                      {!selectedReport && (
                        <button
                          onClick={handleSaveReport}
                          disabled={isSavingReport}
                          className="btn btn-secondary py-2 px-4 text-sm"
                        >
                          {isSavingReport ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                          保存
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadReport(aiInsights, selectedReport?.title || '')}
                        className="btn btn-secondary py-2 px-4 text-sm"
                      >
                        <Download className="w-4 h-4" />
                        下载
                      </button>
                      <button
                        onClick={handleAiAnalysis}
                        className="btn btn-primary py-2 px-4 text-sm"
                      >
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
      
      {/* History Reports Modal */}
      <AnimatePresence>
        {showHistoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowHistoryModal(false)}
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
                  <div className="w-10 h-10 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-[var(--color-primary)]" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">历史报告</h2>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      共 {savedReports.length} 份报告
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="w-8 h-8 rounded-lg hover:bg-[var(--color-bg)] flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-[var(--color-text-muted)]" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {savedReports.length === 0 ? (
                  <div className="text-center py-12 text-[var(--color-text-muted)]">
                    <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>暂无保存的报告</p>
                    <p className="text-sm mt-1">生成AI分析后点击保存按钮</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedReports.map((report) => (
                      <motion.div
                        key={report._id}
                        className="flex items-center gap-4 p-4 rounded-xl bg-[var(--color-bg)] hover:shadow-md transition-shadow"
                        whileHover={{ scale: 1.01 }}
                      >
                        <div className="w-10 h-10 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-5 h-5 text-[var(--color-primary)]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-[var(--color-text)] truncate">{report.title}</p>
                          <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                            <Clock className="w-3 h-3" />
                            {formatReportDate(report.createdAt)}
                            <span className="px-2 py-0.5 bg-[var(--color-border-light)] rounded">
                              {report.aiProvider}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              handleViewReport(report);
                              setShowHistoryModal(false);
                            }}
                            className="btn btn-ghost p-2"
                            title="查看"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownloadReport(report.content, report.title)}
                            className="btn btn-ghost p-2"
                            title="下载"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteReport(report._id)}
                            className="btn btn-ghost p-2 text-red-500 hover:bg-red-500/10"
                            title="删除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
