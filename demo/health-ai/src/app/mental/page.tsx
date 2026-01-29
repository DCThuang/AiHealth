'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Heart,
  Smile,
  Meh,
  Frown,
  CloudRain,
  Sun,
  Cloud,
  Sparkles,
  MessageCircle,
  BookOpen,
  Target,
  TrendingUp,
  Calendar,
  Play,
  Pause,
  RotateCcw,
  Wind,
  Leaf,
  Send,
  X,
  Loader2,
  Save,
  Bot,
  User as UserIcon,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import ReportActions from '@/components/ReportActions';

const emotions = [
  { name: '平静', icon: Leaf, color: '#34C759' },
  { name: '开心', icon: Sun, color: '#F5A623' },
  { name: '焦虑', icon: Wind, color: '#FF9500' },
  { name: '难过', icon: CloudRain, color: '#4A90A4' },
  { name: '愤怒', icon: Cloud, color: '#FF3B30' },
  { name: '疲惫', icon: Meh, color: '#8A9BA3' },
];

const copingStrategies = [
  '深呼吸练习',
  '散步',
  '和朋友聊天',
  '听音乐',
  '写日记',
  '冥想',
  '运动',
  '阅读',
];

const cognitiveDistortions = [
  { name: '灾难化思维', description: '把事情想得比实际更糟糕' },
  { name: '非黑即白', description: '用极端的方式看待事物' },
  { name: '读心术', description: '假设知道别人在想什么' },
  { name: '过度概括', description: '根据单一事件得出普遍结论' },
  { name: '情绪推理', description: '因为感觉如此，所以认为事实如此' },
];

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface WeeklyData {
  day: string;
  value: number;
  date: string;
}

