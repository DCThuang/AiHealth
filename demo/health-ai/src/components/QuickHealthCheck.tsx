'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Smile,
  Meh,
  Frown,
  Angry,
  Laugh,
  Check,
  Loader2,
  ThermometerSun,
  Brain,
  Moon,
  Droplets,
  Utensils,
  Activity,
  Mic,
  MicOff,
  Sparkles,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface QuickHealthCheckProps {
  onSave: (data: QuickHealthData) => void;
  isSaving?: boolean;
}

export interface QuickHealthData {
  mood: number;
  energy: number;
  symptoms: string[];
  water: number;
  sleep: number;
  notes?: string;
}

// 心情选项
const moodOptions = [
  { value: 1, icon: Angry, label: '很差', color: '#FF3B30' },
  { value: 2, icon: Frown, label: '不好', color: '#FF9500' },
  { value: 3, icon: Meh, label: '一般', color: '#F5A623' },
  { value: 4, icon: Smile, label: '不错', color: '#4DB896' },
  { value: 5, icon: Laugh, label: '很好', color: '#34C759' },
];

// 常见症状 - 分类显示
const symptomCategories = [
  {
    category: '头部',
    icon: Brain,
    symptoms: ['头痛', '头晕', '眼睛疲劳', '耳鸣'],
  },
  {
    category: '身体',
    icon: Activity,
    symptoms: ['疲劳', '肌肉酸痛', '关节痛', '发热'],
  },
  {
    category: '消化',
    icon: Utensils,
    symptoms: ['胃痛', '恶心', '腹胀', '食欲不振'],
  },
  {
    category: '呼吸',
    icon: ThermometerSun,
    symptoms: ['咳嗽', '喉咙痛', '鼻塞', '气短'],
  },
  {
    category: '心理',
    icon: Heart,
    symptoms: ['焦虑', '压力大', '失眠', '情绪低落'],
  },
];

// 快速喝水选项
const waterOptions = [2, 4, 6, 8, 10];

// 睡眠时长选项
const sleepOptions = [4, 5, 6, 7, 8, 9];

