'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dumbbell,
  Plus,
  TrendingUp,
  Target,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Loader2,
  X,
  ChevronRight,
  AlertCircle,
  Download,
  RefreshCw,
  Trash2,
  Play,
  Award,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import ReportActions from '@/components/ReportActions';

interface RehabPlan {
  _id: string;
  condition: string;
  phase: number;
  exercises: {
    name: string;
    description: string;
    sets: number;
    reps: number;
    duration?: number;
  }[];
  startDate: string;
  targetDate?: string;
  progress: {
    date: string;
    completed: boolean;
    painLevel: number;
    notes?: string;
  }[];
  currentPainLevel: number;
  initialPainLevel: number;
  notes?: string;
  isActive: boolean;
}

const commonConditions = [
  '腰椎间盘突出', '颈椎病', '肩周炎', '膝关节损伤', '腕管综合征',
  '跟腱炎', '网球肘', '髋关节置换术后', '骨折术后', '其他'
];

export default function RehabPage() {
  // 表单状态
  const [condition, setCondition] = useState('');
  const [initialPainLevel, setInitialPainLevel] = useState(5);
  const [targetDate, setTargetDate] = useState('');
  const [planNotes, setPlanNotes] = useState('');
  
  // 进度记录
  const [todayCompleted, setTodayCompleted] = useState(false);
  const [todayPainLevel, setTodayPainLevel] = useState(5);
  const [progressNotes, setProgressNotes] = useState('');
  
  // API状态
  const [plans, setPlans] = useState<RehabPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<RehabPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showInsightModal, setShowInsightModal] = useState(false);
  const [aiInsights, setAiInsights] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // 加载康复计划
  const loadPlans = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/rehab?active=true');
      if (response.ok) {
        const data = await response.json();
        setPlans(data.plans);
        if (data.plans.length > 0 && !selectedPlan) {
          setSelectedPlan(data.plans[0]);
        }
      }
    } catch (error) {
      console.error('Failed to load rehab plans:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedPlan]);
  
  useEffect(() => {
    loadPlans();
  }, [loadPlans]);
  
  // 创建康复计划
  const handleCreatePlan = async () => {
    if (!condition) {
      setMessage({ type: 'error', text: '请选择或输入康复症状' });
      return;
    }
    
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/rehab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          condition,
          initialPainLevel,
          currentPainLevel: initialPainLevel,
          targetDate: targetDate || undefined,
          notes: planNotes,
          exercises: [],
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '康复计划已创建！' });
        setShowAddModal(false);
        setCondition('');
        setInitialPainLevel(5);
        setTargetDate('');
        setPlanNotes('');
        loadPlans();
      } else {
        setMessage({ type: 'error', text: data.error || '创建失败' });
      }
    } catch (error) {
      console.error('Create plan error:', error);
      setMessage({ type: 'error', text: '创建失败，请稍后重试' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 记录今日进度
  const handleRecordProgress = async () => {
    if (!selectedPlan) return;
    
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/rehab', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedPlan._id,
          progress: {
            completed: todayCompleted,
            painLevel: todayPainLevel,
            notes: progressNotes,
          },
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '今日进度已记录！' });
        setSelectedPlan(data.plan);
        setProgressNotes('');
        loadPlans();
      } else {
        setMessage({ type: 'error', text: data.error || '记录失败' });
      }
    } catch (error) {
      console.error('Record progress error:', error);
      setMessage({ type: 'error', text: '记录失败' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 删除计划
  const handleDeletePlan = async (id: string) => {
    if (!confirm('确定要删除这个康复计划吗？')) return;
    
    try {
      const response = await fetch(`/api/rehab?id=${id}`, { method: 'DELETE' });
      if (response.ok) {
        setMessage({ type: 'success', text: '计划已删除' });
        if (selectedPlan?._id === id) {
          setSelectedPlan(null);
        }
        loadPlans();
      }
    } catch (error) {
      console.error('Delete plan error:', error);
    }
  };
  
  // AI分析
  const handleAiAnalysis = async () => {
    if (!selectedPlan) return;
    
    setIsAnalyzing(true);
    setShowInsightModal(true);
    setAiInsights('');
    
    try {
      const progressSummary = selectedPlan.progress.slice(-10).map(p => {
        const date = new Date(p.date).toLocaleDateString('zh-CN');
        return `- ${date}: ${p.completed ? '完成' : '未完成'}训练, 疼痛${p.painLevel}/10${p.notes ? `, 备注: ${p.notes}` : ''}`;
      }).join('\n');
      
      const context = `
康复计划信息：
- 康复症状：${selectedPlan.condition}
- 开始日期：${new Date(selectedPlan.startDate).toLocaleDateString('zh-CN')}
- 目标日期：${selectedPlan.targetDate ? new Date(selectedPlan.targetDate).toLocaleDateString('zh-CN') : '未设置'}
- 初始疼痛等级：${selectedPlan.initialPainLevel}/10
- 当前疼痛等级：${selectedPlan.currentPainLevel}/10
- 康复阶段：第${selectedPlan.phase}阶段
- 已完成训练次数：${selectedPlan.progress.filter(p => p.completed).length}次
- 备注：${selectedPlan.notes || '无'}

近期训练记录：
${progressSummary || '暂无记录'}

请分析康复进展，评估当前状态，并提供针对性的康复建议和运动指导。
      `.trim();
      
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '请分析我的康复进展，评估当前状态，并给出下一步的康复建议。',
          context,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setAiInsights(data.response);
      } else {
        setAiInsights(data.error || 'AI分析失败');
      }
    } catch (error) {
      console.error('AI analysis error:', error);
      setAiInsights('AI分析服务暂时不可用');
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  const getPainColor = (level: number) => {
    if (level <= 3) return '#34C759';
    if (level <= 5) return '#F5A623';
    if (level <= 7) return '#FF9500';
    return '#FF3B30';
  };
  
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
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
          <div className="w-14 h-14 rounded-2xl bg-[#F5A623]/10 flex items-center justify-center">
            <Dumbbell className="w-7 h-7 text-[#F5A623]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">康复指导</h1>
            <p className="text-[var(--color-text-secondary)]">个性化康复计划，AI进度分析</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="w-5 h-5" />
            新建计划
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

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-[var(--color-primary)]" />
        </div>
      ) : plans.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-12 text-center"
        >
          <Dumbbell className="w-20 h-20 mx-auto mb-4 text-[var(--color-text-muted)] opacity-50" />
          <h2 className="text-xl font-semibold text-[var(--color-text)] mb-2">暂无康复计划</h2>
          <p className="text-[var(--color-text-secondary)] mb-6">创建您的第一个康复计划，开始科学康复之旅</p>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus className="w-5 h-5" />
            创建康复计划
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Plan List */}
          <div className="space-y-4">
            <h2 className="font-semibold text-[var(--color-text)]">我的康复计划</h2>
            {plans.map((plan) => (
              <motion.div
                key={plan._id}
                className={`card p-4 cursor-pointer transition-all ${
                  selectedPlan?._id === plan._id ? 'ring-2 ring-[var(--color-primary)]' : ''
                }`}
                onClick={() => setSelectedPlan(plan)}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-[var(--color-text)]">{plan.condition}</h3>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      开始于 {formatDate(plan.startDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="text-sm font-medium px-2 py-1 rounded-lg"
                      style={{ backgroundColor: `${getPainColor(plan.currentPainLevel)}20`, color: getPainColor(plan.currentPainLevel) }}
                    >
                      疼痛 {plan.currentPainLevel}/10
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeletePlan(plan._id); }}
                      className="btn btn-ghost p-1 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-4 text-xs text-[var(--color-text-muted)]">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {plan.progress.filter(p => p.completed).length}次训练
                  </span>
                  <span className="flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    第{plan.phase}阶段
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Main Content */}
          {selectedPlan && (
            <div className="lg:col-span-2 space-y-6">
              {/* Plan Overview */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[var(--color-text)]">{selectedPlan.condition}</h2>
                  <button
                    className="btn btn-primary"
                    onClick={handleAiAnalysis}
                    disabled={isAnalyzing}
                  >
                    {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    AI康复分析
                  </button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="p-4 rounded-xl bg-[var(--color-bg)]">
                    <p className="text-sm text-[var(--color-text-muted)]">初始疼痛</p>
                    <p className="text-2xl font-bold" style={{ color: getPainColor(selectedPlan.initialPainLevel) }}>
                      {selectedPlan.initialPainLevel}/10
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--color-bg)]">
                    <p className="text-sm text-[var(--color-text-muted)]">当前疼痛</p>
                    <p className="text-2xl font-bold" style={{ color: getPainColor(selectedPlan.currentPainLevel) }}>
                      {selectedPlan.currentPainLevel}/10
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--color-bg)]">
                    <p className="text-sm text-[var(--color-text-muted)]">完成训练</p>
                    <p className="text-2xl font-bold text-[var(--color-primary)]">
                      {selectedPlan.progress.filter(p => p.completed).length}次
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--color-bg)]">
                    <p className="text-sm text-[var(--color-text-muted)]">康复阶段</p>
                    <p className="text-2xl font-bold text-[#F5A623]">
                      第{selectedPlan.phase}期
                    </p>
                  </div>
                </div>

                {/* Progress Chart */}
                {selectedPlan.progress.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-[var(--color-text)] mb-3">疼痛变化趋势</h3>
                    <div className="flex items-end justify-between h-24 gap-1">
                      {selectedPlan.progress.slice(-14).map((p, index) => (
                        <div key={index} className="flex flex-col items-center gap-1 flex-1">
                          <motion.div
                            className="w-full rounded-t"
                            style={{
                              height: `${(p.painLevel / 10) * 100}%`,
                              backgroundColor: getPainColor(p.painLevel),
                            }}
                            initial={{ height: 0 }}
                            animate={{ height: `${(p.painLevel / 10) * 100}%` }}
                            transition={{ delay: index * 0.03 }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Record Progress */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="card p-6"
              >
                <h2 className="font-semibold text-[var(--color-text)] mb-4">记录今日进度</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-bg)]">
                    <div className="flex items-center gap-3">
                      <Play className="w-5 h-5 text-[var(--color-primary)]" />
                      <span className="text-[var(--color-text)]">今日是否完成康复训练？</span>
                    </div>
                    <button
                      onClick={() => setTodayCompleted(!todayCompleted)}
                      className={`w-12 h-7 rounded-full transition-colors ${
                        todayCompleted ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        todayCompleted ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-[var(--color-text-secondary)]">当前疼痛等级</label>
                      <span className="font-semibold" style={{ color: getPainColor(todayPainLevel) }}>
                        {todayPainLevel}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={todayPainLevel}
                      onChange={(e) => setTodayPainLevel(Number(e.target.value))}
                      className="w-full h-2 rounded-full appearance-none bg-[var(--color-border)] cursor-pointer"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">备注</label>
                    <textarea
                      value={progressNotes}
                      onChange={(e) => setProgressNotes(e.target.value)}
                      placeholder="记录今日训练感受..."
                      className="input min-h-[80px] resize-none"
                    />
                  </div>
                  
                  <button
                    className="btn btn-primary w-full"
                    onClick={handleRecordProgress}
                    disabled={isSaving}
                  >
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    {isSaving ? '保存中...' : '记录进度'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* Add Plan Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[var(--color-bg-card)] rounded-2xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-[var(--color-text)]">创建康复计划</h2>
                <button className="btn btn-ghost p-2" onClick={() => setShowAddModal(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">
                    康复症状/病情 *
                  </label>
                  <select
                    className="input"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                  >
                    <option value="">选择症状...</option>
                    {commonConditions.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {condition === '其他' && (
                    <input
                      type="text"
                      className="input mt-2"
                      placeholder="请输入具体症状"
                      onChange={(e) => setCondition(e.target.value)}
                    />
                  )}
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-[var(--color-text)]">初始疼痛等级</label>
                    <span style={{ color: getPainColor(initialPainLevel) }}>{initialPainLevel}/10</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={initialPainLevel}
                    onChange={(e) => setInitialPainLevel(Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none bg-[var(--color-border)] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">目标完成日期</label>
                  <input
                    type="date"
                    className="input"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">备注</label>
                  <textarea
                    className="input min-h-[80px] resize-none"
                    placeholder="如：医生建议、注意事项等"
                    value={planNotes}
                    onChange={(e) => setPlanNotes(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button className="btn btn-secondary flex-1" onClick={() => setShowAddModal(false)}>
                    取消
                  </button>
                  <button
                    className="btn btn-primary flex-1"
                    onClick={handleCreatePlan}
                    disabled={isSaving}
                  >
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : '创建计划'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center">
                    <Dumbbell className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">AI 康复分析</h2>
                    <p className="text-sm text-[var(--color-text-muted)]">{selectedPlan?.condition}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowInsightModal(false)}
                  className="w-8 h-8 rounded-lg hover:bg-[var(--color-bg)] flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-[var(--color-text-muted)]" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[55vh]">
                {isAnalyzing ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-10 h-10 animate-spin text-[var(--color-primary)] mb-4" />
                    <p className="text-[var(--color-text-secondary)]">AI正在分析您的康复数据...</p>
                  </div>
                ) : (
                  <div>
                    <div className="markdown-content">
                      <ReactMarkdown>{aiInsights}</ReactMarkdown>
                    </div>
                    {aiInsights && (
                      <ReportActions
                        type="rehab"
                        title="康复训练分析报告"
                        content={aiInsights}
                        aiProvider="AI"
                      />
                    )}
                  </div>
                )}
              </div>
              <div className="p-4 border-t border-[var(--color-border-light)] bg-[var(--color-bg)]">
                <p className="text-xs text-[var(--color-text-muted)] text-center flex items-center justify-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  AI建议仅供参考，请遵医嘱
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
