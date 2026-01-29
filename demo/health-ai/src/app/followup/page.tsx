'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Stethoscope,
  Plus,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Activity,
  Thermometer,
  Heart,
  Sparkles,
  Loader2,
  X,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Trash2,
  FileText,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import ReportActions from '@/components/ReportActions';

interface FollowUp {
  _id: string;
  procedureType: string;
  procedureDate: string;
  hospital: string;
  doctor: string;
  phase: 'acute' | 'recovery' | 'maintenance';
  checkpoints: {
    date: string;
    overallRisk: 'low' | 'medium' | 'high';
    recommendation: string;
    vitalSigns?: {
      temperature?: number;
      bloodPressure?: { systolic: number; diastolic: number };
      heartRate?: number;
    };
    woundStatus?: {
      redness: number;
      swelling: number;
      discharge: boolean;
      pain: number;
    };
    painLevel?: number;
    notes?: string;
  }[];
  medications: { name: string; dosage: string; frequency: string }[];
  isActive: boolean;
}

const procedureTypes = [
  '阑尾切除术', '胆囊切除术', '髋关节置换术', '膝关节置换术',
  '心脏支架手术', '剖宫产', '骨折内固定', '胃肠手术', '其他'
];

const phaseLabels = {
  acute: { label: '急性期', color: '#FF3B30', desc: '术后1-7天' },
  recovery: { label: '恢复期', color: '#F5A623', desc: '术后1-4周' },
  maintenance: { label: '维护期', color: '#34C759', desc: '术后1个月以上' },
};

