'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  Plus,
  Calendar,
  MapPin,
  User,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Sparkles,
  Loader2,
  X,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Trash2,
  ClipboardList,
  Stethoscope,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import ReportActions from '@/components/ReportActions';

interface MedicalVisit {
  _id: string;
  type: 'outpatient' | 'emergency' | 'inpatient' | 'checkup';
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  hospital: string;
  department: string;
  doctor?: string;
  appointmentDate: string;
  symptoms: string[];
  symptomDescription: string;
  aiSuggestion?: string;
  documents: {
    type: string;
    name: string;
    prepared: boolean;
  }[];
  questions: string[];
  diagnosis?: string;
  prescription?: { name: string; dosage: string; frequency: string; duration: string }[];
  notes?: string;
}

const visitTypes = {
  outpatient: { label: '门诊', color: '#4A90A4' },
  emergency: { label: '急诊', color: '#FF3B30' },
  inpatient: { label: '住院', color: '#A78BDA' },
  checkup: { label: '体检', color: '#34C759' },
};

const statusLabels = {
  planned: { label: '已预约', color: '#F5A623' },
  in_progress: { label: '进行中', color: '#4A90A4' },
  completed: { label: '已完成', color: '#34C759' },
  cancelled: { label: '已取消', color: '#8E8E93' },
};

const departments = [
  '内科', '外科', '妇产科', '儿科', '眼科', '耳鼻喉科', '口腔科', '皮肤科',
  '骨科', '神经内科', '心血管内科', '消化内科', '呼吸内科', '泌尿外科', '其他'
];

const commonSymptoms = [
  '头痛', '发热', '咳嗽', '胸闷', '腹痛', '腰痛', '关节痛', '头晕',
  '乏力', '失眠', '皮疹', '恶心', '腹泻', '便秘', '其他'
];

