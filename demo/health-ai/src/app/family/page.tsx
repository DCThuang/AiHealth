'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Plus,
  Heart,
  Activity,
  Thermometer,
  Droplets,
  AlertTriangle,
  Bell,
  Calendar,
  Phone,
  Sparkles,
  Loader2,
  X,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Trash2,
  User,
  Smile,
  Meh,
  Frown,
  CheckCircle2,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import ReportActions from '@/components/ReportActions';

interface FamilyMember {
  _id: string;
  name: string;
  relationship: string;
  age?: number;
  conditions: string[];
  medications: { name: string; dosage: string; frequency: string; timeOfDay: string[] }[];
  emergencyContact?: { name: string; phone: string; relationship: string };
  doctor?: { name: string; phone: string; specialty: string };
  dailyCheckins: {
    date: string;
    medication: boolean;
    bloodPressure?: { systolic: number; diastolic: number };
    bloodSugar?: number;
    temperature?: number;
    mood: number;
    appetite: number;
    sleep: number;
    symptoms?: string[];
    notes?: string;
  }[];
  alerts: { date: string; type: string; message: string; severity: string; acknowledged: boolean }[];
  isActive: boolean;
}

const relationships = ['父亲', '母亲', '爷爷', '奶奶', '外公', '外婆', '配偶', '子女', '其他'];
const commonConditions = ['高血压', '糖尿病', '心脏病', '关节炎', '骨质疏松', '老年痴呆', '帕金森', '其他'];