export default function FollowUpPage() {
  // 新建表单
  const [procedureType, setProcedureType] = useState('');
  const [procedureDate, setProcedureDate] = useState('');
  const [hospital, setHospital] = useState('');
  const [doctor, setDoctor] = useState('');
  
  // 检查点表单
  const [cpTemperature, setCpTemperature] = useState('');
  const [cpBpSystolic, setCpBpSystolic] = useState('');
  const [cpBpDiastolic, setCpBpDiastolic] = useState('');
  const [cpHeartRate, setCpHeartRate] = useState('');
  const [cpWoundRedness, setCpWoundRedness] = useState(0);
  const [cpWoundSwelling, setCpWoundSwelling] = useState(0);
  const [cpWoundDischarge, setCpWoundDischarge] = useState(false);
  const [cpWoundPain, setCpWoundPain] = useState(0);
  const [cpPainLevel, setCpPainLevel] = useState(3);
  const [cpNotes, setCpNotes] = useState('');
  
  // API状态
  const [followups, setFollowups] = useState<FollowUp[]>([]);
  const [selectedFollowup, setSelectedFollowup] = useState<FollowUp | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCheckpointModal, setShowCheckpointModal] = useState(false);
  const [showInsightModal, setShowInsightModal] = useState(false);
  const [aiInsights, setAiInsights] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // 加载随访记录
  const loadFollowups = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/followup?active=true');
      if (response.ok) {
        const data = await response.json();
        setFollowups(data.followups);
        if (data.followups.length > 0 && !selectedFollowup) {
          setSelectedFollowup(data.followups[0]);
        }
      }
    } catch (error) {
      console.error('Failed to load followups:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedFollowup]);
  
  useEffect(() => {
    loadFollowups();
  }, [loadFollowups]);
  
  // 创建随访记录
  const handleCreateFollowup = async () => {
    if (!procedureType || !procedureDate) {
      setMessage({ type: 'error', text: '请填写手术类型和日期' });
      return;
    }
    
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          procedureType,
          procedureDate,
          hospital,
          doctor,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '随访记录已创建！' });
        setShowAddModal(false);
        setProcedureType('');
        setProcedureDate('');
        setHospital('');
        setDoctor('');
        loadFollowups();
      } else {
        setMessage({ type: 'error', text: data.error || '创建失败' });
      }
    } catch (error) {
      console.error('Create followup error:', error);
      setMessage({ type: 'error', text: '创建失败' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 添加检查点
  const handleAddCheckpoint = async () => {
    if (!selectedFollowup) return;
    
    setIsSaving(true);
    
    try {
      const checkpointData: Record<string, unknown> = {
        painLevel: cpPainLevel,
        notes: cpNotes,
        overallRisk: cpPainLevel >= 7 || cpWoundRedness >= 3 || cpWoundSwelling >= 3 || cpWoundDischarge ? 'high' : cpPainLevel >= 4 ? 'medium' : 'low',
        recommendation: '',
      };
      
      if (cpTemperature || cpBpSystolic || cpHeartRate) {
        checkpointData.vitalSigns = {
          temperature: cpTemperature ? parseFloat(cpTemperature) : undefined,
          bloodPressure: cpBpSystolic && cpBpDiastolic ? { systolic: parseInt(cpBpSystolic), diastolic: parseInt(cpBpDiastolic) } : undefined,
          heartRate: cpHeartRate ? parseInt(cpHeartRate) : undefined,
        };
      }
      
      checkpointData.woundStatus = {
        redness: cpWoundRedness,
        swelling: cpWoundSwelling,
        discharge: cpWoundDischarge,
        pain: cpWoundPain,
      };
      
      const response = await fetch('/api/followup', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedFollowup._id,
          checkpoint: checkpointData,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '检查点已记录！' });
        setShowCheckpointModal(false);
        setSelectedFollowup(data.followup);
        // 重置表单
        setCpTemperature('');
        setCpBpSystolic('');
        setCpBpDiastolic('');
        setCpHeartRate('');
        setCpWoundRedness(0);
        setCpWoundSwelling(0);
        setCpWoundDischarge(false);
        setCpWoundPain(0);
        setCpPainLevel(3);
        setCpNotes('');
        
        // 检查风险等级
        if (checkpointData.overallRisk === 'high') {
          setMessage({ type: 'error', text: '⚠️ 检测到高风险指标，建议尽快就医！' });
        }
        loadFollowups();
      } else {
        setMessage({ type: 'error', text: data.error || '记录失败' });
      }
    } catch (error) {
      console.error('Add checkpoint error:', error);
      setMessage({ type: 'error', text: '记录失败' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 删除随访
  const handleDeleteFollowup = async (id: string) => {
    if (!confirm('确定要删除这个随访记录吗？')) return;
    
    try {
      const response = await fetch(`/api/followup?id=${id}`, { method: 'DELETE' });
      if (response.ok) {
        setMessage({ type: 'success', text: '已删除' });
        if (selectedFollowup?._id === id) {
          setSelectedFollowup(null);
        }
        loadFollowups();
      }
    } catch (error) {
      console.error('Delete followup error:', error);
    }
  };
  
  // AI分析
  const handleAiAnalysis = async () => {
    if (!selectedFollowup) return;
    
    setIsAnalyzing(true);
    setShowInsightModal(true);
    setAiInsights('');
    
    try {
      const daysSinceProcedure = Math.floor(
        (Date.now() - new Date(selectedFollowup.procedureDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      
      const checkpointsSummary = selectedFollowup.checkpoints.slice(-7).map(cp => {
        const date = new Date(cp.date).toLocaleDateString('zh-CN');
        let info = `- ${date}: 风险${cp.overallRisk}, 疼痛${cp.painLevel}/10`;
        if (cp.vitalSigns?.temperature) info += `, 体温${cp.vitalSigns.temperature}℃`;
        if (cp.woundStatus) {
          info += `, 伤口(红${cp.woundStatus.redness}/5, 肿${cp.woundStatus.swelling}/5, ${cp.woundStatus.discharge ? '有渗出' : '无渗出'})`;
        }
        return info;
      }).join('\n');
      
      const context = `
术后随访信息：
- 手术类型：${selectedFollowup.procedureType}
- 手术日期：${new Date(selectedFollowup.procedureDate).toLocaleDateString('zh-CN')}
- 术后天数：${daysSinceProcedure}天
- 当前阶段：${phaseLabels[selectedFollowup.phase].label}
- 就诊医院：${selectedFollowup.hospital || '未填写'}
- 主治医生：${selectedFollowup.doctor || '未填写'}

近期检查记录：
${checkpointsSummary || '暂无记录'}

用药情况：
${selectedFollowup.medications.length > 0 ? selectedFollowup.medications.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') : '无用药记录'}

请评估当前术后恢复状态，识别潜在风险，并提供康复建议。
      `.trim();
      
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '请评估我的术后恢复状态并提供康复建议。',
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
  
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return '#FF3B30';
      case 'medium': return '#F5A623';
      default: return '#34C759';
    }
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
          <div className="w-14 h-14 rounded-2xl bg-[#A78BDA]/10 flex items-center justify-center">
            <Stethoscope className="w-7 h-7 text-[#A78BDA]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">康复随访</h1>
            <p className="text-[var(--color-text-secondary)]">术后智能随访，AI风险评估</p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus className="w-5 h-5" />
          新建随访
        </button>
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
      ) : followups.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-12 text-center"
        >
          <Stethoscope className="w-20 h-20 mx-auto mb-4 text-[var(--color-text-muted)] opacity-50" />
          <h2 className="text-xl font-semibold text-[var(--color-text)] mb-2">暂无随访记录</h2>
          <p className="text-[var(--color-text-secondary)] mb-6">创建术后随访记录，让AI帮您监测康复进程</p>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus className="w-5 h-5" />
            新建随访
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List */}
          <div className="space-y-4">
            <h2 className="font-semibold text-[var(--color-text)]">我的随访</h2>
            {followups.map((fu) => {
              const phase = phaseLabels[fu.phase];
              const latestCheckpoint = fu.checkpoints[fu.checkpoints.length - 1];
              return (
                <motion.div
                  key={fu._id}
                  className={`card p-4 cursor-pointer transition-all ${
                    selectedFollowup?._id === fu._id ? 'ring-2 ring-[var(--color-primary)]' : ''
                  }`}
                  onClick={() => setSelectedFollowup(fu)}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-[var(--color-text)]">{fu.procedureType}</h3>
                    <span
                      className="text-xs px-2 py-1 rounded-full"
                      style={{ backgroundColor: `${phase.color}20`, color: phase.color }}
                    >
                      {phase.label}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)] mb-2">
                    {new Date(fu.procedureDate).toLocaleDateString('zh-CN')}手术
                  </p>
                  {latestCheckpoint && (
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className="px-2 py-0.5 rounded"
                        style={{ backgroundColor: `${getRiskColor(latestCheckpoint.overallRisk)}20`, color: getRiskColor(latestCheckpoint.overallRisk) }}
                      >
                        风险{latestCheckpoint.overallRisk === 'high' ? '高' : latestCheckpoint.overallRisk === 'medium' ? '中' : '低'}
                      </span>
                      <span className="text-[var(--color-text-muted)]">
                        上次记录 {formatDate(latestCheckpoint.date)}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteFollowup(fu._id); }}
                    className="absolute top-4 right-4 btn btn-ghost p-1 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Main Content */}
          {selectedFollowup && (
            <div className="lg:col-span-2 space-y-6">
              {/* Overview */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-[var(--color-text)]">{selectedFollowup.procedureType}</h2>
                    <p className="text-[var(--color-text-secondary)]">
                      {selectedFollowup.hospital && `${selectedFollowup.hospital} · `}
                      {selectedFollowup.doctor && `${selectedFollowup.doctor}医生`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="btn btn-secondary"
                      onClick={() => setShowCheckpointModal(true)}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      记录状态
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={handleAiAnalysis}
                      disabled={isAnalyzing}
                    >
                      {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                      AI评估
                    </button>
                  </div>
                </div>
                
                {/* Phase Indicator */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    {Object.entries(phaseLabels).map(([key, val], i) => (
                      <div key={key} className="flex-1">
                        <div
                          className={`h-2 rounded-full ${
                            selectedFollowup.phase === key ? '' : 'opacity-30'
                          }`}
                          style={{ backgroundColor: val.color }}
                        />
                        <p className="text-xs text-center mt-1 text-[var(--color-text-muted)]">{val.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="p-4 rounded-xl bg-[var(--color-bg)] text-center">
                    <Calendar className="w-6 h-6 mx-auto mb-2 text-[var(--color-primary)]" />
                    <p className="text-sm text-[var(--color-text-muted)]">术后天数</p>
                    <p className="text-2xl font-bold text-[var(--color-text)]">
                      {Math.floor((Date.now() - new Date(selectedFollowup.procedureDate).getTime()) / (1000 * 60 * 60 * 24))}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--color-bg)] text-center">
                    <FileText className="w-6 h-6 mx-auto mb-2 text-[#A78BDA]" />
                    <p className="text-sm text-[var(--color-text-muted)]">检查记录</p>
                    <p className="text-2xl font-bold text-[var(--color-text)]">
                      {selectedFollowup.checkpoints.length}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--color-bg)] text-center">
                    <Activity className="w-6 h-6 mx-auto mb-2" style={{ color: getRiskColor(selectedFollowup.checkpoints[selectedFollowup.checkpoints.length - 1]?.overallRisk || 'low') }} />
                    <p className="text-sm text-[var(--color-text-muted)]">当前风险</p>
                    <p className="text-2xl font-bold" style={{ color: getRiskColor(selectedFollowup.checkpoints[selectedFollowup.checkpoints.length - 1]?.overallRisk || 'low') }}>
                      {selectedFollowup.checkpoints[selectedFollowup.checkpoints.length - 1]?.overallRisk === 'high' ? '高' :
                       selectedFollowup.checkpoints[selectedFollowup.checkpoints.length - 1]?.overallRisk === 'medium' ? '中' : '低'}
                    </p>
                  </div>
                </div>
                
                {/* Recent Checkpoints */}
                {selectedFollowup.checkpoints.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-[var(--color-text)] mb-3">检查记录</h3>
                    <div className="space-y-3">
                      {selectedFollowup.checkpoints.slice(-5).reverse().map((cp, i) => (
                        <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-[var(--color-bg)]">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ backgroundColor: `${getRiskColor(cp.overallRisk)}20` }}
                          >
                            <Activity className="w-5 h-5" style={{ color: getRiskColor(cp.overallRisk) }} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-[var(--color-text)]">
                              {new Date(cp.date).toLocaleDateString('zh-CN')}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)]">
                              <span>疼痛 {cp.painLevel}/10</span>
                              {cp.vitalSigns?.temperature && <span>体温 {cp.vitalSigns.temperature}℃</span>}
                              {cp.woundStatus && <span>伤口评分 {cp.woundStatus.redness + cp.woundStatus.swelling + cp.woundStatus.pain}/15</span>}
                            </div>
                          </div>
                          <span
                            className="text-xs px-2 py-1 rounded"
                            style={{ backgroundColor: `${getRiskColor(cp.overallRisk)}20`, color: getRiskColor(cp.overallRisk) }}
                          >
                            {cp.overallRisk === 'high' ? '高风险' : cp.overallRisk === 'medium' ? '中风险' : '低风险'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* Add Followup Modal */}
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
                <h2 className="text-xl font-semibold text-[var(--color-text)]">新建术后随访</h2>
                <button className="btn btn-ghost p-2" onClick={() => setShowAddModal(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">手术类型 *</label>
                  <select
                    className="input"
                    value={procedureType}
                    onChange={(e) => setProcedureType(e.target.value)}
                  >
                    <option value="">选择手术类型</option>
                    {procedureTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">手术日期 *</label>
                  <input
                    type="date"
                    className="input"
                    value={procedureDate}
                    onChange={(e) => setProcedureDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">就诊医院</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="如：北京协和医院"
                    value={hospital}
                    onChange={(e) => setHospital(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">主治医生</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="医生姓名"
                    value={doctor}
                    onChange={(e) => setDoctor(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button className="btn btn-secondary flex-1" onClick={() => setShowAddModal(false)}>取消</button>
                  <button className="btn btn-primary flex-1" onClick={handleCreateFollowup} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : '创建'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkpoint Modal */}
      <AnimatePresence>
        {showCheckpointModal && selectedFollowup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowCheckpointModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[var(--color-bg-card)] rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-[var(--color-text)]">记录今日状态</h2>
                <button className="btn btn-ghost p-2" onClick={() => setShowCheckpointModal(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[var(--color-bg)]">
                  <h3 className="text-sm font-medium text-[var(--color-text)] mb-3">生命体征</h3>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-[var(--color-text-muted)] block mb-1">体温℃</label>
                      <input
                        type="number"
                        step="0.1"
                        className="input text-sm"
                        placeholder="36.5"
                        value={cpTemperature}
                        onChange={(e) => setCpTemperature(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[var(--color-text-muted)] block mb-1">收缩压</label>
                      <input
                        type="number"
                        className="input text-sm"
                        placeholder="120"
                        value={cpBpSystolic}
                        onChange={(e) => setCpBpSystolic(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[var(--color-text-muted)] block mb-1">舒张压</label>
                      <input
                        type="number"
                        className="input text-sm"
                        placeholder="80"
                        value={cpBpDiastolic}
                        onChange={(e) => setCpBpDiastolic(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="p-4 rounded-xl bg-[var(--color-bg)]">
                  <h3 className="text-sm font-medium text-[var(--color-text)] mb-3">伤口状态</h3>
                  <div className="space-y-3">
                    {[
                      { label: '红肿程度', value: cpWoundRedness, setter: setCpWoundRedness },
                      { label: '肿胀程度', value: cpWoundSwelling, setter: setCpWoundSwelling },
                      { label: '伤口疼痛', value: cpWoundPain, setter: setCpWoundPain },
                    ].map(({ label, value, setter }) => (
                      <div key={label}>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs text-[var(--color-text-muted)]">{label}</label>
                          <span className="text-xs font-medium">{value}/5</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="5"
                          value={value}
                          onChange={(e) => setter(Number(e.target.value))}
                          className="w-full h-1.5 rounded-full appearance-none bg-[var(--color-border)] cursor-pointer"
                        />
                      </div>
                    ))}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[var(--color-text-muted)]">是否有渗出</span>
                      <button
                        onClick={() => setCpWoundDischarge(!cpWoundDischarge)}
                        className={`w-10 h-6 rounded-full transition-colors ${
                          cpWoundDischarge ? 'bg-red-500' : 'bg-[var(--color-border)]'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                          cpWoundDischarge ? 'translate-x-5' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-[var(--color-text)]">整体疼痛等级</label>
                    <span className="font-semibold" style={{ color: cpPainLevel >= 7 ? '#FF3B30' : cpPainLevel >= 4 ? '#F5A623' : '#34C759' }}>
                      {cpPainLevel}/10
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={cpPainLevel}
                    onChange={(e) => setCpPainLevel(Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none bg-[var(--color-border)] cursor-pointer"
                  />
                </div>
                
                <div>
                  <label className="text-sm text-[var(--color-text)] block mb-2">备注</label>
                  <textarea
                    className="input min-h-[80px] resize-none"
                    placeholder="记录其他症状或感受..."
                    value={cpNotes}
                    onChange={(e) => setCpNotes(e.target.value)}
                  />
                </div>
                
                <button
                  className="btn btn-primary w-full"
                  onClick={handleAddCheckpoint}
                  disabled={isSaving}
                >
                  {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                  {isSaving ? '保存中...' : '保存记录'}
                </button>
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
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-violet-500 flex items-center justify-center">
                    <Stethoscope className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">AI 康复评估</h2>
                    <p className="text-sm text-[var(--color-text-muted)]">{selectedFollowup?.procedureType}</p>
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
                    <p className="text-[var(--color-text-secondary)]">AI正在评估康复状态...</p>
                  </div>
                ) : (
                  <div>
                    <div className="markdown-content">
                      <ReactMarkdown>{aiInsights}</ReactMarkdown>
                    </div>
                    {aiInsights && (
                      <ReportActions
                        type="followup"
                        title={`${selectedFollowup?.procedureType || '术后'}康复评估报告`}
                        content={aiInsights}
                        context={{ 
                          procedure: selectedFollowup?.procedureType,
                          hospital: selectedFollowup?.hospital,
                        }}
                        aiProvider="AI"
                      />
                    )}
                  </div>
                )}
              </div>
              <div className="p-4 border-t border-[var(--color-border-light)] bg-[var(--color-bg)]">
                <p className="text-xs text-[var(--color-text-muted)] text-center flex items-center justify-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  AI评估仅供参考，如有异常请及时就医
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
