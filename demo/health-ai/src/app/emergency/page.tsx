'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Phone,
  Heart,
  Flame,
  Droplets,
  Bone,
  Brain,
  Bug,
  Baby,
  Sparkles,
  Loader2,
  X,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Send,
  Thermometer,
  Wind,
  BookOpen,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import ReportActions from '@/components/ReportActions';
import { hasPresetGuide, loadPresetGuide } from '@/lib/emergency-guides';

interface EmergencyCategory {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  situations: string[];
}

const emergencyCategories: EmergencyCategory[] = [
  {
    id: 'cardiac',
    name: '心脏急症',
    icon: Heart,
    color: '#FF3B30',
    situations: ['胸痛', '心悸', '呼吸困难', '晕厥', '心脏骤停'],
  },
  {
    id: 'breathing',
    name: '呼吸急症',
    icon: Wind,
    color: '#4A90A4',
    situations: ['哮喘发作', '异物窒息', '过敏性休克', '溺水', '一氧化碳中毒'],
  },
  {
    id: 'trauma',
    name: '外伤急救',
    icon: Bone,
    color: '#F5A623',
    situations: ['骨折', '大量出血', '头部外伤', '烧伤烫伤', '刀刺伤'],
  },
  {
    id: 'neurological',
    name: '神经急症',
    icon: Brain,
    color: '#A78BDA',
    situations: ['中风', '癫痫发作', '严重头痛', '意识丧失', '抽搐'],
  },
  {
    id: 'poisoning',
    name: '中毒急救',
    icon: Bug,
    color: '#34C759',
    situations: ['食物中毒', '药物过量', '化学品中毒', '蛇虫咬伤', '酒精中毒'],
  },
  {
    id: 'thermal',
    name: '温度急症',
    icon: Thermometer,
    color: '#FF9500',
    situations: ['中暑', '热射病', '低体温症', '冻伤'],
  },
  {
    id: 'pediatric',
    name: '儿童急救',
    icon: Baby,
    color: '#D4A5A5',
    situations: ['高热惊厥', '异物吞咽', '婴儿窒息', '跌落伤'],
  },
  {
    id: 'fire',
    name: '火灾急救',
    icon: Flame,
    color: '#FF6B6B',
    situations: ['火灾逃生', '烟雾吸入', '衣物着火'],
  },
];

