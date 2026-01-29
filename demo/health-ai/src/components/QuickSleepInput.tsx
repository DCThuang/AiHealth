'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Moon,
  Sun,
  Clock,
  Check,
  ChevronDown,
  Smile,
  Meh,
  Frown,
  Loader2,
  Mic,
  MicOff,
} from 'lucide-react';

interface QuickSleepInputProps {
  onSave: (data: QuickSleepData) => void;
  isSaving?: boolean;
}

export interface QuickSleepData {
  bedtime: string;
  wakeTime: string;
  quality: number;
  morningFeeling: 'good' | 'ok' | 'bad';
  notes?: string;
}

// 预设时间选项
const bedtimePresets = ['21:00', '21:30', '22:00', '22:30', '23:00', '23:30', '00:00', '00:30', '01:00'];
const wakeTimePresets = ['05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00'];

const feelingOptions = [
  { value: 'good', icon: Smile, label: '精神饱满', color: '#34C759' },
  { value: 'ok', icon: Meh, label: '还行', color: '#F5A623' },
  { value: 'bad', icon: Frown, label: '很累', color: '#FF9500' },
];

export default function QuickSleepInput({ onSave, isSaving = false }: QuickSleepInputProps) {
  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState(7);
  const [morningFeeling, setMorningFeeling] = useState<'good' | 'ok' | 'bad'>('ok');
  const [showBedtimeSelect, setShowBedtimeSelect] = useState(false);
  const [showWakeTimeSelect, setShowWakeTimeSelect] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  // 计算睡眠时长
  const calculateHours = () => {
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
  
  const totalHours = calculateHours();
  
  // 睡眠质量颜色
  const getQualityColor = () => {
    if (totalHours >= 7 && totalHours <= 9) return '#34C759';
    if (totalHours >= 6 && totalHours < 7) return '#F5A623';
    return '#FF9500';
  };
  
  // 语音录入
  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) return;
    
    setIsRecording(true);
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'zh-CN';
    
    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      setIsRecording(false);
      
      // 尝试解析语音
      try {
        const response = await fetch('/api/ai/voice-input', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, type: 'sleep' }),
        });
        
        const data = await response.json();
        
        if (data.success && data.parsed) {
          if (data.parsed.bedtime) setBedtime(data.parsed.bedtime);
          if (data.parsed.wakeTime) setWakeTime(data.parsed.wakeTime);
          if (data.parsed.quality) setQuality(data.parsed.quality);
        }
      } catch (error) {
        console.error('Voice parse error:', error);
      }
    };
    
    recognition.onerror = () => setIsRecording(false);
    recognition.start();
  };
  
  // 提交
  const handleSubmit = () => {
    onSave({
      bedtime,
      wakeTime,
      quality,
      morningFeeling,
    });
  };
  
  return (
    <div className="space-y-6">
      {/* 时间快选 */}
      <div className="grid grid-cols-2 gap-4">
        {/* 入睡时间 */}
        <div className="relative">
          <label className="text-sm text-[var(--color-text-muted)] mb-2 block">入睡时间</label>
          <button
            onClick={() => setShowBedtimeSelect(!showBedtimeSelect)}
            className="w-full p-4 rounded-xl bg-[#9B8EC5]/10 border-2 border-[#9B8EC5]/30 text-left flex items-center justify-between hover:border-[#9B8EC5] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-[#9B8EC5]" />
              <span className="text-xl font-bold text-[var(--color-text)]">{bedtime}</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-[var(--color-text-muted)] transition-transform ${showBedtimeSelect ? 'rotate-180' : ''}`} />
          </button>
          
          <AnimatePresence>
            {showBedtimeSelect && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 p-2 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-lg z-10 grid grid-cols-3 gap-1"
              >
                {bedtimePresets.map((time) => (
                  <button
                    key={time}
                    onClick={() => {
                      setBedtime(time);
                      setShowBedtimeSelect(false);
                    }}
                    className={`p-2 rounded-lg text-sm transition-colors ${
                      bedtime === time
                        ? 'bg-[#9B8EC5] text-white'
                        : 'hover:bg-[var(--color-bg)]'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* 起床时间 */}
        <div className="relative">
          <label className="text-sm text-[var(--color-text-muted)] mb-2 block">起床时间</label>
          <button
            onClick={() => setShowWakeTimeSelect(!showWakeTimeSelect)}
            className="w-full p-4 rounded-xl bg-[#F5A623]/10 border-2 border-[#F5A623]/30 text-left flex items-center justify-between hover:border-[#F5A623] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Sun className="w-5 h-5 text-[#F5A623]" />
              <span className="text-xl font-bold text-[var(--color-text)]">{wakeTime}</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-[var(--color-text-muted)] transition-transform ${showWakeTimeSelect ? 'rotate-180' : ''}`} />
          </button>
          
          <AnimatePresence>
            {showWakeTimeSelect && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 p-2 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-lg z-10 grid grid-cols-3 gap-1"
              >
                {wakeTimePresets.map((time) => (
                  <button
                    key={time}
                    onClick={() => {
                      setWakeTime(time);
                      setShowWakeTimeSelect(false);
                    }}
                    className={`p-2 rounded-lg text-sm transition-colors ${
                      wakeTime === time
                        ? 'bg-[#F5A623] text-white'
                        : 'hover:bg-[var(--color-bg)]'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      {/* 睡眠时长展示 */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[var(--color-bg)] to-[var(--color-bg-card)] text-center">
        <p className="text-sm text-[var(--color-text-muted)] mb-2">睡眠时长</p>
        <div className="flex items-baseline justify-center gap-1">
          <span 
            className="text-5xl font-bold"
            style={{ color: getQualityColor() }}
          >
            {totalHours}
          </span>
          <span className="text-xl text-[var(--color-text-muted)]">小时</span>
        </div>
        <p className="text-sm mt-2" style={{ color: getQualityColor() }}>
          {totalHours >= 7 && totalHours <= 9 ? '👍 睡眠时长健康' : 
           totalHours >= 6 ? '⚠️ 睡眠略有不足' : '😴 睡眠严重不足'}
        </p>
      </div>
      
      {/* 睡眠质量滑块 */}
      <div>
        <label className="text-sm text-[var(--color-text-muted)] mb-3 block">睡眠质量</label>
        <div className="flex items-center gap-4">
          <span className="text-2xl">😴</span>
          <input
            type="range"
            min="1"
            max="10"
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="flex-1 h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #9B8EC5 0%, #9B8EC5 ${(quality - 1) * 11.1}%, #e5e7eb ${(quality - 1) * 11.1}%, #e5e7eb 100%)`,
            }}
          />
          <span className="text-2xl">😊</span>
          <span className="w-8 text-center font-bold text-[var(--color-text)]">{quality}</span>
        </div>
      </div>
      
      {/* 起床感觉 */}
      <div>
        <label className="text-sm text-[var(--color-text-muted)] mb-3 block">起床感觉</label>
        <div className="grid grid-cols-3 gap-3">
          {feelingOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = morningFeeling === option.value;
            return (
              <button
                key={option.value}
                onClick={() => setMorningFeeling(option.value as 'good' | 'ok' | 'bad')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  isSelected 
                    ? 'border-current shadow-lg' 
                    : 'border-transparent bg-[var(--color-bg)] hover:border-[var(--color-border)]'
                }`}
                style={{ 
                  backgroundColor: isSelected ? `${option.color}15` : undefined,
                  color: isSelected ? option.color : undefined,
                }}
              >
                <Icon className="w-8 h-8 mx-auto mb-2" />
                <span className="text-sm font-medium">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      
      {/* 语音输入按钮 */}
      <div className="flex items-center justify-center">
        <button
          onClick={handleVoiceInput}
          className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
            isRecording 
              ? 'bg-red-500 text-white' 
              : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)]'
          }`}
        >
          {isRecording ? (
            <>
              <MicOff className="w-4 h-4" />
              正在录音...
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" />
              语音录入 (如：昨晚11点睡7点起)
            </>
          )}
        </button>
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
            记录睡眠
          </>
        )}
      </button>
    </div>
  );
}