export default function FamilyPage() {
  // 表单状态
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRelationship, setNewMemberRelationship] = useState('');
  const [newMemberAge, setNewMemberAge] = useState('');
  const [newMemberConditions, setNewMemberConditions] = useState<string[]>([]);
  
  // 签到状态
  const [checkinMedication, setCheckinMedication] = useState(false);
  const [checkinBpSystolic, setCheckinBpSystolic] = useState('');
  const [checkinBpDiastolic, setCheckinBpDiastolic] = useState('');
  const [checkinBloodSugar, setCheckinBloodSugar] = useState('');
  const [checkinMood, setCheckinMood] = useState(3);
  const [checkinAppetite, setCheckinAppetite] = useState(3);
  const [checkinSleep, setCheckinSleep] = useState(3);
  const [checkinNotes, setCheckinNotes] = useState('');
  
  // API状态
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCheckinModal, setShowCheckinModal] = useState(false);
  const [showInsightModal, setShowInsightModal] = useState(false);
  const [aiInsights, setAiInsights] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // 加载家人列表
  const loadMembers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/family');
      if (response.ok) {
        const data = await response.json();
        setMembers(data.members);
        if (data.members.length > 0 && !selectedMember) {
          setSelectedMember(data.members[0]);
        }
      }
    } catch (error) {
      console.error('Failed to load family members:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedMember]);
  
  useEffect(() => {
    loadMembers();
  }, [loadMembers]);
  
  // 添加家人
  const handleAddMember = async () => {
    if (!newMemberName || !newMemberRelationship) {
      setMessage({ type: 'error', text: '请填写姓名和关系' });
      return;
    }
    
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/family', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newMemberName,
          relationship: newMemberRelationship,
          age: newMemberAge ? parseInt(newMemberAge) : undefined,
          conditions: newMemberConditions,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '家人已添加！' });
        setShowAddModal(false);
        setNewMemberName('');
        setNewMemberRelationship('');
        setNewMemberAge('');
        setNewMemberConditions([]);
        loadMembers();
      } else {
        setMessage({ type: 'error', text: data.error || '添加失败' });
      }
    } catch (error) {
      console.error('Add member error:', error);
      setMessage({ type: 'error', text: '添加失败' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 每日签到
  const handleCheckin = async () => {
    if (!selectedMember) return;
    
    setIsSaving(true);
    
    try {
      const checkinData: Record<string, unknown> = {
        medication: checkinMedication,
        mood: checkinMood,
        appetite: checkinAppetite,
        sleep: checkinSleep,
        notes: checkinNotes,
      };
      
      if (checkinBpSystolic && checkinBpDiastolic) {
        checkinData.bloodPressure = {
          systolic: parseInt(checkinBpSystolic),
          diastolic: parseInt(checkinBpDiastolic),
        };
      }
      
      if (checkinBloodSugar) {
        checkinData.bloodSugar = parseFloat(checkinBloodSugar);
      }
      
      const response = await fetch('/api/family', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedMember._id,
          checkin: checkinData,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setMessage({ type: 'success', text: '今日签到已记录！' });
        setShowCheckinModal(false);
        setSelectedMember(data.member);
        // 检查是否有新警报
        const newAlerts = data.member.alerts.filter((a: { acknowledged: boolean }) => !a.acknowledged);
        if (newAlerts.length > 0) {
          setMessage({ type: 'error', text: `⚠️ 检测到${newAlerts.length}个健康异常，请关注！` });
        }
        loadMembers();
      } else {
        setMessage({ type: 'error', text: data.error || '签到失败' });
      }
    } catch (error) {
      console.error('Checkin error:', error);
      setMessage({ type: 'error', text: '签到失败' });
    } finally {
      setIsSaving(false);
    }
  };
  
  // 删除家人
  const handleDeleteMember = async (id: string) => {
    if (!confirm('确定要移除这位家人吗？')) return;
    
    try {
      const response = await fetch(`/api/family?id=${id}`, { method: 'DELETE' });
      if (response.ok) {
        setMessage({ type: 'success', text: '已移除' });
        if (selectedMember?._id === id) {
          setSelectedMember(null);
        }
        loadMembers();
      }
    } catch (error) {
      console.error('Delete member error:', error);
    }
  };
  
  // AI分析
  const handleAiAnalysis = async () => {
    if (!selectedMember) return;
    
    setIsAnalyzing(true);
    setShowInsightModal(true);
    setAiInsights('');
    
    try {
      const recentCheckins = selectedMember.dailyCheckins.slice(-7);
      const checkinSummary = recentCheckins.map(c => {
        const date = new Date(c.date).toLocaleDateString('zh-CN');
        let info = `- ${date}: 心情${c.mood}/5, 食欲${c.appetite}/5, 睡眠${c.sleep}/5`;
        if (c.bloodPressure) info += `, 血压${c.bloodPressure.systolic}/${c.bloodPressure.diastolic}`;
        if (c.bloodSugar) info += `, 血糖${c.bloodSugar}`;
        return info;
      }).join('\n');
      
      const context = `
家人信息：
- 姓名：${selectedMember.name}
- 关系：${selectedMember.relationship}
- 年龄：${selectedMember.age || '未知'}岁
- 健康状况：${selectedMember.conditions.length > 0 ? selectedMember.conditions.join('、') : '无特殊'}
- 用药情况：${selectedMember.medications.length > 0 ? selectedMember.medications.map(m => m.name).join('、') : '无'}

近期签到记录：
${checkinSummary || '暂无记录'}

近期警报：
${selectedMember.alerts.slice(-5).map(a => `- ${a.message} (${a.severity})`).join('\n') || '无警报'}

请分析这位家人的健康状况，识别潜在的健康风险，并提供照护建议。
      `.trim();
      
      const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '请分析家人的健康状况并提供照护建议。',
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
  
  const getMoodIcon = (mood: number) => {
    if (mood >= 4) return Smile;
    if (mood >= 3) return Meh;
    return Frown;
  };
  
  const getMoodColor = (mood: number) => {
    if (mood >= 4) return '#34C759';
    if (mood >= 3) return '#F5A623';
    return '#FF3B30';
  };
  
  const getUnacknowledgedAlerts = (member: FamilyMember) => {
    return member.alerts.filter(a => !a.acknowledged);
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
          <div className="w-14 h-14 rounded-2xl bg-[#D4A5A5]/10 flex items-center justify-center">
            <Users className="w-7 h-7 text-[#D4A5A5]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">家人关爱</h1>
            <p className="text-[var(--color-text-secondary)]">远程健康监测，AI异常预警</p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus className="w-5 h-5" />
          添加家人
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
      ) : members.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-12 text-center"
        >
          <Heart className="w-20 h-20 mx-auto mb-4 text-[var(--color-text-muted)] opacity-50" />
          <h2 className="text-xl font-semibold text-[var(--color-text)] mb-2">开始关爱您的家人</h2>
          <p className="text-[var(--color-text-secondary)] mb-6">添加需要照护的家人，开始远程健康监测</p>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus className="w-5 h-5" />
            添加家人
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Member List */}
          <div className="space-y-4">
            <h2 className="font-semibold text-[var(--color-text)]">我的家人</h2>
            {members.map((member) => {
              const alerts = getUnacknowledgedAlerts(member);
              return (
                <motion.div
                  key={member._id}
                  className={`card p-4 cursor-pointer transition-all ${
                    selectedMember?._id === member._id ? 'ring-2 ring-[var(--color-primary)]' : ''
                  }`}
                  onClick={() => setSelectedMember(member)}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#D4A5A5]/10 flex items-center justify-center">
                      <User className="w-6 h-6 text-[#D4A5A5]" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-[var(--color-text)]">{member.name}</h3>
                        {alerts.length > 0 && (
                          <span className="w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                            {alerts.length}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[var(--color-text-muted)]">
                        {member.relationship} {member.age && `· ${member.age}岁`}
                      </p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteMember(member._id); }}
                      className="btn btn-ghost p-1 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {member.conditions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {member.conditions.slice(0, 3).map((c, i) => (
                        <span key={i} className="text-xs px-2 py-1 bg-[var(--color-bg)] rounded-full text-[var(--color-text-muted)]">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Main Content */}
          {selectedMember && (
            <div className="lg:col-span-2 space-y-6">
              {/* Member Overview */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-[#D4A5A5]/10 flex items-center justify-center">
                      <User className="w-8 h-8 text-[#D4A5A5]" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-[var(--color-text)]">{selectedMember.name}</h2>
                      <p className="text-[var(--color-text-secondary)]">
                        {selectedMember.relationship} {selectedMember.age && `· ${selectedMember.age}岁`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="btn btn-secondary"
                      onClick={() => setShowCheckinModal(true)}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      每日签到
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={handleAiAnalysis}
                      disabled={isAnalyzing}
                    >
                      {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                      AI分析
                    </button>
                  </div>
                </div>
                
                {/* Alerts */}
                {getUnacknowledgedAlerts(selectedMember).length > 0 && (
                  <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-5 h-5 text-red-500" />
                      <span className="font-semibold text-red-500">健康警报</span>
                    </div>
                    <div className="space-y-2">
                      {getUnacknowledgedAlerts(selectedMember).map((alert, i) => (
                        <p key={i} className="text-sm text-red-600">{alert.message}</p>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Health Conditions */}
                {selectedMember.conditions.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm text-[var(--color-text-muted)] mb-2">健康状况</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedMember.conditions.map((c, i) => (
                        <span key={i} className="px-3 py-1 bg-[var(--color-bg)] rounded-full text-sm">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Recent Checkins */}
                {selectedMember.dailyCheckins.length > 0 && (
                  <div>
                    <h3 className="text-sm text-[var(--color-text-muted)] mb-3">近期签到</h3>
                    <div className="space-y-3">
                      {selectedMember.dailyCheckins.slice(-5).reverse().map((checkin, i) => {
                        const MoodIcon = getMoodIcon(checkin.mood);
                        return (
                          <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-[var(--color-bg)]">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ backgroundColor: `${getMoodColor(checkin.mood)}20` }}>
                              <MoodIcon className="w-5 h-5" style={{ color: getMoodColor(checkin.mood) }} />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm text-[var(--color-text)]">
                                {new Date(checkin.date).toLocaleDateString('zh-CN')}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)]">
                                <span>心情 {checkin.mood}/5</span>
                                <span>食欲 {checkin.appetite}/5</span>
                                <span>睡眠 {checkin.sleep}/5</span>
                                {checkin.bloodPressure && (
                                  <span>血压 {checkin.bloodPressure.systolic}/{checkin.bloodPressure.diastolic}</span>
                                )}
                              </div>
                            </div>
                            {checkin.medication && (
                              <CheckCircle2 className="w-5 h-5 text-green-500" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* Add Member Modal */}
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
                <h2 className="text-xl font-semibold text-[var(--color-text)]">添加家人</h2>
                <button className="btn btn-ghost p-2" onClick={() => setShowAddModal(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">姓名 *</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="请输入姓名"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-[var(--color-text)] block mb-2">关系 *</label>
                    <select
                      className="input"
                      value={newMemberRelationship}
                      onChange={(e) => setNewMemberRelationship(e.target.value)}
                    >
                      <option value="">选择关系</option>
                      {relationships.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[var(--color-text)] block mb-2">年龄</label>
                    <input
                      type="number"
                      className="input"
                      placeholder="年龄"
                      value={newMemberAge}
                      onChange={(e) => setNewMemberAge(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-[var(--color-text)] block mb-2">健康状况</label>
                  <div className="flex flex-wrap gap-2">
                    {commonConditions.map(c => (
                      <button
                        key={c}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          newMemberConditions.includes(c)
                            ? 'bg-[var(--color-primary)] text-white'
                            : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)]'
                        }`}
                        onClick={() => setNewMemberConditions(prev =>
                          prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]
                        )}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button className="btn btn-secondary flex-1" onClick={() => setShowAddModal(false)}>取消</button>
                  <button className="btn btn-primary flex-1" onClick={handleAddMember} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : '添加'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkin Modal */}
      <AnimatePresence>
        {showCheckinModal && selectedMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowCheckinModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[var(--color-bg-card)] rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-[var(--color-text)]">
                  {selectedMember.name}的每日签到
                </h2>
                <button className="btn btn-ghost p-2" onClick={() => setShowCheckinModal(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-bg)]">
                  <span>今日是否按时服药？</span>
                  <button
                    onClick={() => setCheckinMedication(!checkinMedication)}
                    className={`w-12 h-7 rounded-full transition-colors ${
                      checkinMedication ? 'bg-green-500' : 'bg-[var(--color-border)]'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      checkinMedication ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">收缩压</label>
                    <input
                      type="number"
                      className="input"
                      placeholder="如: 120"
                      value={checkinBpSystolic}
                      onChange={(e) => setCheckinBpSystolic(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">舒张压</label>
                    <input
                      type="number"
                      className="input"
                      placeholder="如: 80"
                      value={checkinBpDiastolic}
                      onChange={(e) => setCheckinBpDiastolic(e.target.value)}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">血糖 (mmol/L)</label>
                  <input
                    type="number"
                    step="0.1"
                    className="input"
                    placeholder="如: 5.6"
                    value={checkinBloodSugar}
                    onChange={(e) => setCheckinBloodSugar(e.target.value)}
                  />
                </div>
                
                {[
                  { label: '今日心情', value: checkinMood, setter: setCheckinMood },
                  { label: '食欲情况', value: checkinAppetite, setter: setCheckinAppetite },
                  { label: '睡眠质量', value: checkinSleep, setter: setCheckinSleep },
                ].map(({ label, value, setter }) => (
                  <div key={label}>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-[var(--color-text-secondary)]">{label}</label>
                      <span className="font-semibold" style={{ color: getMoodColor(value) }}>{value}/5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={value}
                      onChange={(e) => setter(Number(e.target.value))}
                      className="w-full h-2 rounded-full appearance-none bg-[var(--color-border)] cursor-pointer"
                    />
                  </div>
                ))}
                
                <div>
                  <label className="text-sm text-[var(--color-text-secondary)] mb-2 block">备注</label>
                  <textarea
                    className="input min-h-[80px] resize-none"
                    placeholder="记录其他情况..."
                    value={checkinNotes}
                    onChange={(e) => setCheckinNotes(e.target.value)}
                  />
                </div>
                
                <button
                  className="btn btn-primary w-full"
                  onClick={handleCheckin}
                  disabled={isSaving}
                >
                  {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                  {isSaving ? '保存中...' : '完成签到'}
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
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center">
                    <Heart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-text)]">AI 健康分析</h2>
                    <p className="text-sm text-[var(--color-text-muted)]">{selectedMember?.name}</p>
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
                    <p className="text-[var(--color-text-secondary)]">AI正在分析健康数据...</p>
                  </div>
                ) : (
                  <div>
                    <div className="markdown-content">
                      <ReactMarkdown>{aiInsights}</ReactMarkdown>
                    </div>
                    {aiInsights && (
                      <ReportActions
                        type="family"
                        title={`${selectedMember?.name || '家人'}健康分析报告`}
                        content={aiInsights}
                        context={{ familyMember: selectedMember?.name }}
                        aiProvider="AI"
                      />
                    )}
                  </div>
                )}
              </div>
              <div className="p-4 border-t border-[var(--color-border-light)] bg-[var(--color-bg)]">
                <p className="text-xs text-[var(--color-text-muted)] text-center flex items-center justify-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  AI分析仅供参考
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