export default function EmergencyPage() {
  const [selectedCategory, setSelectedCategory] = useState<EmergencyCategory | null>(null);
  const [selectedSituation, setSelectedSituation] = useState('');
  const [customSituation, setCustomSituation] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showInsightModal, setShowInsightModal] = useState(false);
  const [aiGuidance, setAiGuidance] = useState('');
  const [isPresetGuide, setIsPresetGuide] = useState(false);

  const handleGetGuidance = async (situation?: string) => {
    const emergencySituation = situation || selectedSituation || customSituation;
    if (!emergencySituation) return;

    setIsAnalyzing(true);
    setShowInsightModal(true);
    setAiGuidance('');
    setIsPresetGuide(false);

    try {
      // 首先尝试加载预设的急救指南
      if (hasPresetGuide(emergencySituation)) {
        const presetContent = await loadPresetGuide(emergencySituation);
        if (presetContent) {
          setAiGuidance(presetContent);
          setIsPresetGuide(true);
          setIsAnalyzing(false);
          return;
        }
      }

      // 如果没有预设指南或加载失败，则调用 AI
      const context = `
紧急情况类型：${selectedCategory?.name || '未分类'}
具体情况：${emergencySituation}
附加信息：${additionalInfo || '无'}

请提供：
1. 【紧急程度评估】这种情况有多紧急
2. 【立即行动】需要立即采取的步骤（按顺序）
3. 【注意事项】需要避免的危险操作
4. 【何时就医】是否需要立即拨打急救电话
5. 【等待期间】在等待救援期间应该做什么

请用简洁明了的语言，便于紧急情况下快速阅读。
      `.trim();

      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `紧急情况：${emergencySituation}。请提供急救指导。`,
          context,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setAiGuidance(data.response);
      } else {
        setAiGuidance(data.error || 'AI分析失败，请拨打急救电话120获取专业帮助。');
      }
    } catch (error) {
      console.error('AI guidance error:', error);
      setAiGuidance('AI服务暂时不可用。如遇紧急情况，请立即拨打120急救电话。');
    } finally {
      setIsAnalyzing(false);
    }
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
          <div className="w-14 h-14 rounded-2xl bg-[#FF3B30]/10 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-[#FF3B30]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">急救指南</h1>
            <p className="text-[var(--color-text-secondary)]">AI急救指导，紧急情况快速响应</p>
          </div>
        </div>
        <a
          href="tel:120"
          className="btn bg-[#FF3B30] text-white hover:bg-[#FF3B30]/90"
        >
          <Phone className="w-5 h-5" />
          拨打120
        </a>
      </motion.div>

      {/* Emergency Warning */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-red-500/10 border border-red-500/20"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-600 mb-1">重要提示</h3>
            <p className="text-sm text-red-600/80">
              如遇危及生命的紧急情况，请<strong>立即拨打120急救电话</strong>。
              本指南仅提供参考建议，不能替代专业医疗救助。
            </p>
          </div>
        </div>
      </motion.div>

      {/* Quick Emergency Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-6"
      >
        <h2 className="font-semibold text-[var(--color-text)] mb-4">快速描述紧急情况</h2>
        <div className="flex gap-3">
          <input
            type="text"
            className="input flex-1"
            placeholder="描述紧急情况，如：有人突然晕倒了..."
            value={customSituation}
            onChange={(e) => setCustomSituation(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGetGuidance()}
          />
          <button
            className="btn btn-primary"
            onClick={() => handleGetGuidance()}
            disabled={!customSituation || isAnalyzing}
          >
            {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            获取指导
          </button>
        </div>
      </motion.div>

      {/* Emergency Categories */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="card p-6"
      >
        <h2 className="font-semibold text-[var(--color-text)] mb-4">选择急救类型</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {emergencyCategories.map((category) => {
            const Icon = category.icon;
            const isSelected = selectedCategory?.id === category.id;
            return (
              <motion.button
                key={category.id}
                className={`p-4 rounded-xl text-left transition-all ${
                  isSelected ? 'ring-2 ring-offset-2' : 'hover:shadow-md'
                }`}
                style={{
                  backgroundColor: isSelected ? `${category.color}15` : 'var(--color-bg)',
                  ringColor: category.color,
                }}
                onClick={() => {
                  setSelectedCategory(category);
                  setSelectedSituation('');
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="w-8 h-8 mb-2" style={{ color: category.color }} />
                <h3 className="font-semibold text-[var(--color-text)]">{category.name}</h3>
                <p className="text-xs text-[var(--color-text-muted)] mt-1">
                  {category.situations.length}种常见情况
                </p>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Situations for Selected Category */}
      <AnimatePresence>
        {selectedCategory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="card p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <selectedCategory.icon className="w-6 h-6" style={{ color: selectedCategory.color }} />
              <h2 className="font-semibold text-[var(--color-text)]">{selectedCategory.name} - 常见情况</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {selectedCategory.situations.map((situation) => {
                const hasGuide = hasPresetGuide(situation);
                return (
                  <motion.button
                    key={situation}
                    className={`p-4 rounded-xl text-left transition-all ${
                      selectedSituation === situation
                        ? 'ring-2 ring-offset-2'
                        : 'bg-[var(--color-bg)] hover:shadow-md'
                    }`}
                    style={{
                      backgroundColor: selectedSituation === situation ? `${selectedCategory.color}15` : undefined,
                      ringColor: selectedCategory.color,
                    }}
                    onClick={() => setSelectedSituation(situation)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[var(--color-text)]">{situation}</span>
                      {hasGuide && (
                        <BookOpen 
                          className="w-4 h-4 text-emerald-500" 
                          title="有预设指南，无需联网"
                        />
                      )}
                    </div>
                    {hasGuide && (
                      <span className="text-xs text-emerald-600 mt-1 block">预设指南</span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {selectedSituation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="text-sm text-[var(--color-text-secondary)] block mb-2">
                    补充信息（可选）
                  </label>
                  <textarea
                    className="input min-h-[80px] resize-none"
                    placeholder="如：患者年龄、当前状态、已采取的措施等..."
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                  />
                </div>
                <button
                  className="btn btn-primary w-full py-4"
                  onClick={() => handleGetGuidance(selectedSituation)}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                  获取AI急救指导
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emergency Numbers */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card p-6"
      >
        <h2 className="font-semibold text-[var(--color-text)] mb-4">紧急联系电话</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: '急救中心', number: '120', color: '#FF3B30' },
            { name: '火警', number: '119', color: '#FF6B6B' },
            { name: '报警', number: '110', color: '#4A90A4' },
            { name: '交通事故', number: '122', color: '#F5A623' },
          ].map((item) => (
            <a
              key={item.number}
              href={`tel:${item.number}`}
              className="flex items-center gap-3 p-4 rounded-xl bg-[var(--color-bg)] hover:shadow-md transition-shadow"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${item.color}20` }}
              >
                <Phone className="w-6 h-6" style={{ color: item.color }} />
              </div>
              <div>
                <p className="text-sm text-[var(--color-text-muted)]">{item.name}</p>
                <p className="text-xl font-bold text-[var(--color-text)]">{item.number}</p>
              </div>
            </a>
          ))}
        </div>
      </motion.div>

      {/* Basic First Aid Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="card p-6"
      >
        <h2 className="font-semibold text-[var(--color-text)] mb-4">急救基础知识</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 rounded-xl bg-[var(--color-bg)]">
            <h3 className="font-semibold text-[var(--color-text)] mb-3">CPR心肺复苏步骤</h3>
            <ol className="space-y-2 text-sm text-[var(--color-text-secondary)]">
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">1</span>
                <span>确保现场安全，检查患者意识</span>
              </li>
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">2</span>
                <span>呼叫120急救电话，取AED</span>
              </li>
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">3</span>
                <span>开放气道（仰头抬颏法）</span>
              </li>
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">4</span>
                <span>胸外按压：两乳头连线中点，30次</span>
              </li>
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">5</span>
                <span>人工呼吸2次（如果训练过）</span>
              </li>
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">6</span>
                <span>重复30:2循环直到救援到达</span>
              </li>
            </ol>
          </div>
          <div className="p-4 rounded-xl bg-[var(--color-bg)]">
            <h3 className="font-semibold text-[var(--color-text)] mb-3">海姆立克急救法</h3>
            <ol className="space-y-2 text-sm text-[var(--color-text-secondary)]">
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">1</span>
                <span>确认患者是否真的噎住（无法说话、咳嗽）</span>
              </li>
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">2</span>
                <span>站在患者身后，双臂环绕其腰部</span>
              </li>
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">3</span>
                <span>一手握拳，拇指侧抵住肚脐上方</span>
              </li>
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">4</span>
                <span>另一手握住拳头，快速向上向内冲击</span>
              </li>
              <li className="flex gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center flex-shrink-0 text-xs font-bold">5</span>
                <span>重复直到异物排出或患者失去意识</span>
              </li>
            </ol>
          </div>
        </div>
      </motion.div>

      {/* AI Guidance Modal */}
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
              <div className="p-6 border-b border-[var(--color-border-light)] flex items-center justify-between bg-red-500/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-red-600">
                      {isPresetGuide ? '急救指南' : 'AI 急救指导'}
                    </h2>
                    <p className="text-sm text-red-500/80">
                      {selectedSituation || customSituation}
                      {isPresetGuide && ' · 预设指南'}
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
              <div className="p-6 overflow-y-auto max-h-[55vh]">
                {isAnalyzing ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-10 h-10 animate-spin text-red-500 mb-4" />
                    <p className="text-[var(--color-text-secondary)]">AI正在生成急救指导...</p>
                    <p className="text-sm text-red-500 mt-2">如情况危急，请立即拨打120</p>
                  </div>
                ) : (
                  <div>
                    <div className="markdown-content">
                      <ReactMarkdown>{aiGuidance}</ReactMarkdown>
                    </div>
                    {aiGuidance && (
                      <ReportActions
                        type="emergency"
                        title={`急救指南 - ${selectedSituation || customSituation}`}
                        content={aiGuidance}
                        context={{ 
                          emergency: selectedCategory?.name,
                          situation: selectedSituation || customSituation,
                        }}
                        aiProvider="AI"
                      />
                    )}
                  </div>
                )}
              </div>
              <div className="p-4 border-t border-[var(--color-border-light)] bg-red-500/5">
                <div className="flex items-center justify-center gap-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <p className="text-xs text-red-600">
                      此指导仅供参考，请拨打120获取专业帮助
                    </p>
                  </div>
                  <a
                    href="tel:120"
                    className="btn bg-red-500 text-white hover:bg-red-600 py-2 px-3 text-sm"
                  >
                    <Phone className="w-4 h-4" />
                    拨打120
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