export default function MentalPage() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [showCBT, setShowCBT] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // 周数据
  const [weeklyMood, setWeeklyMood] = useState<WeeklyData[]>([]);
  
  // 日记内容
  const [journalEvent, setJournalEvent] = useState('');
  const [journalThoughts, setJournalThoughts] = useState('');
  const [gratitude, setGratitude] = useState(['', '', '']);
  
  // CBT练习
  const [automaticThought, setAutomaticThought] = useState('');
  const [selectedDistortions, setSelectedDistortions] = useState<string[]>([]);
  const [rationalResponse, setRationalResponse] = useState('');
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const breathingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 加载数据
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/mental?days=7');
      if (response.ok) {
        const data = await response.json();
        setWeeklyMood(data.weeklyData || []);
      }
    } catch (error) {
      console.error('Failed to load mental data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleEmotion = (emotion: string) => {
    setSelectedEmotions(prev =>
      prev.includes(emotion)
        ? prev.filter(e => e !== emotion)
        : [...prev, emotion]
    );
  };
  
  const toggleDistortion = (distortion: string) => {
    setSelectedDistortions(prev =>
      prev.includes(distortion)
        ? prev.filter(d => d !== distortion)
        : [...prev, distortion]
    );
  };

  const moodLevels = Array.from({ length: 10 }, (_, i) => i + 1);
  
  // 呼吸练习计时器
  useEffect(() => {
    if (breathingActive) {
      let phase = 0;
      const phases: ('inhale' | 'hold' | 'exhale')[] = ['inhale', 'hold', 'exhale'];
      const durations = [4000, 7000, 8000]; // 4-7-8呼吸法
      
      const runPhase = () => {
        setBreathPhase(phases[phase % 3]);
        breathingIntervalRef.current = setTimeout(() => {
          phase++;
          runPhase();
        }, durations[phase % 3]);
      };
      
      runPhase();
    } else {
      if (breathingIntervalRef.current) {
        clearTimeout(breathingIntervalRef.current);
      }
      setBreathPhase('inhale');
    }
    
    return () => {
      if (breathingIntervalRef.current) {
        clearTimeout(breathingIntervalRef.current);
      }
    };
  }, [breathingActive]);
  
  // 滚动到聊天底部
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);
  
  // 发送聊天消息
  const sendChatMessage = async () => {
    if (!chatInput.trim() || isTyping) return;
    
    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsTyping(true);
    
    try {
      // 构建心理支持上下文
      const context = `
当前用户心理状态：
- 心情评分：${selectedMood || '未选择'}/10
- 情绪状态：${selectedEmotions.length > 0 ? selectedEmotions.join('、') : '未选择'}
- 今日事件：${journalEvent || '未记录'}
- 内心想法：${journalThoughts || '未记录'}

请作为一个温暖、专业的心理健康助手来回应用户。你的角色是：
1. 提供情感支持和倾听
2. 使用认知行为疗法(CBT)技术帮助用户重构消极思维
3. 提供实用的应对策略建议
4. 在必要时温和地建议寻求专业帮助

注意：不要进行诊断，保持温暖、同理心的态度。
      `.trim();
      
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          context,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setChatMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      } else {
        setChatMessages(prev => [...prev, { 
          role: 'assistant', 
          content: '抱歉，我暂时无法回应。请稍后再试，或者如果你需要紧急帮助，请联系专业心理咨询师。' 
        }]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: '连接出现问题。如果你正在经历困难，请记住你并不孤单，可以寻求身边人或专业人士的帮助。' 
      }]);
    } finally {
      setIsTyping(false);
    }
  };
  
  // 保存心情记录
  const handleSave = async () => {
    if (!selectedMood) {
      setMessage({ type: 'error', text: '请先选择今日心情评分' });
      return;
    }
    
    setIsSaving(true);
    setMessage(null);
    
    try {
      const moodData = {
        mood: selectedMood,
        emotions: selectedEmotions,
        situation: journalEvent,
        thoughts: journalThoughts,
        gratitude: gratitude.filter(g => g.trim()),
        cbtExercise: automaticThought ? {
          automaticThought,
          cognitiveDistortion: selectedDistortions.join('、'),
          rationalResponse,
        } : undefined,
      };
      
      const response = await fetch('/api/mental', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(moodData),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: data.message || '今日心情记录已保存！' });
        loadData();
        
        // 如果用户情绪较低，提供AI建议
        if (selectedMood <= 4 || selectedEmotions.includes('焦虑') || selectedEmotions.includes('难过')) {
          setShowChat(true);
          setChatMessages([{
            role: 'assistant',
            content: `我注意到你今天的心情不太好${selectedEmotions.length > 0 ? `，感到${selectedEmotions.join('、')}` : ''}。想聊聊吗？我在这里倾听你。无论是什么困扰着你，说出来可能会让你感觉好一些。`
          }]);
        }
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
  
  // 开始AI对话
  const startChat = () => {
    setShowChat(true);
    if (chatMessages.length === 0) {
      setChatMessages([{
        role: 'assistant',
        content: '你好！我是你的心理健康助手。今天想聊些什么呢？无论是分享你的感受、讨论困扰你的事情，还是只是想找人说说话，我都在这里。'
      }]);
    }
  };
  
  // 计算周平均心情
  const weekAverage = weeklyMood.length > 0 
    ? weeklyMood.filter(d => d.value > 0).reduce((sum, d) => sum + d.value, 0) / weeklyMood.filter(d => d.value > 0).length
    : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#9B8EC5]/10 flex items-center justify-center">
            <Brain className="w-7 h-7 text-[#9B8EC5]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">心理助手</h1>
            <p className="text-[var(--color-text-secondary)]">情绪追踪、认知疗法引导、心理健康陪伴</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-secondary">
            <Calendar className="w-5 h-5" />
            情绪日历
          </button>
          <button className="btn btn-primary">
            <TrendingUp className="w-5 h-5" />
            查看报告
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
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Mood Check-in */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">现在心情如何？</h2>
            <div className="flex items-center justify-between gap-2 mb-4">
              {moodLevels.map((level) => {
                const isSelected = selectedMood === level;
                const color = level <= 3 ? '#FF3B30' : level <= 5 ? '#FF9500' : level <= 7 ? '#F5A623' : '#34C759';
                return (
                  <motion.button
                    key={level}
                    onClick={() => setSelectedMood(level)}
                    className={`
                      w-10 h-10 rounded-xl font-semibold transition-all
                      ${isSelected ? 'text-white ring-2 ring-offset-2' : 'text-[var(--color-text-muted)] hover:bg-[var(--color-bg)]'}
                    `}
                    style={{
                      backgroundColor: isSelected ? color : undefined,
                      ringColor: isSelected ? color : undefined,
                    }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {level}
                  </motion.button>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-sm text-[var(--color-text-muted)]">
              <span className="flex items-center gap-1">
                <Frown className="w-4 h-4 text-[#FF3B30]" />
                很糟糕
              </span>
              <span className="flex items-center gap-1">
                <Meh className="w-4 h-4 text-[#F5A623]" />
                一般
              </span>
              <span className="flex items-center gap-1">
                <Smile className="w-4 h-4 text-[#34C759]" />
                很棒
              </span>
            </div>
          </motion.div>

          {/* Emotions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">你正在经历哪些情绪？</h2>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {emotions.map((emotion) => {
                const Icon = emotion.icon;
                const isSelected = selectedEmotions.includes(emotion.name);
                return (
                  <motion.button
                    key={emotion.name}
                    onClick={() => toggleEmotion(emotion.name)}
                    className={`
                      flex flex-col items-center gap-2 p-4 rounded-xl transition-all
                      ${isSelected ? 'ring-2 ring-offset-2' : 'hover:bg-[var(--color-bg)]'}
                    `}
                    style={{
                      backgroundColor: isSelected ? `${emotion.color}15` : undefined,
                      ringColor: isSelected ? emotion.color : undefined,
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon
                      className="w-8 h-8"
                      style={{ color: isSelected ? emotion.color : 'var(--color-text-muted)' }}
                    />
                    <span className={`text-sm ${isSelected ? 'font-medium' : 'text-[var(--color-text-muted)]'}`}
                      style={{ color: isSelected ? emotion.color : undefined }}
                    >
                      {emotion.name}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Journal */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-5 h-5 text-[#9B8EC5]" />
              <h2 className="font-semibold text-[var(--color-text)]">今日心情日记</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">
                  发生了什么？
                </label>
                <textarea
                  className="input min-h-[80px] resize-none"
                  placeholder="描述今天发生的事情..."
                  value={journalEvent}
                  onChange={(e) => setJournalEvent(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">
                  你的想法是什么？
                </label>
                <textarea
                  className="input min-h-[80px] resize-none"
                  placeholder="记录你的想法和感受..."
                  value={journalThoughts}
                  onChange={(e) => setJournalThoughts(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">
                  今天感恩的三件事
                </label>
                <div className="space-y-2">
                  {gratitude.map((item, index) => (
                    <input
                      key={index}
                      type="text"
                      className="input"
                      placeholder={`${index + 1}. `}
                      value={item}
                      onChange={(e) => {
                        const newGratitude = [...gratitude];
                        newGratitude[index] = e.target.value;
                        setGratitude(newGratitude);
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* CBT Exercise */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#4A90A4]" />
                <h2 className="font-semibold text-[var(--color-text)]">认知行为练习</h2>
              </div>
              <button
                onClick={() => setShowCBT(!showCBT)}
                className="text-sm text-[var(--color-primary)]"
              >
                {showCBT ? '收起' : '开始练习'}
              </button>
            </div>

            <AnimatePresence>
              {showCBT && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div className="p-4 rounded-xl bg-[#4A90A4]/10">
                    <p className="text-sm text-[#4A90A4] font-medium mb-2">
                      认知行为疗法（CBT）帮助你识别和改变消极的思维模式
                    </p>
                  </div>

                  <div>
                    <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">
                      1. 自动化思维（脑海中自动出现的想法）
                    </label>
                    <textarea
                      className="input min-h-[60px] resize-none"
                      placeholder="例如：我总是搞砸一切..."
                      value={automaticThought}
                      onChange={(e) => setAutomaticThought(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">
                      2. 识别认知扭曲
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {cognitiveDistortions.map((distortion) => (
                        <motion.button
                          key={distortion.name}
                          onClick={() => toggleDistortion(distortion.name)}
                          className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                            selectedDistortions.includes(distortion.name)
                              ? 'bg-[var(--color-primary)] text-white'
                              : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10 hover:text-[var(--color-primary)]'
                          }`}
                          whileHover={{ scale: 1.02 }}
                          title={distortion.description}
                        >
                          {distortion.name}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">
                      3. 理性回应（用更平衡的方式看待问题）
                    </label>
                    <textarea
                      className="input min-h-[60px] resize-none"
                      placeholder="例如：虽然这次没做好，但我之前也有成功的经历..."
                      value={rationalResponse}
                      onChange={(e) => setRationalResponse(e.target.value)}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Save Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="btn btn-primary w-full py-4"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Heart className="w-5 h-5" />
            )}
            {isSaving ? '保存中...' : '保存今日记录'}
          </motion.button>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Breathing Exercise */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Wind className="w-5 h-5 text-[#4DB896]" />
              <h2 className="font-semibold text-[var(--color-text)]">呼吸练习</h2>
            </div>
            <div className="flex flex-col items-center">
              <motion.div
                className="w-32 h-32 rounded-full bg-gradient-to-br from-[#4DB896] to-[#2D9D78] flex items-center justify-center mb-4 shadow-lg"
                animate={{
                  scale: breathingActive 
                    ? breathPhase === 'inhale' ? 1.2 
                    : breathPhase === 'hold' ? 1.2 
                    : 1
                    : 1,
                }}
                transition={{
                  duration: breathPhase === 'inhale' ? 4 : breathPhase === 'hold' ? 0.5 : 8,
                  ease: 'easeInOut',
                }}
              >
                <span className="text-white text-lg font-medium">
                  {breathingActive ? (
                    breathPhase === 'inhale' ? '吸气' : breathPhase === 'hold' ? '屏息' : '呼气'
                  ) : '开始'}
                </span>
              </motion.div>
              <p className="text-sm text-[var(--color-text-muted)] mb-4 text-center">
                4-7-8呼吸法：吸气4秒、屏息7秒、呼气8秒
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setBreathingActive(!breathingActive)}
                  className="btn btn-primary"
                >
                  {breathingActive ? (
                    <>
                      <Pause className="w-5 h-5" />
                      暂停
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      开始
                    </>
                  )}
                </button>
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setBreathingActive(false);
                    setBreathPhase('inhale');
                  }}
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Weekly Mood Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-[#F5A623]" />
              <h2 className="font-semibold text-[var(--color-text)]">本周心情</h2>
            </div>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)]" />
              </div>
            ) : weeklyMood.length === 0 || weeklyMood.every(d => d.value === 0) ? (
              <div className="text-center py-8 text-[var(--color-text-muted)]">
                <Brain className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>暂无本周数据</p>
                <p className="text-sm">记录心情后这里会显示趋势</p>
              </div>
            ) : (
              <>
                <div className="flex items-end justify-between h-32 gap-2">
                  {weeklyMood.map((day, index) => (
                    <div key={day.date || index} className="flex flex-col items-center gap-1 flex-1">
                      <motion.div
                        className="w-full rounded-t-lg"
                        style={{
                          height: day.value > 0 ? `${day.value * 10}%` : '4px',
                          backgroundColor: day.value <= 4 ? '#FF9500' : day.value <= 6 ? '#F5A623' : '#34C759',
                          opacity: day.value > 0 ? 1 : 0.3,
                        }}
                        initial={{ height: 0 }}
                        animate={{ height: day.value > 0 ? `${day.value * 10}%` : '4px' }}
                        transition={{ delay: 0.4 + index * 0.05 }}
                      />
                      <span className="text-xs text-[var(--color-text-muted)]">{day.day}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-[var(--color-text-muted)]">平均心情</span>
                  <span className="font-semibold" style={{ 
                    color: weekAverage <= 4 ? '#FF9500' : weekAverage <= 6 ? '#F5A623' : '#34C759' 
                  }}>
                    {weekAverage > 0 ? weekAverage.toFixed(1) : '-'}/10
                  </span>
                </div>
              </>
            )}
          </motion.div>

          {/* Coping Strategies */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="card p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-[#9B8EC5]" />
              <h2 className="font-semibold text-[var(--color-text)]">应对策略</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {copingStrategies.map((strategy) => (
                <motion.button
                  key={strategy}
                  className="px-3 py-2 rounded-full bg-[var(--color-bg)] text-sm text-[var(--color-text-secondary)] hover:bg-[#9B8EC5]/10 hover:text-[#9B8EC5] transition-colors"
                  whileHover={{ scale: 1.05 }}
                >
                  {strategy}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* AI Chat Button */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <motion.button
              onClick={startChat}
              className="w-full card p-6 gradient-calm text-white text-left hover:shadow-xl transition-shadow"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <MessageCircle className="w-5 h-5" />
                <h2 className="font-semibold">心理AI陪伴</h2>
              </div>
              <p className="text-sm opacity-90 mb-4">
                随时和AI助手倾诉，获得温暖的支持和专业的建议
              </p>
              <div className="py-3 bg-white/20 hover:bg-white/30 rounded-xl text-white font-medium transition-colors text-center">
                开始对话
              </div>
            </motion.button>
          </motion.div>
        </div>
      </div>
      
      {/* AI Chat Modal */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowChat(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[var(--color-bg-card)] rounded-3xl w-full max-w-2xl h-[80vh] overflow-hidden shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 border-b border-[var(--color-border-light)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#9B8EC5] to-[#7B6BA5] flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">心理健康助手</h2>
                    <p className="text-sm text-[var(--color-text-muted)]">温暖倾听，专业支持</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowChat(false)}
                  className="w-8 h-8 rounded-lg hover:bg-[var(--color-bg)] flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-[var(--color-text-muted)]" />
                </button>
              </div>
              
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {chatMessages.map((msg, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      msg.role === 'user' 
                        ? 'bg-[var(--color-primary)]'
                        : 'bg-gradient-to-br from-[#9B8EC5] to-[#7B6BA5]'
                    }`}>
                      {msg.role === 'user' ? (
                        <UserIcon className="w-4 h-4 text-white" />
                      ) : (
                        <Bot className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <div className={`max-w-[80%] p-4 rounded-2xl ${
                      msg.role === 'user'
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'bg-[var(--color-bg)]'
                    }`}>
                      {msg.role === 'user' ? (
                        <p className="text-sm whitespace-pre-wrap text-white">
                          {msg.content}
                        </p>
                      ) : (
                        <div className="markdown-content text-sm">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#9B8EC5] to-[#7B6BA5] flex items-center justify-center">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="p-4 rounded-2xl bg-[var(--color-bg)]">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-[var(--color-text-muted)] animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 rounded-full bg-[var(--color-text-muted)] animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 rounded-full bg-[var(--color-text-muted)] animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <div ref={chatEndRef} />
              </div>
              
              {/* Input */}
              <div className="p-4 border-t border-[var(--color-border-light)]">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendChatMessage()}
                    placeholder="说说你的想法..."
                    className="input flex-1"
                    disabled={isTyping}
                  />
                  <button
                    onClick={sendChatMessage}
                    disabled={!chatInput.trim() || isTyping}
                    className="btn btn-primary p-3"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                
                {/* 保存对话功能 */}
                {chatMessages.length > 1 && (
                  <div className="mt-3">
                    <ReportActions
                      type="mental"
                      title={`心理咨询对话记录 - ${new Date().toLocaleDateString('zh-CN')}`}
                      content={chatMessages.map(msg => 
                        `**${msg.role === 'user' ? '我' : 'AI助手'}**：${msg.content}`
                      ).join('\n\n')}
                      context={{ emotions: selectedEmotions }}
                      aiProvider="AI"
                    />
                  </div>
                )}
                
                <p className="text-xs text-[var(--color-text-muted)] text-center mt-3">
                  AI助手仅提供情感支持，如有严重心理问题请寻求专业帮助
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