export default function MedicalPage() {
  // 表单状态
  const [visitType, setVisitType] = useState<'outpatient' | 'emergency' | 'inpatient' | 'checkup'>('outpatient');
  const [hospitalName, setHospitalName] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [symptomDescription, setSymptomDescription] = useState('');
  const [questions, setQuestions] = useState('');
  
  // 更新状态
  const [updateDiagnosis, setUpdateDiagnosis] = useState('');
  const [updateNotes, setUpdateNotes] = useState('');
  
  // API状态
  const [visits, setVisits] = useState<MedicalVisit[]>([]);
  const [selectedVisit, setSelectedVisit] = useState<MedicalVisit | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showInsightModal, setShowInsightModal] = useState(false);
  const [aiInsights, setAiInsights] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // 加载就医记录
  const loadVisits = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/medical');
      if (response.ok) {
        const data = await response.json();
        setVisits(data.visits);
      }
    } catch (error) {
      console.error('Failed to load medical visits:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    loadVisits();
  }, [loadVisits]);
  
  // 创建就医记录
  const handleCreateVisit = async () => {
    if (!hospitalName || !departmentName || !appointmentDate) {
      setMessage({ type: 'error', text: '请填写医院、科室和预约时间' });
      return;
    }
    
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/medical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: visitType,
          hospital: hospitalName,
          department: departmentName,
          doctor: doctorName,
          appointmentDate,
          symptoms: selectedSymptoms,
          symptomDescription,
          questions: questions.split('\n').filter(q => q.trim()),
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '就医记录已创建！' });
        setShowAddModal(false);
        // 重置表单
        setVisitType('outpatient');
        setHospitalName('');
        setDepartmentName('');
        setDoctorName('');
        setAppointmentDate('');
        setSelectedSymptoms([]);
        setSymptomDescription('');
        setQuestions('');
        loadVisits();
      } else {
        setMessage({ type: 'error', text: data.error || '创建失败' });
      }
    } catch (error) {
      console.error('Create visit error:', error);
      setMessage({ type: 'error', text: '创建失败' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 更新就医记录
  const handleUpdateVisit = async (status?: string) => {
    if (!selectedVisit) return;
    
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/medical', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedVisit._id,
          status: status || selectedVisit.status,
          diagnosis: updateDiagnosis || selectedVisit.diagnosis,
          notes: updateNotes || selectedVisit.notes,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '记录已更新！' });
        setSelectedVisit(data.visit);
        loadVisits();
      } else {
        setMessage({ type: 'error', text: data.error || '更新失败' });
      }
    } catch (error) {
      console.error('Update visit error:', error);
      setMessage({ type: 'error', text: '更新失败' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 切换文档准备状态
  const toggleDocumentPrepared = async (docIndex: number) => {
    if (!selectedVisit) return;
    
    const newDocs = [...selectedVisit.documents];
    newDocs[docIndex].prepared = !newDocs[docIndex].prepared;
    
    try {
      const response = await fetch('/api/medical', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedVisit._id,
          documents: newDocs,
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setSelectedVisit(data.visit);
      }
    } catch (error) {
      console.error('Toggle document error:', error);
    }
  };
  
  // 删除就医记录
  const handleDeleteVisit = async (id: string) => {
    if (!confirm('确定要删除这个就医记录吗？')) return;
    
    try {
      const response = await fetch(`/api/medical?id=${id}`, { method: 'DELETE' });
      if (response.ok) {
        setMessage({ type: 'success', text: '已删除' });
        if (selectedVisit?._id === id) {
          setSelectedVisit(null);
          setShowDetailModal(false);
        }
        loadVisits();
      }
    } catch (error) {
      console.error('Delete visit error:', error);
    }
  };
  
  // AI分析
  const handleAiAnalysis = async () => {
    if (!selectedVisit) return;
    
    setIsAnalyzing(true);
    setShowInsightModal(true);
    setAiInsights('');
    
    try {
      const context = `
就医信息：
- 就诊类型：${visitTypes[selectedVisit.type].label}
- 就诊医院：${selectedVisit.hospital}
- 就诊科室：${selectedVisit.department}
- 预约时间：${new Date(selectedVisit.appointmentDate).toLocaleString('zh-CN')}
- 症状：${selectedVisit.symptoms.length > 0 ? selectedVisit.symptoms.join('、') : '未填写'}
- 症状描述：${selectedVisit.symptomDescription || '未填写'}
- 想问的问题：${selectedVisit.questions.length > 0 ? selectedVisit.questions.join('；') : '未填写'}

请帮我：
1. 根据症状，建议我可能需要做哪些检查
2. 帮我整理要问医生的问题
3. 提醒我就诊前需要注意的事项
4. 建议我就诊时需要带的材料
      `.trim();
      
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '请帮我准备就医，给出就诊建议。',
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
  
  const getUpcomingVisits = () => visits.filter(v => v.status === 'planned').slice(0, 3);
  const getRecentVisits = () => visits.filter(v => v.status === 'completed').slice(0, 5);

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
            <Briefcase className="w-7 h-7 text-[#4A90A4]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">就医助手</h1>
            <p className="text-[var(--color-text-secondary)]">智能就医准备，AI问诊建议</p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus className="w-5 h-5" />
          新建就医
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
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Visits */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-[var(--color-text)]">即将就诊</h2>
                <Calendar className="w-5 h-5 text-[var(--color-text-muted)]" />
              </div>
              {getUpcomingVisits().length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 mx-auto mb-2 text-[var(--color-text-muted)] opacity-50" />
                  <p className="text-[var(--color-text-muted)]">暂无预约就诊</p>
                  <button
                    className="btn btn-primary mt-4"
                    onClick={() => setShowAddModal(true)}
                  >
                    <Plus className="w-4 h-4" />
                    预约就诊
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {getUpcomingVisits().map((visit) => (
                    <motion.div
                      key={visit._id}
                      className="p-4 rounded-xl bg-[var(--color-bg)] cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => { setSelectedVisit(visit); setShowDetailModal(true); }}
                      whileHover={{ scale: 1.01 }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="text-xs px-2 py-1 rounded-full"
                            style={{ backgroundColor: `${visitTypes[visit.type].color}20`, color: visitTypes[visit.type].color }}
                          >
                            {visitTypes[visit.type].label}
                          </span>
                          <h3 className="font-semibold text-[var(--color-text)]">{visit.department}</h3>
                        </div>
                        <ChevronRight className="w-5 h-5 text-[var(--color-text-muted)]" />
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[var(--color-text-muted)]">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {visit.hospital}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {new Date(visit.appointmentDate).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {visit.symptoms.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {visit.symptoms.slice(0, 3).map((s, i) => (
                            <span key={i} className="text-xs px-2 py-0.5 bg-[var(--color-bg-card)] rounded">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Recent Visits */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-[var(--color-text)]">就诊记录</h2>
                <FileText className="w-5 h-5 text-[var(--color-text-muted)]" />
              </div>
              {getRecentVisits().length === 0 ? (
                <p className="text-center py-8 text-[var(--color-text-muted)]">暂无就诊记录</p>
              ) : (
                <div className="space-y-3">
                  {getRecentVisits().map((visit) => (
                    <div
                      key={visit._id}
                      className="flex items-center gap-4 p-3 rounded-xl hover:bg-[var(--color-bg)] cursor-pointer transition-colors"
                      onClick={() => { setSelectedVisit(visit); setShowDetailModal(true); }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${visitTypes[visit.type].color}20` }}
                      >
                        <Stethoscope className="w-5 h-5" style={{ color: visitTypes[visit.type].color }} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-[var(--color-text)]">{visit.department}</p>
                        <p className="text-sm text-[var(--color-text-muted)]">
                          {visit.hospital} · {new Date(visit.appointmentDate).toLocaleDateString('zh-CN')}
                        </p>
                      </div>
                      <span
                        className="text-xs px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${statusLabels[visit.status].color}20`, color: statusLabels[visit.status].color }}
                      >
                        {statusLabels[visit.status].label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card p-6"
            >
              <h2 className="font-semibold text-[var(--color-text)] mb-4">快捷操作</h2>
              <div className="space-y-3">
                <button
                  className="w-full btn btn-secondary justify-start"
                  onClick={() => setShowAddModal(true)}
                >
                  <Plus className="w-5 h-5" />
                  预约门诊
                </button>
                <button
                  className="w-full btn btn-secondary justify-start"
                  onClick={() => { setVisitType('checkup'); setShowAddModal(true); }}
                >
                  <ClipboardList className="w-5 h-5" />
                  预约体检
                </button>
              </div>
            </motion.div>

            {/* Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-6 bg-gradient-to-br from-blue-500/10 to-cyan-500/10"
            >
              <h3 className="font-semibold text-[var(--color-text)] mb-3">就医小贴士</h3>
              <ul className="space-y-2 text-sm text-[var(--color-text-secondary)]">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  提前整理症状描述和病史
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  带齐身份证、医保卡等证件
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  记录想问医生的问题
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500">•</span>
                  携带既往检查报告和病历
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      )}

      {/* Add Visit Modal */}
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
              className="bg-[var(--color-bg-card)] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-[var(--color-text)]">新建就医</h2>
                <button className="btn btn-ghost p-2" onClick={() => setShowAddModal(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">就诊类型</label>
                  <div className="grid grid-cols-4 gap-2">
                    {Object.entries(visitTypes).map(([key, val]) => (
                      <button
                        key={key}
                        className={`p-3 rounded-xl text-center transition-all ${
                          visitType === key ? 'ring-2 ring-offset-2' : ''
                        }`}
                        style={{
                          backgroundColor: visitType === key ? `${val.color}20` : 'var(--color-bg)',
                          ringColor: val.color,
                        }}
                        onClick={() => setVisitType(key as keyof typeof visitTypes)}
                      >
                        <span className="text-sm" style={{ color: visitType === key ? val.color : 'var(--color-text-muted)' }}>
                          {val.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">医院名称 *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="如：北京协和医院"
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-[var(--color-text)] block mb-2">科室 *</label>
                    <select
                      className="input"
                      value={departmentName}
                      onChange={(e) => setDepartmentName(e.target.value)}
                    >
                      <option value="">选择科室</option>
                      {departments.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[var(--color-text)] block mb-2">医生姓名</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="选填"
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">预约时间 *</label>
                  <input
                    type="datetime-local"
                    className="input"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">主要症状</label>
                  <div className="flex flex-wrap gap-2">
                    {commonSymptoms.map(s => (
                      <button
                        key={s}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          selectedSymptoms.includes(s)
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)]'
                        }`}
                        onClick={() => setSelectedSymptoms(prev =>
                          prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">症状描述</label>
                  <textarea
                    className="input min-h-[80px] resize-none"
                    placeholder="详细描述您的症状..."
                    value={symptomDescription}
                    onChange={(e) => setSymptomDescription(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">想问医生的问题（每行一个）</label>
                  <textarea
                    className="input min-h-[80px] resize-none"
                    placeholder="如：这种情况需要手术吗？&#10;平时饮食需要注意什么？"
                    value={questions}
                    onChange={(e) => setQuestions(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button className="btn btn-secondary flex-1" onClick={() => setShowAddModal(false)}>取消</button>
                  <button className="btn btn-primary flex-1" onClick={handleCreateVisit} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : '创建'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedVisit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[var(--color-bg-card)] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${visitTypes[selectedVisit.type].color}20` }}
                  >
                    <Stethoscope className="w-6 h-6" style={{ color: visitTypes[selectedVisit.type].color }} />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">{selectedVisit.department}</h2>
                    <p className="text-sm text-[var(--color-text-muted)]">{selectedVisit.hospital}</p>
                  </div>
                </div>
                <button className="btn btn-ghost p-2" onClick={() => setShowDetailModal(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-bg)]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[var(--color-text-muted)]" />
                    <span className="text-sm text-[var(--color-text)]">
                      {new Date(selectedVisit.appointmentDate).toLocaleString('zh-CN')}
                    </span>
                  </div>
                  <span
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ backgroundColor: `${statusLabels[selectedVisit.status].color}20`, color: statusLabels[selectedVisit.status].color }}
                  >
                    {statusLabels[selectedVisit.status].label}
                  </span>
                </div>

                {selectedVisit.symptoms.length > 0 && (
                  <div>
                    <p className="text-sm text-[var(--color-text-muted)] mb-2">症状</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedVisit.symptoms.map((s, i) => (
                        <span key={i} className="text-sm px-3 py-1 bg-[var(--color-bg)] rounded-full">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedVisit.symptomDescription && (
                  <div>
                    <p className="text-sm text-[var(--color-text-muted)] mb-2">症状描述</p>
                    <p className="text-sm text-[var(--color-text)] p-3 rounded-xl bg-[var(--color-bg)]">
                      {selectedVisit.symptomDescription}
                    </p>
                  </div>
                )}

                {/* Documents Checklist */}
                <div>
                  <p className="text-sm text-[var(--color-text-muted)] mb-2">就诊材料准备</p>
                  <div className="space-y-2">
                    {selectedVisit.documents.map((doc, i) => (
                      <button
                        key={i}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${
                          doc.prepared ? 'bg-green-500/10' : 'bg-[var(--color-bg)]'
                        }`}
                        onClick={() => toggleDocumentPrepared(i)}
                      >
                        <CheckCircle2
                          className={`w-5 h-5 ${doc.prepared ? 'text-green-500' : 'text-[var(--color-text-muted)]'}`}
                        />
                        <span className={`text-sm ${doc.prepared ? 'text-green-600 line-through' : 'text-[var(--color-text)]'}`}>
                          {doc.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedVisit.questions.length > 0 && (
                  <div>
                    <p className="text-sm text-[var(--color-text-muted)] mb-2">要问医生的问题</p>
                    <ul className="space-y-2">
                      {selectedVisit.questions.map((q, i) => (
                        <li key={i} className="text-sm text-[var(--color-text)] p-2 rounded-lg bg-[var(--color-bg)]">
                          {i + 1}. {q}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    className="btn btn-secondary flex-1"
                    onClick={() => handleDeleteVisit(selectedVisit._id)}
                  >
                    <Trash2 className="w-4 h-4" />
                    删除
                  </button>
                  <button
                    className="btn btn-primary flex-1"
                    onClick={handleAiAnalysis}
                    disabled={isAnalyzing}
                  >
                    {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    AI就诊建议
                  </button>
                </div>

                {selectedVisit.status === 'planned' && (
                  <button
                    className="btn btn-primary w-full"
                    onClick={() => handleUpdateVisit('completed')}
                    disabled={isSaving}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    标记为已完成
                  </button>
                )}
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
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">AI 就诊建议</h2>
                    <p className="text-sm text-[var(--color-text-muted)]">{selectedVisit?.department} · {selectedVisit?.hospital}</p>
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
                    <p className="text-[var(--color-text-secondary)]">AI正在分析就诊信息...</p>
                  </div>
                ) : (
                  <div>
                    <div className="markdown-content">
                      <ReactMarkdown>{aiInsights}</ReactMarkdown>
                    </div>
                    {aiInsights && (
                      <ReportActions
                        type="medical"
                        title={`${selectedVisit?.department || '就诊'}准备指南`}
                        content={aiInsights}
                        context={{ 
                          hospital: selectedVisit?.hospital,
                          doctor: selectedVisit?.doctor,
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
                  AI建议仅供参考
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