export default function QuickHealthCheck({ onSave, isSaving = false }: QuickHealthCheckProps) {
  const [mood, setMood] = useState<number>(3);
  const [energy, setEnergy] = useState<number>(3);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [water, setWater] = useState<number>(6);
  const [sleep, setSleep] = useState<number>(7);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [showMore, setShowMore] = useState(false);
  const [notes, setNotes] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  
  // 切换症状
  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom) 
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };
  
  // 语音输入
  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) return;
    
    setIsRecording(true);
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'zh-CN';
    
    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      setNotes(text);
      setIsRecording(false);
      
      // 尝试解析症状
      const allSymptoms = symptomCategories.flatMap(c => c.symptoms);
      allSymptoms.forEach(symptom => {
        if (text.includes(symptom)) {
          setSelectedSymptoms(prev => 
            prev.includes(symptom) ? prev : [...prev, symptom]
          );
        }
      });
    };
    
    recognition.onerror = () => setIsRecording(false);
    recognition.start();
  };
  
  // 提交
  const handleSubmit = () => {
    onSave({
      mood,
      energy,
      symptoms: selectedSymptoms,
      water,
      sleep,
      notes: notes || undefined,
    });
  };
  
  // 获取心情评语
  const getMoodText = () => {
    const moodOption = moodOptions.find(m => m.value === mood);
    return moodOption?.label || '';
  };
  
  return (
    <div className="space-y-6">
      {/* 今日心情 - 简化版 */}
      <div>
        <label className="text-sm font-medium text-[var(--color-text)] mb-3 block">
          今天心情怎么样？
        </label>
        <div className="flex justify-between gap-2">
          {moodOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = mood === option.value;
            return (
              <motion.button
                key={option.value}
                onClick={() => setMood(option.value)}
                className={`flex-1 p-4 rounded-xl transition-all ${
                  isSelected 
                    ? 'ring-2 ring-offset-2 shadow-lg' 
                    : 'bg-[var(--color-bg)] hover:shadow-md'
                }`}
                style={{
                  backgroundColor: isSelected ? `${option.color}15` : undefined,
                  ringColor: isSelected ? option.color : undefined,
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon 
                  className="w-8 h-8 mx-auto mb-1" 
                  style={{ color: isSelected ? option.color : 'var(--color-text-muted)' }}
                />
                <p 
                  className="text-xs font-medium"
                  style={{ color: isSelected ? option.color : 'var(--color-text-muted)' }}
                >
                  {option.label}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>
      
      {/* 精力值 - 滑块 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-[var(--color-text)]">精力值</label>
          <span className="text-sm text-[var(--color-primary)] font-medium">{energy * 20}%</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-lg">😴</span>
          <input
            type="range"
            min="1"
            max="5"
            value={energy}
            onChange={(e) => setEnergy(Number(e.target.value))}
            className="flex-1 h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${(energy - 1) * 25}%, #e5e7eb ${(energy - 1) * 25}%, #e5e7eb 100%)`,
            }}
          />
          <span className="text-lg">💪</span>
        </div>
      </div>
      
      {/* 快速记录：喝水和睡眠 */}
      <div className="grid grid-cols-2 gap-4">
        {/* 喝水 */}
        <div className="p-4 rounded-xl bg-[#4A90A4]/10">
          <div className="flex items-center gap-2 mb-3">
            <Droplets className="w-5 h-5 text-[#4A90A4]" />
            <span className="text-sm font-medium text-[var(--color-text)]">喝水</span>
          </div>
          <div className="flex gap-1">
            {waterOptions.map((cups) => (
              <button
                key={cups}
                onClick={() => setWater(cups)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  water === cups
                    ? 'bg-[#4A90A4] text-white'
                    : 'bg-white/50 text-[var(--color-text-muted)] hover:bg-white'
                }`}
              >
                {cups}杯
              </button>
            ))}
          </div>
        </div>
        
        {/* 睡眠 */}
        <div className="p-4 rounded-xl bg-[#9B8EC5]/10">
          <div className="flex items-center gap-2 mb-3">
            <Moon className="w-5 h-5 text-[#9B8EC5]" />
            <span className="text-sm font-medium text-[var(--color-text)]">睡眠</span>
          </div>
          <div className="flex gap-1">
            {sleepOptions.map((hours) => (
              <button
                key={hours}
                onClick={() => setSleep(hours)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sleep === hours
                    ? 'bg-[#9B8EC5] text-white'
                    : 'bg-white/50 text-[var(--color-text-muted)] hover:bg-white'
                }`}
              >
                {hours}h
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* 症状选择 - 点选即可 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-[var(--color-text)]">
            有什么不舒服吗？
            {selectedSymptoms.length > 0 && (
              <span className="ml-2 text-xs text-[var(--color-primary)]">
                已选 {selectedSymptoms.length} 项
              </span>
            )}
          </label>
          <button
            onClick={() => setShowMore(!showMore)}
            className="text-sm text-[var(--color-primary)] flex items-center gap-1"
          >
            {showMore ? '收起' : '更多症状'}
            {showMore ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
        
        {/* 常用症状快选 */}
        <div className="flex flex-wrap gap-2 mb-3">
          {['没有不舒服', '有点累', '头痛', '胃不舒服', '压力大', '睡眠不好'].map((symptom) => (
            <button
              key={symptom}
              onClick={() => symptom === '没有不舒服' ? setSelectedSymptoms([]) : toggleSymptom(symptom)}
              className={`px-3 py-2 rounded-full text-sm transition-all ${
                symptom === '没有不舒服' 
                  ? selectedSymptoms.length === 0
                    ? 'bg-[#34C759] text-white'
                    : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)]'
                  : selectedSymptoms.includes(symptom)
                    ? 'bg-[#FF9500] text-white'
                    : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10'
              }`}
            >
              {symptom === '没有不舒服' && selectedSymptoms.length === 0 && (
                <Check className="w-3 h-3 inline mr-1" />
              )}
              {symptom}
            </button>
          ))}
        </div>
        
        {/* 更多症状分类 */}
        <AnimatePresence>
          {showMore && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3 overflow-hidden"
            >
              {symptomCategories.map((category) => {
                const Icon = category.icon;
                const isExpanded = expandedCategory === category.category;
                const hasSelected = category.symptoms.some(s => selectedSymptoms.includes(s));
                
                return (
                  <div key={category.category} className="rounded-xl border border-[var(--color-border-light)]">
                    <button
                      onClick={() => setExpandedCategory(isExpanded ? null : category.category)}
                      className="w-full p-3 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-[var(--color-text-muted)]" />
                        <span className="text-sm font-medium text-[var(--color-text)]">
                          {category.category}
                        </span>
                        {hasSelected && (
                          <span className="w-2 h-2 rounded-full bg-[#FF9500]" />
                        )}
                      </div>
                      <ChevronDown className={`w-4 h-4 text-[var(--color-text-muted)] transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                    
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="px-3 pb-3 overflow-hidden"
                        >
                          <div className="flex flex-wrap gap-2">
                            {category.symptoms.map((symptom) => (
                              <button
                                key={symptom}
                                onClick={() => toggleSymptom(symptom)}
                                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                                  selectedSymptoms.includes(symptom)
                                    ? 'bg-[#FF9500] text-white'
                                    : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[#FF9500]/10'
                                }`}
                              >
                                {symptom}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* 语音备注 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm text-[var(--color-text-muted)]">补充说明（可选）</label>
          <button
            onClick={handleVoiceInput}
            className={`flex items-center gap-1 text-sm ${
              isRecording ? 'text-red-500' : 'text-[var(--color-primary)]'
            }`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isRecording ? '录音中...' : '语音输入'}
          </button>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="还有什么想记录的？"
          className="input min-h-[60px] resize-none"
        />
      </div>
      
      {/* 今日汇总 */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-[var(--color-primary)]/10 to-[#4DB896]/10">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-[var(--color-primary)]" />
          <span className="text-sm font-medium text-[var(--color-text)]">今日汇总</span>
        </div>
        <p className="text-sm text-[var(--color-text-secondary)]">
          心情{getMoodText()}，精力{energy * 20}%，
          睡了{sleep}小时，喝了{water}杯水
          {selectedSymptoms.length > 0 && `，${selectedSymptoms.join('、')}`}
        </p>
      </div>
      
      {/* 保存按钮 */}
      <button
        onClick={handleSubmit}
        disabled={isSaving}
        className="w-full btn btn-primary py-4 text-lg"
      >
        {isSaving ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <>
            <Check className="w-5 h-5" />
            完成今日打卡
          </>
        )}
      </button>
    </div>
  );
}

