'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Pill,
  Plus,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Bell,
  Search,
  Filter,
  MoreVertical,
  X,
  Camera,
  FileText,
  Shield,
  Zap,
  Loader2,
  Trash2,
  Sparkles,
  Mic,
  MicOff,
  Image as ImageIcon,
  ChevronRight,
  Info,
  Check,
  History,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import ReportActions from '@/components/ReportActions';

interface Medication {
  _id: string;
  name: string;
  dosage: string;
  dosagePerUnit?: number;
  unit?: string;
  quantity?: number;
  frequency: string;
  timeOfDay: string[];
  purpose: string;
  startDate: string;
  isActive: boolean;
  prescribedBy?: string;
  notes?: string;
}

interface MedicineInfo {
  name: string;
  brand?: string;
  specification?: string;
  dosagePerUnit?: number;
  unit?: string;
  form?: string;
  usage?: string;
  indications?: string[];
  sideEffects?: string[];
  commonDosages?: string[];
}

// 常用药品模板
const quickMedicines = [
  { name: '布洛芬', spec: '0.2g/片', usage: '止痛退烧' },
  { name: '阿莫西林', spec: '0.5g/粒', usage: '消炎抗菌' },
  { name: '维生素C', spec: '100mg/片', usage: '补充维C' },
  { name: '感康', spec: '1片', usage: '感冒' },
  { name: '蒙脱石散', spec: '3g/袋', usage: '止泻' },
  { name: '藿香正气水', spec: '10ml/支', usage: '中暑' },
];

const frequencyOptions = [
  { label: '每天一次', value: '每日一次', times: 1 },
  { label: '每天两次', value: '每日两次', times: 2 },
  { label: '每天三次', value: '每日三次', times: 3 },
  { label: '需要时吃', value: '需要时服用', times: 0 },
];

// 剂型对应的单位选项
const formUnitMap: Record<string, { unit: string; options: number[]; step: number }> = {
  '片剂': { unit: '片', options: [0.5, 1, 1.5, 2, 3], step: 0.5 },
  '胶囊': { unit: '粒', options: [1, 2, 3, 4], step: 1 },
  '颗粒': { unit: '包', options: [0.5, 1, 2, 3], step: 0.5 },
  '颗粒剂': { unit: '包', options: [0.5, 1, 2, 3], step: 0.5 },
  '散剂': { unit: '袋', options: [0.5, 1, 2, 3], step: 0.5 },
  '口服液': { unit: 'ml', options: [5, 10, 15, 20, 30], step: 5 },
  '糖浆': { unit: 'ml', options: [5, 10, 15, 20, 30], step: 5 },
  '滴剂': { unit: '滴', options: [5, 10, 15, 20, 30], step: 5 },
  '注射剂': { unit: '支', options: [1, 2], step: 1 },
  '膏剂': { unit: '次', options: [1, 2, 3], step: 1 },
  '贴剂': { unit: '贴', options: [1, 2], step: 1 },
  '栓剂': { unit: '枚', options: [1, 2], step: 1 },
  '丸剂': { unit: '丸', options: [3, 6, 9, 12], step: 3 },
  '软膏': { unit: '次', options: [1, 2, 3], step: 1 },
  '喷雾剂': { unit: '喷', options: [1, 2, 3, 4], step: 1 },
  '气雾剂': { unit: '喷', options: [1, 2, 3, 4], step: 1 },
  '默认': { unit: '片/粒', options: [0.5, 1, 1.5, 2, 3], step: 0.5 },
};

// 获取剂型对应的单位信息
const getUnitInfo = (form: string | undefined) => {
  if (!form) return formUnitMap['默认'];
  // 尝试匹配
  for (const [key, value] of Object.entries(formUnitMap)) {
    if (form.includes(key) || key.includes(form)) {
      return value;
    }
  }
  return formUnitMap['默认'];
};

const colorPalette = [
  '#E8846C', '#4A90A4', '#9B8EC5', '#F5A623', '#34C759', '#FF3B30', '#6BADC0', '#D4A5A5'
];

