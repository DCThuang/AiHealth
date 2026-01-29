'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Send,
  Loader2,
  Sparkles,
  X,
  Check,
  Pill,
  Heart,
  Moon,
  Activity,
  Brain,
} from 'lucide-react';

interface QuickInputProps {
  onSubmit: (data: ParsedInput) => void;
  placeholder?: string;
  type?: 'medication' | 'symptom' | 'sleep' | 'mood' | 'general';
  suggestions?: string[];
  isLoading?: boolean;
}

export interface ParsedInput {
  type: string;
  raw: string;
  parsed: any;
}

// 快速输入建议
const typeSuggestions: Record<string, string[]> = {
  medication: [
    '吃了两片布洛芬',
    '感冒药一粒',
    '维生素C三片',
    '阿莫西林每天两次',
  ],
  symptom: [
    '头有点疼',
    '今天很累',
    '胃不太舒服',
    '睡眠质量不好',
  ],
  sleep: [
    '昨晚12点睡7点起',
    '睡得不太好',
    '做了噩梦',
    '睡眠很香',
  ],
  mood: [
    '心情不错',
    '有点焦虑',
    '工作压力大',
    '今天很开心',
  ],
  general: [
    '今天感觉怎么样？',
    '有什么不舒服的吗？',
    '今天吃了什么药？',
    '睡眠情况如何？',
  ],
};

const typeIcons = {
  medication: Pill,
  symptom: Activity,
  sleep: Moon,
  mood: Brain,
  general: Heart,
};

const typeColors = {
  medication: '#E8846C',
  symptom: '#4A90A4',
  sleep: '#9B8EC5',
  mood: '#F5A623',
  general: '#4DB896',
};

export default function QuickInput({
  onSubmit,
  placeholder = '说说你的情况...',
  type = 'general',
  suggestions,
  isLoading = false,
}: QuickInputProps) {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parsedResult, setParsedResult] = useState<any>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const Icon = typeIcons[type];
  const color = typeColors[type];
  const currentSuggestions = suggestions || typeSuggestions[type] || [];
  
  // 语音识别
  const toggleVoice = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.lang = 'zh-CN';
        recognitionRef.current.continuous = false;
        
        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsRecording(false);
          handleParse(transcript);
        };
        
        recognitionRef.current.onerror = () => {
          setIsRecording(false);
        };
        
        recognitionRef.current.start();
        setIsRecording(true);
      }
    }
  };
  
  // 解析输入
  const handleParse = async (text: string) => {
    if (!text.trim()) return;
    
    setIsParsing(true);
    
    try {
      const response = await fetch('/api/ai/voice-input', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, type }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setParsedResult(data.parsed);
      }
    } catch (error) {
      console.error('Parse error:', error);
    } finally {
      setIsParsing(false);
    }
  };
  
  // 提交
  const handleSubmit = () => {
    if (!input.trim() && !parsedResult) return;
    
    onSubmit({
      type,
      raw: input,
      parsed: parsedResult,
    });
    
    setInput('');
    setParsedResult(null);
  };
  
  // 使用建议
  const useSuggestion = (suggestion: string) => {
    setInput(suggestion);
    setShowSuggestions(false);
    handleParse(suggestion);
  };
  
  return (
    <div className="space-y-3">
      {/* Input Bar */}
      <div className="flex items-center gap-2">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleParse(input);
              }
            }}
            placeholder={placeholder}
            className="input w-full pr-20"
          />
          
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button
              onClick={toggleVoice}
              className={`p-2 rounded-lg transition-colors ${
                isRecording ? 'bg-red-500 text-white' : 'hover:bg-[var(--color-bg)]'
              }`}
            >
              {isRecording ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4 text-[var(--color-text-muted)]" />
              )}
            </button>
            
            {input.trim() && (
              <button
                onClick={() => handleParse(input)}
                disabled={isParsing}
                className="p-2 rounded-lg hover:bg-[var(--color-bg)] text-[var(--color-primary)]"
              >
                {isParsing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>
        
        <button
          onClick={handleSubmit}
          disabled={isLoading || (!input.trim() && !parsedResult)}
          className="btn btn-primary p-3"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </div>
      
      {/* Suggestions */}
      <AnimatePresence>
        {showSuggestions && currentSuggestions.length > 0 && !input && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-wrap gap-2"
          >
            {currentSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => useSuggestion(suggestion)}
                className="px-3 py-1.5 rounded-full text-sm bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)] transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Recording Indicator */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center gap-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20"
          >
            <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center animate-pulse">
              <Mic className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm text-red-500">正在录音...</span>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Parsed Result Preview */}
      <AnimatePresence>
        {parsedResult && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="p-4 rounded-xl border"
            style={{ 
              backgroundColor: `${color}08`,
              borderColor: `${color}30`,
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 mb-2">
                <Check className="w-4 h-4" style={{ color }} />
                <span className="text-sm font-medium" style={{ color }}>AI解析结果</span>
              </div>
              <button
                onClick={() => setParsedResult(null)}
                className="p-1 rounded-lg hover:bg-black/10"
              >
                <X className="w-4 h-4 text-[var(--color-text-muted)]" />
              </button>
            </div>
            
            <div className="text-sm text-[var(--color-text-secondary)]">
              {type === 'medication' && parsedResult.medications && (
                <div>
                  {parsedResult.medications.map((med: any, idx: number) => (
                    <p key={idx}>
                      <span className="font-medium text-[var(--color-text)]">{med.name}</span>
                      {med.quantity && ` ${med.quantity}${med.unit || '片'}`}
                      {med.timing && ` (${med.timing})`}
                    </p>
                  ))}
                </div>
              )}
              
              {type === 'symptom' && parsedResult.symptoms && (
                <div>
                  {parsedResult.symptoms.map((sym: any, idx: number) => (
                    <p key={idx}>
                      <span className="font-medium text-[var(--color-text)]">{sym.name}</span>
                      {sym.severity && ` - 严重程度: ${sym.severity}/10`}
                    </p>
                  ))}
                  {parsedResult.suggestions && (
                    <p className="mt-2 text-[var(--color-text-muted)]">
                      建议: {parsedResult.suggestions.join('、')}
                    </p>
                  )}
                </div>
              )}
              
              {type === 'sleep' && (
                <div>
                  {parsedResult.bedtime && <p>入睡: {parsedResult.bedtime}</p>}
                  {parsedResult.wakeTime && <p>起床: {parsedResult.wakeTime}</p>}
                  {parsedResult.quality && <p>质量: {parsedResult.quality}/10</p>}
                  {parsedResult.issues && parsedResult.issues.length > 0 && (
                    <p>问题: {parsedResult.issues.join('、')}</p>
                  )}
                </div>
              )}
              
              {type === 'mood' && (
                <div>
                  {parsedResult.mood && <p>心情指数: {parsedResult.mood}/10</p>}
                  {parsedResult.emotions && parsedResult.emotions.length > 0 && (
                    <p>情绪: {parsedResult.emotions.join('、')}</p>
                  )}
                  {parsedResult.supportiveMessage && (
                    <p className="mt-2 italic text-[var(--color-text-muted)]">
                      "{parsedResult.supportiveMessage}"
                    </p>
                  )}
                </div>
              )}
              
              {type === 'general' && parsedResult.summary && (
                <p>{parsedResult.summary}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