export default function MedicationPage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showInteractionModal, setShowInteractionModal] = useState(false);
  const [selectedMed, setSelectedMed] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [interactionResult, setInteractionResult] = useState<string>('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // 简化录入模式
  const [inputMode, setInputMode] = useState<'simple' | 'voice' | 'photo' | 'advanced'>('simple');
  const [voiceInput, setVoiceInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognizedMedicine, setRecognizedMedicine] = useState<MedicineInfo | null>(null);
  
  // 识别确认模态框
  const [showRecognitionConfirm, setShowRecognitionConfirm] = useState(false);
  const [recognitionStep, setRecognitionStep] = useState<'recognizing' | 'confirm' | 'dosage'>('recognizing');
  const [selectedUnit, setSelectedUnit] = useState('片');
  const [selectedDosageOption, setSelectedDosageOption] = useState<number>(1);
  
  // 简化表单
  const [simpleName, setSimpleName] = useState('');
  const [simpleQuantity, setSimpleQuantity] = useState(1);
  const [simpleFrequency, setSimpleFrequency] = useState('每日一次');
  const [showMedicineInfo, setShowMedicineInfo] = useState(false);
  
  // 高级表单
  const [newMed, setNewMed] = useState({
    name: '',
    dosage: '',
    frequency: '每日一次',
    timeOfDay: ['08:00'],
    purpose: '',
    prescribedBy: '',
    notes: '',
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  
  // 加载药物列表
  const loadMedications = useCallback(async () => {
    try {
      const response = await fetch('/api/medications?active=true');
      if (response.ok) {
        const data = await response.json();
        setMedications(data.medications);
      }
    } catch (error) {
      console.error('Failed to load medications:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    loadMedications();
  }, [loadMedications]);
  
  // 搜索药品信息
  const searchMedicineInfo = async (name: string) => {
    if (!name.trim()) return;
    
    setIsRecognizing(true);
    setShowMedicineInfo(true);
    
    try {
      const formData = new FormData();
      formData.append('medicineName', name);
      
      const response = await fetch('/api/ai/recognize-medicine', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.success && data.medicine) {
        setRecognizedMedicine(data.medicine);
      }
    } catch (error) {
      console.error('Search medicine error:', error);
    } finally {
      setIsRecognizing(false);
    }
  };
  
  // 图片识别
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // 打开确认模态框，显示识别中状态
    setShowRecognitionConfirm(true);
    setRecognitionStep('recognizing');
    setInputMode('photo');
    setIsRecognizing(true);
    
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await fetch('/api/ai/recognize-medicine', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.success && data.medicine) {
        setRecognizedMedicine(data.medicine);
        setSimpleName(data.medicine.name || '');
        
        // 根据剂型设置默认单位和数量
        const unitInfo = getUnitInfo(data.medicine.form);
        setSelectedUnit(unitInfo.unit);
        setSelectedDosageOption(unitInfo.options[1] || 1);
        
        // 切换到确认步骤
        setRecognitionStep('confirm');
      } else if (data.error) {
        setMessage({ type: 'error', text: data.error });
        setShowRecognitionConfirm(false);
      }
    } catch (error) {
      console.error('Image recognition error:', error);
      setMessage({ type: 'error', text: '图片识别失败' });
      setShowRecognitionConfirm(false);
    } finally {
      setIsRecognizing(false);
    }
    
    // 清空 input，允许重复选择同一文件
    if (e.target) {
      e.target.value = '';
    }
  };
  
  // 语音输入
  const toggleVoiceInput = () => {
    if (isRecording) {
      // 停止录音
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
    } else {
      // 开始录音
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.lang = 'zh-CN';
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        
        recognitionRef.current.onresult = async (event: any) => {
          const transcript = event.results[0][0].transcript;
          setVoiceInput(transcript);
          setIsRecording(false);
          
          // 解析语音输入
          await parseVoiceInput(transcript);
        };
        
        recognitionRef.current.onerror = () => {
          setIsRecording(false);
          setMessage({ type: 'error', text: '语音识别失败，请重试' });
        };
        
        recognitionRef.current.start();
        setIsRecording(true);
        setInputMode('voice');
      } else {
        setMessage({ type: 'error', text: '您的浏览器不支持语音输入' });
      }
    }
  };
  
  // 解析语音输入
  const parseVoiceInput = async (text: string) => {
    setIsRecognizing(true);
    
    try {
      const response = await fetch('/api/ai/voice-input', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, type: 'medication' }),
      });
      
      const data = await response.json();
      
      if (data.success && data.parsed) {
        const parsed = data.parsed;
        if (parsed.medications && parsed.medications.length > 0) {
          const med = parsed.medications[0];
          setSimpleName(med.name || '');
          setSimpleQuantity(med.quantity || 1);
          
          // 搜索药品详情
          if (med.name) {
            await searchMedicineInfo(med.name);
          }
        }
      }
    } catch (error) {
      console.error('Parse voice error:', error);
    } finally {
      setIsRecognizing(false);
    }
  };
  
  // 快速添加药物
  const handleQuickAdd = async (medicine: typeof quickMedicines[0]) => {
    setSimpleName(medicine.name);
    setShowMedicineInfo(true);
    await searchMedicineInfo(medicine.name);
  };
  
  // 简化添加药物
  const handleSimpleAdd = async () => {
    if (!simpleName.trim()) {
      setMessage({ type: 'error', text: '请输入药物名称' });
      return;
    }
    
    setIsSaving(true);
    setMessage(null);
    
    try {
      // 构建剂量描述
      let dosage = `${simpleQuantity}`;
      if (recognizedMedicine) {
        if (recognizedMedicine.form) {
          dosage += recognizedMedicine.form === '片剂' ? '片' : 
                   recognizedMedicine.form === '胶囊' ? '粒' : 
                   recognizedMedicine.form === '口服液' ? 'ml' : '份';
        } else {
          dosage += '片';
        }
        if (recognizedMedicine.specification) {
          dosage += ` (${recognizedMedicine.specification})`;
        }
      } else {
        dosage += '片';
      }
      
      const medData = {
        name: simpleName,
        dosage,
        dosagePerUnit: recognizedMedicine?.dosagePerUnit,
        unit: recognizedMedicine?.unit,
        quantity: simpleQuantity,
        frequency: simpleFrequency,
        timeOfDay: simpleFrequency === '每日三次' ? ['08:00', '12:00', '18:00'] :
                   simpleFrequency === '每日两次' ? ['08:00', '18:00'] :
                   simpleFrequency === '每日一次' ? ['08:00'] : [],
        purpose: recognizedMedicine?.indications?.[0] || '',
        notes: recognizedMedicine?.usage || '',
      };
      
      const response = await fetch('/api/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(medData),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '药物添加成功！' });
        setShowAddModal(false);
        resetForm();
        loadMedications();
      } else {
        setMessage({ type: 'error', text: data.error || '添加失败' });
      }
    } catch (error) {
      console.error('Add medication error:', error);
      setMessage({ type: 'error', text: '添加失败，请稍后重试' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 确认识别结果并添加药物
  const handleConfirmRecognition = async () => {
    if (!recognizedMedicine?.name && !simpleName.trim()) {
      setMessage({ type: 'error', text: '请确认药物名称' });
      return;
    }
    
    setIsSaving(true);
    setMessage(null);
    
    try {
      const medName = simpleName.trim() || recognizedMedicine?.name || '';
      
      // 构建剂量描述
      let dosage = `${selectedDosageOption}${selectedUnit}`;
      if (recognizedMedicine?.specification) {
        dosage += ` (${recognizedMedicine.specification})`;
      }
      
      const medData = {
        name: medName,
        dosage,
        dosagePerUnit: recognizedMedicine?.dosagePerUnit,
        unit: selectedUnit,
        quantity: selectedDosageOption,
        frequency: simpleFrequency,
        timeOfDay: simpleFrequency === '每日三次' ? ['08:00', '12:00', '18:00'] :
                   simpleFrequency === '每日两次' ? ['08:00', '18:00'] :
                   simpleFrequency === '每日一次' ? ['08:00'] : [],
        purpose: recognizedMedicine?.indications?.[0] || '',
        notes: recognizedMedicine?.usage || '',
      };
      
      const response = await fetch('/api/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(medData),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: `${medName} 添加成功！每次${selectedDosageOption}${selectedUnit}，${simpleFrequency}` });
        setShowRecognitionConfirm(false);
        resetForm();
        loadMedications();
      } else {
        setMessage({ type: 'error', text: data.error || '添加失败' });
      }
    } catch (error) {
      console.error('Add medication error:', error);
      setMessage({ type: 'error', text: '添加失败，请稍后重试' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 高级添加药物
  const handleAdvancedAdd = async () => {
    if (!newMed.name || !newMed.dosage) {
      setMessage({ type: 'error', text: '请填写药物名称和剂量' });
      return;
    }
    
    setIsSaving(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMed),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '药物添加成功！' });
        setShowAddModal(false);
        resetForm();
        loadMedications();
      } else {
        setMessage({ type: 'error', text: data.error || '添加失败' });
      }
    } catch (error) {
      console.error('Add medication error:', error);
      setMessage({ type: 'error', text: '添加失败，请稍后重试' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 重置表单
  const resetForm = () => {
    setSimpleName('');
    setSimpleQuantity(1);
    setSimpleFrequency('每日一次');
    setRecognizedMedicine(null);
    setShowMedicineInfo(false);
    setVoiceInput('');
    setInputMode('simple');
    setNewMed({
      name: '',
      dosage: '',
      frequency: '每日一次',
      timeOfDay: ['08:00'],
      purpose: '',
      prescribedBy: '',
      notes: '',
    });
  };
  
  // 删除药物
  const handleDeleteMedication = async (id: string) => {
    if (!confirm('确定要删除这个药物吗？')) return;
    
    try {
      const response = await fetch(`/api/medications?id=${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setMessage({ type: 'success', text: '药物已删除' });
        loadMedications();
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.error || '删除失败' });
      }
    } catch (error) {
      console.error('Delete medication error:', error);
      setMessage({ type: 'error', text: '删除失败' });
    }
  };
  
  // AI药物相互作用检查
  const checkDrugInteractions = async () => {
    if (medications.length < 2) {
      setMessage({ type: 'error', text: '至少需要两种药物才能检查相互作用' });
      return;
    }
    
    setIsChecking(true);
    setShowInteractionModal(true);
    setInteractionResult('');
    
    try {
      const drugNames = medications.map(m => m.name);
      
      const response = await fetch('/api/ai/drugs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drugs: drugNames }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setInteractionResult(data.analysis);
      } else {
        setInteractionResult(data.error || 'AI分析失败，请稍后重试');
      }
    } catch (error) {
      console.error('Drug interaction check error:', error);
      setInteractionResult('检查失败，请稍后重试');
    } finally {
      setIsChecking(false);
    }
  };
  
  // 过滤药物
  const filteredMedications = medications.filter(med =>
    med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.purpose?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // 获取药物颜色
  const getMedColor = (index: number) => colorPalette[index % colorPalette.length];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#E8846C]/10 flex items-center justify-center">
            <Pill className="w-7 h-7 text-[#E8846C]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">用药管家</h1>
            <p className="text-[var(--color-text-secondary)]">拍照识别、语音录入、智能提醒</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageUpload}
          />
          <button 
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Camera className="w-5 h-5" />
            拍照识别
          </button>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus className="w-5 h-5" />
            添加药物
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

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-[#34C759]/10 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-[#34C759]" />
            </div>
            <span className="text-2xl font-bold text-[#34C759]">100%</span>
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">今日用药依从性</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-[#4A90A4]/10 flex items-center justify-center">
              <Pill className="w-6 h-6 text-[#4A90A4]" />
            </div>
            <span className="text-2xl font-bold text-[var(--color-text)]">{medications.length}</span>
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">正在服用药物</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-[#F5A623]/10 flex items-center justify-center">
              <Bell className="w-6 h-6 text-[#F5A623]" />
            </div>
            <span className="text-2xl font-bold text-[var(--color-text)]">0</span>
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">今日待服药</p>
        </div>

        <div className="card p-5 cursor-pointer hover:shadow-lg transition-shadow" onClick={checkDrugInteractions}>
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-[#FF3B30]/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-[#FF3B30]" />
            </div>
            <Sparkles className="w-5 h-5 text-[var(--color-primary)]" />
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">AI相互作用检查</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Medication List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[var(--color-text)]">我的药物清单</h2>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
                <input
                  type="text"
                  placeholder="搜索药物..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-9 py-2 text-sm w-48"
                />
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="card p-12 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--color-primary)]" />
            </div>
          ) : filteredMedications.length === 0 ? (
            <div className="card p-12 text-center">
              <Pill className="w-16 h-16 mx-auto mb-4 text-[var(--color-text-muted)] opacity-50" />
              <p className="text-[var(--color-text-secondary)]">
                {searchTerm ? '没有找到匹配的药物' : '暂无药物记录'}
              </p>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">
                试试拍照识别药盒，或直接说"吃了两片阿莫西林"
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMedications.map((med, index) => {
                const color = getMedColor(index);
                return (
                  <motion.div
                    key={med._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + index * 0.05 }}
                    className="card p-5 cursor-pointer"
                    onClick={() => setSelectedMed(selectedMed === med._id ? null : med._id)}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center"
                        style={{ backgroundColor: `${color}15` }}
                      >
                        <Pill className="w-7 h-7" style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-[var(--color-text)]">{med.name}</h3>
                          <span className="text-sm text-[var(--color-text-muted)]">{med.dosage}</span>
                        </div>
                        <p className="text-sm text-[var(--color-text-secondary)]">{med.purpose || '未设置用途'}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <div className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                            <Clock className="w-3 h-3" />
                            {med.timeOfDay?.join('、') || '未设置'}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                            <Calendar className="w-3 h-3" />
                            {med.frequency}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          className="btn btn-ghost p-2 text-red-500 hover:bg-red-500/10"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteMedication(med._id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <AnimatePresence>
                      {selectedMed === med._id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 mt-4 border-t border-[var(--color-border-light)]">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-xs text-[var(--color-text-muted)] mb-1">服用方式</p>
                                <p className="text-sm text-[var(--color-text)]">{med.frequency}</p>
                              </div>
                              <div>
                                <p className="text-xs text-[var(--color-text-muted)] mb-1">开始日期</p>
                                <p className="text-sm text-[var(--color-text)]">
                                  {new Date(med.startDate).toLocaleDateString('zh-CN')}
                                </p>
                              </div>
                              {med.notes && (
                                <div className="col-span-2">
                                  <p className="text-xs text-[var(--color-text-muted)] mb-1">备注</p>
                                  <p className="text-sm text-[var(--color-text)]">{med.notes}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Add */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <h2 className="font-semibold text-[var(--color-text)] mb-4">常用药品</h2>
            <div className="grid grid-cols-2 gap-2">
              {quickMedicines.map((med) => (
                <motion.button
                  key={med.name}
                  onClick={() => {
                    handleQuickAdd(med);
                    setShowAddModal(true);
                  }}
                  className="p-3 rounded-xl bg-[var(--color-bg)] hover:bg-[var(--color-primary)]/10 text-left transition-colors group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <p className="font-medium text-sm text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                    {med.name}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">{med.usage}</p>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* AI Interaction Check */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <motion.button
              onClick={checkDrugInteractions}
              disabled={isChecking || medications.length < 2}
              className="w-full card p-6 hover:shadow-lg transition-shadow group text-left disabled:opacity-50"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-400 to-orange-500 flex items-center justify-center shadow-lg shadow-red-500/20">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[var(--color-text)] group-hover:text-[var(--color-primary)] transition-colors">
                    AI 药物相互作用检查
                  </h3>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {medications.length < 2 ? '添加至少2种药物' : '检查您的药物是否安全'}
                  </p>
                </div>
                <Sparkles className="w-5 h-5 text-[var(--color-text-muted)] group-hover:text-[var(--color-primary)]" />
              </div>
            </motion.button>
          </motion.div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="card p-6 bg-gradient-to-br from-emerald-500/10 to-teal-500/10"
          >
            <h3 className="font-semibold text-[var(--color-text)] mb-3">💡 快捷录入提示</h3>
            <ul className="space-y-2 text-sm text-[var(--color-text-secondary)]">
              <li className="flex items-start gap-2">
                <Camera className="w-4 h-4 mt-0.5 text-emerald-500" />
                拍照药盒，自动识别名称规格
              </li>
              <li className="flex items-start gap-2">
                <Mic className="w-4 h-4 mt-0.5 text-emerald-500" />
                说"吃了两片布洛芬"即可记录
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-0.5 text-emerald-500" />
                只需输入药名，AI帮你补全信息
              </li>
            </ul>
          </motion.div>
        </div>
      </div>

      {/* Recognition Confirm Modal - 识别确认弹窗 */}
      <AnimatePresence>
        {showRecognitionConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => {
              if (!isRecognizing) {
                setShowRecognitionConfirm(false);
                resetForm();
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-[var(--color-bg-card)] rounded-2xl w-full max-w-md overflow-hidden shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 识别中状态 */}
              {recognitionStep === 'recognizing' && (
                <div className="p-8 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-[var(--color-primary)] animate-spin" />
                  </div>
                  <h3 className="text-xl font-semibold text-[var(--color-text)] mb-2">
                    正在识别药品...
                  </h3>
                  <p className="text-[var(--color-text-muted)]">
                    AI正在分析图片中的药品信息
                  </p>
                </div>
              )}
              
              {/* 确认药品信息 */}
              {recognitionStep === 'confirm' && recognizedMedicine && (
                <>
                  <div className="p-6 border-b border-[var(--color-border-light)] bg-gradient-to-r from-emerald-500/10 to-teal-500/10">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-[var(--color-text)] truncate">
                          {recognizedMedicine.name || '未能识别药名'}
                        </h3>
                        {recognizedMedicine.brand && (
                          <p className="text-sm text-[var(--color-text-secondary)]">{recognizedMedicine.brand}</p>
                        )}
                        <div className="flex flex-wrap gap-2 mt-2">
                          {recognizedMedicine.form && (
                            <span className="px-2 py-0.5 rounded-full text-xs bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                              {recognizedMedicine.form}
                            </span>
                          )}
                          {recognizedMedicine.specification && (
                            <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/10 text-amber-600">
                              {recognizedMedicine.specification}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-5">
                    {/* 药名确认/修改 */}
                    <div>
                      <label className="text-sm font-medium text-[var(--color-text)] block mb-2">
                        药品名称
                      </label>
                      <input
                        type="text"
                        className="input"
                        value={simpleName}
                        onChange={(e) => setSimpleName(e.target.value)}
                        placeholder="确认或修改药品名称"
                      />
                    </div>
                    
                    {/* 用量选择 */}
                    <div>
                      <label className="text-sm font-medium text-[var(--color-text)] block mb-3">
                        每次吃多少？
                      </label>
                      <div className="grid grid-cols-5 gap-2">
                        {getUnitInfo(recognizedMedicine.form).options.map((opt) => (
                          <button
                            key={opt}
                            onClick={() => setSelectedDosageOption(opt)}
                            className={`py-3 rounded-xl text-center font-medium transition-all ${
                              selectedDosageOption === opt
                                ? 'bg-[var(--color-primary)] text-white shadow-lg scale-105'
                                : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10'
                            }`}
                          >
                            <span className="text-lg">{opt}</span>
                            <span className="text-xs block opacity-80">{selectedUnit}</span>
                          </button>
                        ))}
                      </div>
                      {/* 自定义数量 */}
                      <div className="mt-3 flex items-center gap-3">
                        <span className="text-sm text-[var(--color-text-muted)]">或自定义：</span>
                        <div className="flex items-center gap-2 flex-1">
                          <button
                            onClick={() => setSelectedDosageOption(Math.max(0.5, selectedDosageOption - getUnitInfo(recognizedMedicine.form).step))}
                            className="w-10 h-10 rounded-lg bg-[var(--color-bg)] hover:bg-[var(--color-primary)]/10 text-lg font-semibold transition-colors"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            className="input text-center w-20"
                            value={selectedDosageOption}
                            onChange={(e) => setSelectedDosageOption(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                            step={getUnitInfo(recognizedMedicine.form).step}
                            min="0.5"
                          />
                          <button
                            onClick={() => setSelectedDosageOption(selectedDosageOption + getUnitInfo(recognizedMedicine.form).step)}
                            className="w-10 h-10 rounded-lg bg-[var(--color-bg)] hover:bg-[var(--color-primary)]/10 text-lg font-semibold transition-colors"
                          >
                            +
                          </button>
                          <span className="text-[var(--color-text-muted)]">{selectedUnit}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* 服用频率 */}
                    <div>
                      <label className="text-sm font-medium text-[var(--color-text)] block mb-3">
                        多久吃一次？
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {frequencyOptions.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => setSimpleFrequency(opt.value)}
                            className={`p-3 rounded-xl text-sm font-medium transition-all ${
                              simpleFrequency === opt.value
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {/* 用药摘要 */}
                    <div className="p-4 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border-light)]">
                      <p className="text-sm text-[var(--color-text-muted)] mb-1">用药方案：</p>
                      <p className="font-medium text-[var(--color-text)]">
                        {simpleName || recognizedMedicine.name} - 每次 <span className="text-[var(--color-primary)]">{selectedDosageOption}{selectedUnit}</span>
                        {recognizedMedicine.specification && ` (${recognizedMedicine.specification})`}，
                        <span className="text-[var(--color-primary)]">{simpleFrequency}</span>
                      </p>
                    </div>
                    
                    {/* 操作按钮 */}
                    <div className="flex gap-3 pt-2">
                      <button
                        className="btn btn-secondary flex-1"
                        onClick={() => {
                          setShowRecognitionConfirm(false);
                          resetForm();
                        }}
                      >
                        取消
                      </button>
                      <button
                        className="btn btn-primary flex-1"
                        onClick={handleConfirmRecognition}
                        disabled={isSaving}
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            保存中...
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            确认添加
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Medication Modal - Simplified */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => {
              setShowAddModal(false);
              resetForm();
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[var(--color-bg-card)] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-[var(--color-border-light)]">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-[var(--color-text)]">添加药物</h2>
                  <button
                    className="btn btn-ghost p-2"
                    onClick={() => {
                      setShowAddModal(false);
                      resetForm();
                    }}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                {/* Input Mode Tabs */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setInputMode('simple')}
                    className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-colors ${
                      inputMode === 'simple' 
                        ? 'bg-[var(--color-primary)] text-white' 
                        : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    简单录入
                  </button>
                  <button
                    onClick={toggleVoiceInput}
                    className={`py-2 px-4 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                      isRecording 
                        ? 'bg-red-500 text-white' 
                        : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    语音
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="py-2 px-4 rounded-xl text-sm font-medium transition-colors bg-[var(--color-bg)] text-[var(--color-text-secondary)] flex items-center gap-2"
                  >
                    <ImageIcon className="w-4 h-4" />
                    拍照
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                {/* Voice Input Display */}
                {voiceInput && (
                  <div className="p-4 rounded-xl bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20">
                    <p className="text-sm text-[var(--color-primary)]">
                      <Mic className="w-4 h-4 inline mr-2" />
                      识别结果：{voiceInput}
                    </p>
                  </div>
                )}
                
                {isRecording && (
                  <div className="p-8 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500 flex items-center justify-center animate-pulse">
                      <Mic className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-red-500 font-medium">正在录音...</p>
                    <p className="text-sm text-[var(--color-text-muted)] mt-1">
                      说"吃了两片阿莫西林"这样的话
                    </p>
                  </div>
                )}
                
                {!isRecording && (
                  <>
                    {/* Simple Input */}
                    <div>
                      <label className="text-sm font-medium text-[var(--color-text)] block mb-2">
                        药物名称
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          className="input pr-24"
                          placeholder="输入药名，如：布洛芬"
                          value={simpleName}
                          onChange={(e) => setSimpleName(e.target.value)}
                          onBlur={() => {
                            if (simpleName.trim() && !recognizedMedicine) {
                              searchMedicineInfo(simpleName);
                            }
                          }}
                        />
                        <button
                          className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-sm hover:bg-[var(--color-primary)]/20 transition-colors"
                          onClick={() => searchMedicineInfo(simpleName)}
                          disabled={isRecognizing}
                        >
                          {isRecognizing ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            '搜索'
                          )}
                        </button>
                      </div>
                    </div>
                    
                    {/* Recognized Medicine Info */}
                    <AnimatePresence>
                      {showMedicineInfo && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          {isRecognizing ? (
                            <div className="p-4 rounded-xl bg-[var(--color-bg)] text-center">
                              <Loader2 className="w-6 h-6 animate-spin text-[var(--color-primary)] mx-auto mb-2" />
                              <p className="text-sm text-[var(--color-text-muted)]">AI正在识别药品信息...</p>
                            </div>
                          ) : recognizedMedicine ? (
                            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                              <div className="flex items-start gap-3">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />
                                <div className="flex-1">
                                  <p className="font-medium text-[var(--color-text)]">
                                    {recognizedMedicine.name}
                                    {recognizedMedicine.brand && ` (${recognizedMedicine.brand})`}
                                  </p>
                                  {recognizedMedicine.specification && (
                                    <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                                      规格：{recognizedMedicine.specification}
                                    </p>
                                  )}
                                  {recognizedMedicine.usage && (
                                    <p className="text-sm text-[var(--color-text-secondary)]">
                                      用法：{recognizedMedicine.usage}
                                    </p>
                                  )}
                                  {recognizedMedicine.indications && recognizedMedicine.indications.length > 0 && (
                                    <p className="text-sm text-[var(--color-text-secondary)]">
                                      适应症：{recognizedMedicine.indications.slice(0, 3).join('、')}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="p-4 rounded-xl bg-[var(--color-bg)]">
                              <p className="text-sm text-[var(--color-text-muted)] text-center">
                                输入药名后自动获取药品信息
                              </p>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {/* Quantity - Simplified */}
                    <div>
                      <label className="text-sm font-medium text-[var(--color-text)] block mb-2">
                        每次吃几片/粒？
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSimpleQuantity(Math.max(0.5, simpleQuantity - 0.5))}
                          className="w-12 h-12 rounded-xl bg-[var(--color-bg)] hover:bg-[var(--color-primary)]/10 text-xl font-semibold transition-colors"
                        >
                          -
                        </button>
                        <div className="flex-1 text-center">
                          <span className="text-3xl font-bold text-[var(--color-text)]">{simpleQuantity}</span>
                          <span className="text-[var(--color-text-muted)] ml-2">
                            {recognizedMedicine?.form === '胶囊' ? '粒' : 
                             recognizedMedicine?.form === '口服液' ? 'ml' : '片'}
                          </span>
                        </div>
                        <button
                          onClick={() => setSimpleQuantity(simpleQuantity + 0.5)}
                          className="w-12 h-12 rounded-xl bg-[var(--color-bg)] hover:bg-[var(--color-primary)]/10 text-xl font-semibold transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    
                    {/* Frequency - Simplified */}
                    <div>
                      <label className="text-sm font-medium text-[var(--color-text)] block mb-2">
                        多久吃一次？
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {frequencyOptions.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => setSimpleFrequency(opt.value)}
                            className={`p-3 rounded-xl text-sm font-medium transition-colors ${
                              simpleFrequency === opt.value
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/10'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {/* Summary */}
                    {simpleName && (
                      <div className="p-4 rounded-xl bg-[var(--color-bg)]">
                        <p className="text-sm text-[var(--color-text-muted)] mb-1">将添加：</p>
                        <p className="font-medium text-[var(--color-text)]">
                          {simpleName} - 每次{simpleQuantity}{recognizedMedicine?.form === '胶囊' ? '粒' : '片'}
                          {recognizedMedicine?.specification && ` (${recognizedMedicine.specification})`}
                          ，{simpleFrequency}
                        </p>
                      </div>
                    )}
                  </>
                )}
                
                {/* Actions */}
                {!isRecording && (
                  <div className="flex gap-3 pt-2">
                    <button
                      className="btn btn-secondary flex-1"
                      onClick={() => {
                        setShowAddModal(false);
                        resetForm();
                      }}
                    >
                      取消
                    </button>
                    <button
                      className="btn btn-primary flex-1"
                      onClick={handleSimpleAdd}
                      disabled={isSaving || !simpleName.trim()}
                    >
                      {isSaving ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Check className="w-5 h-5" />
                          添加
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drug Interaction Modal */}
      <AnimatePresence>
        {showInteractionModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowInteractionModal(false)}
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
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-400 to-orange-500 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">AI 药物相互作用分析</h2>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      检查 {medications.length} 种药物
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowInteractionModal(false)}
                  className="w-8 h-8 rounded-lg hover:bg-[var(--color-bg)] flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-[var(--color-text-muted)]" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[55vh]">
                {isChecking ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-10 h-10 animate-spin text-[var(--color-primary)] mb-4" />
                    <p className="text-[var(--color-text-secondary)]">AI正在分析药物相互作用...</p>
                  </div>
                ) : (
                  <div className="prose prose-sm max-w-none text-[var(--color-text-secondary)]">
                    <div className="mb-4 p-4 rounded-xl bg-[var(--color-bg)]">
                      <p className="text-sm font-medium text-[var(--color-text)] mb-2">检查的药物：</p>
                      <div className="flex flex-wrap gap-2">
                        {medications.map((med, index) => (
                          <span
                            key={med._id}
                            className="px-3 py-1 rounded-full text-sm text-white"
                            style={{ backgroundColor: getMedColor(index) }}
                          >
                            {med.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="markdown-content">
                      <ReactMarkdown>{interactionResult}</ReactMarkdown>
                    </div>
                    
                    {/* 保存和导出操作 */}
                    {interactionResult && (
                      <ReportActions
                        type="medication"
                        title={`药物相互作用分析 - ${medications.map(m => m.name).join('、')}`}
                        content={interactionResult}
                        context={{ medications: medications.map(m => m.name) }}
                        aiProvider="Deepseek"
                      />
                    )}
                  </div>
                )}
              </div>
              <div className="p-4 border-t border-[var(--color-border-light)] bg-[var(--color-bg)]">
                <p className="text-xs text-[var(--color-text-muted)] text-center">
                  <AlertTriangle className="w-3 h-3 inline mr-1" />
                  AI分析仅供参考，如有疑问请咨询专业医生或药师
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
