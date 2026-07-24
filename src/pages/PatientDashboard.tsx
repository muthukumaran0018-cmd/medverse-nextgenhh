import { useState, useEffect } from 'react';
import {
  LineChart, Line, AreaChart, Area, ResponsiveContainer, XAxis, YAxis,
  CartesianGrid, Tooltip, BarChart, Bar
} from 'recharts';
import {
  Heart, Activity, Wind, Moon, Footprints, Thermometer, Zap,
  AlertTriangle, Info, Pill, Clock, TrendingUp,
  TrendingDown, ChevronDown, ChevronUp, Brain, Droplets, BarChart2, X
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { patients } from '../data/patients';
import type { Patient } from '../data/patients';
import Layout from '../components/layout/Layout';

// ─── Health Score Gauge ──────────────────────────────────────────────────────

function HealthGauge({ score }: { score: number }) {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0;
      const interval = setInterval(() => {
        current += 2;
        setAnimated(Math.min(current, score));
        if (current >= score) clearInterval(interval);
      }, 20);
    }, 300);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (animated / 100) * circumference;
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const label = score >= 75 ? 'Good' : score >= 50 ? 'Moderate' : 'Critical';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="#1e293b" strokeWidth="12" />
          <circle
            cx="80" cy="80" r={radius} fill="none"
            stroke={color} strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.05s linear', filter: `drop-shadow(0 0 8px ${color}88)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black text-slate-100">{animated}</span>
          <span className="text-xs font-semibold" style={{ color }}>{label}</span>
        </div>
      </div>
      <span className="text-xs text-slate-500 mt-1">Digital Twin Health Score</span>
    </div>
  );
}

// ─── Vitals Chart Component ─────────────────────────────────────────────────

function VitalsChart({ data, dataKey, label, color, unit, icon: Icon }: {
  data: { date: string; [key: string]: number | string }[];
  dataKey: string;
  label: string;
  color: string;
  unit: string;
  icon: React.ComponentType<{ size?: number; className?: string; color?: string }>;
}) {
  const last = data[data.length - 1];
  const prev = data[data.length - 8];
  const trend = (last[dataKey] as number) - (prev[dataKey] as number);
  const isUp = trend > 0;

  return (
    <div className="glass-card p-4 hover:border-slate-600/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon size={14} color={color} />
          <span className="text-xs font-medium text-slate-400">{label}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold text-slate-100">
            {typeof last[dataKey] === 'number' ? (last[dataKey] as number).toFixed(dataKey === 'sleepHours' || dataKey === 'temperature' ? 1 : 0) : last[dataKey]}
            <span className="text-xs font-normal text-slate-500 ml-1">{unit}</span>
          </span>
          <span className={`flex items-center text-xs ${isUp ? 'text-risk-red' : 'text-risk-green'}`}>
            {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={80}>
        <AreaChart data={data.slice(-14)} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <Tooltip
            contentStyle={{ background: '#0a1628', border: '1px solid rgba(6,182,212,0.2)', borderRadius: '8px', fontSize: '11px', padding: '4px 8px' }}
            formatter={(v: any) => [`${typeof v === 'number' ? v.toFixed(1) : v} ${unit}`, label]}
            labelFormatter={(l: any) => typeof l === 'string' ? l.slice(5) : ''}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            fill={`url(#grad-${dataKey})`}
            dot={false}
            animationDuration={1200}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── AI Explain Modal ───────────────────────────────────────────────────────

function AIExplainModal({ patient, onClose }: { patient: Patient; onClose: () => void }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="max-w-lg w-full mx-4 glass-card p-6 glow-border-cyan animate-slide-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Brain size={18} className="text-cyber-cyan" />
            <span className="font-semibold text-slate-100">How MEDVERSE-X Thinks</span>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-white/10 transition-colors">
            <X size={16} className="text-slate-400" />
          </button>
        </div>
        <p className="text-xs text-slate-400 mb-4 leading-relaxed">
          The Digital Twin Health Score is computed from 7 real-time vital streams and 3 lab biomarkers.
          This is how the AI arrives at its risk predictions for <strong className="text-slate-200">{patient.name}</strong>:
        </p>
        <div className="space-y-3">
          {[
            { step: '1', label: 'Vital Trend Analysis', detail: `Average resting HR: ${Math.round(patient.vitals.slice(-7).reduce((s, v) => s + v.heartRate, 0) / 7)} bpm (7-day avg). SpO2: ${Math.round(patient.vitals.slice(-7).reduce((s, v) => s + v.spo2, 0) / 7)}%.`, color: 'text-cyber-cyan' },
            { step: '2', label: 'Lab Biomarker Scoring', detail: `Latest blood sugar: ${patient.labs[0]?.bloodSugar ?? 'N/A'} mg/dL. Cholesterol: ${patient.labs[0]?.cholesterol ?? 'N/A'} mg/dL.`, color: 'text-cyber-violet' },
            { step: '3', label: 'Lifestyle Signal Integration', detail: `Avg sleep: ${(patient.vitals.slice(-14).reduce((s, v) => s + v.sleepHours, 0) / 14).toFixed(1)}hrs. Avg steps: ${Math.round(patient.vitals.slice(-14).reduce((s, v) => s + v.steps, 0) / 14).toLocaleString()}/day.`, color: 'text-risk-yellow' },
            { step: '4', label: 'Risk Score Synthesis', detail: `Weighted formula: 40% vitals + 30% labs + 20% lifestyle + 10% medication adherence. Result: ${patient.healthScore}/100.`, color: 'text-risk-green' },
          ].map((s) => (
            <div key={s.step} className="ai-step">
              <span className={`w-5 h-5 rounded-full bg-navy-800 border flex items-center justify-center text-[10px] font-bold shrink-0 ${s.color} border-current`}>{s.step}</span>
              <div>
                <div className={`text-xs font-semibold ${s.color}`}>{s.label}</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">{s.detail}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-slate-600 mt-4 border-t border-slate-700/30 pt-3">
          ⚠️ This is an AI-assisted analysis. Always consult a qualified physician for medical decisions.
          ICD-10 codes used for categorization follow WHO standards.
        </p>
      </div>
    </div>
  );
}

// ─── Patient Dashboard ──────────────────────────────────────────────────────

export default function PatientDashboard() {
  const { selectedPatientId, setSelectedPatientId } = useApp();
  const [showAI, setShowAI] = useState(false);
  const [expandedPred, setExpandedPred] = useState<number | null>(0);
  const [activeTab, setActiveTab] = useState<'vitals' | 'labs' | 'trends'>('vitals');

  const patient = patients.find((p) => p.id === selectedPatientId) ?? patients[0];
  const latest = patient.vitals[patient.vitals.length - 1];

  const labTrend = patient.labs.map((l) => ({
    date: l.date.slice(5),
    'Blood Sugar': l.bloodSugar,
    Cholesterol: l.cholesterol,
    Hemoglobin: l.hemoglobin,
  })).reverse();

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        {/* ── Patient selector ── */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs text-slate-500 font-medium">Viewing:</span>
          {patients.slice(0, 8).map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPatientId(p.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                p.id === selectedPatientId
                  ? 'bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/40'
                  : 'text-slate-500 hover:text-slate-300 border border-transparent hover:border-slate-700'
              }`}
            >
              <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${p.riskLevel === 'high' ? 'bg-risk-red' : p.riskLevel === 'medium' ? 'bg-risk-yellow' : 'bg-risk-green'}`} />
              {p.name.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* ── Left column ── */}
          <div className="lg:col-span-1 space-y-4">
            {/* Profile card */}
            <div className="glass-card p-5 glow-border-cyan">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyber-cyan to-cyber-violet flex items-center justify-center text-xl font-black text-white mb-3 shadow-glow-cyan">
                  {patient.photo}
                </div>
                <h2 className="font-bold text-slate-100">{patient.name}</h2>
                <p className="text-xs text-slate-400">{patient.age} yrs • {patient.gender} • {patient.bloodGroup}</p>
                <div className="mt-2">
                  {patient.riskLevel === 'high' ? (
                    <span className="badge-red">HIGH RISK</span>
                  ) : patient.riskLevel === 'medium' ? (
                    <span className="badge-yellow">MODERATE RISK</span>
                  ) : (
                    <span className="badge-green">LOW RISK</span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-700/30 space-y-2">
                <div>
                  <span className="text-xs text-slate-500 block mb-1">Conditions</span>
                  <div className="flex flex-wrap gap-1">
                    {patient.conditions.map((c) => (
                      <span key={c} className="badge-violet text-[10px]">{c}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block mb-1">Allergies</span>
                  <div className="flex flex-wrap gap-1">
                    {patient.allergies.map((a) => (
                      <span key={a} className="badge-red text-[10px]">{a}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Health score */}
            <div className="glass-card p-5 flex flex-col items-center">
              <HealthGauge score={patient.healthScore} />
              <button
                onClick={() => setShowAI(true)}
                className="mt-3 flex items-center gap-1.5 text-xs text-cyber-cyan hover:text-cyber-cyan-light transition-colors"
              >
                <Info size={12} />
                How is this calculated?
              </button>
            </div>

            {/* Current vitals snapshot */}
            <div className="glass-card p-4">
              <div className="section-header mb-3">
                <Activity size={14} className="text-cyber-cyan" />
                Live Snapshot
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Heart Rate', value: latest.heartRate, unit: 'bpm', icon: Heart, color: '#ef4444' },
                  { label: 'SpO2', value: latest.spo2, unit: '%', icon: Droplets, color: '#06b6d4' },
                  { label: 'Systolic', value: latest.systolic, unit: 'mmHg', icon: Activity, color: '#8b5cf6' },
                  { label: 'Diastolic', value: latest.diastolic, unit: 'mmHg', icon: Activity, color: '#6d28d9' },
                  { label: 'Temperature', value: latest.temperature.toFixed(1), unit: '°C', icon: Thermometer, color: '#f59e0b' },
                  { label: 'Stress', value: latest.stressScore, unit: '/100', icon: Zap, color: '#ec4899' },
                ].map((v) => {
                  const Icon = v.icon;
                  return (
                    <div key={v.label} className="bg-navy-900/60 rounded-lg p-2.5 border border-slate-700/20">
                      <div className="flex items-center gap-1 mb-1">
                        <Icon size={10} style={{ color: v.color }} />
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider">{v.label}</span>
                      </div>
                      <span className="text-base font-bold text-slate-100">{v.value}</span>
                      <span className="text-[10px] text-slate-500 ml-1">{v.unit}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Main content ── */}
          <div className="lg:col-span-3 space-y-4">
            {/* Tab navigation */}
            <div className="flex items-center gap-2">
              {(['vitals', 'labs', 'trends'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={activeTab === tab ? 'cyber-tab-active' : 'cyber-tab'}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Vitals charts */}
            {activeTab === 'vitals' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                <VitalsChart data={patient.vitals} dataKey="heartRate" label="Heart Rate" color="#ef4444" unit="bpm" icon={Heart} />
                <VitalsChart data={patient.vitals} dataKey="spo2" label="SpO2" color="#06b6d4" unit="%" icon={Wind} />
                <VitalsChart data={patient.vitals} dataKey="sleepHours" label="Sleep" color="#8b5cf6" unit="hrs" icon={Moon} />
                <VitalsChart data={patient.vitals} dataKey="steps" label="Daily Steps" color="#10b981" unit="steps" icon={Footprints} />
                <VitalsChart data={patient.vitals} dataKey="temperature" label="Temperature" color="#f59e0b" unit="°C" icon={Thermometer} />
                <VitalsChart data={patient.vitals} dataKey="stressScore" label="Stress Score" color="#ec4899" unit="/100" icon={Zap} />
              </div>
            )}

            {/* Lab trends */}
            {activeTab === 'labs' && (
              <div className="space-y-4">
                <div className="glass-card p-5">
                  <div className="section-header mb-4">
                    <BarChart2 size={14} className="text-cyber-cyan" />
                    Lab Trends Over Time
                  </div>
                  {labTrend.length > 1 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={labTrend} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#0a1628', border: '1px solid rgba(6,182,212,0.2)', borderRadius: '8px', fontSize: '11px' }} />
                        <Bar dataKey="Blood Sugar" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Cholesterol" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Hemoglobin" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-32 text-slate-600 text-sm">Only 1 lab record — need multiple data points for trend</div>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Blood Sugar', value: patient.labs[0]?.bloodSugar ?? '—', unit: 'mg/dL', normal: '<100 mg/dL', color: patient.labs[0]?.bloodSugar > 125 ? '#ef4444' : '#10b981' },
                    { label: 'Cholesterol', value: patient.labs[0]?.cholesterol ?? '—', unit: 'mg/dL', normal: '<200 mg/dL', color: patient.labs[0]?.cholesterol > 200 ? '#f59e0b' : '#10b981' },
                    { label: 'Hemoglobin', value: patient.labs[0]?.hemoglobin ?? '—', unit: 'g/dL', normal: '13–17 g/dL', color: patient.labs[0]?.hemoglobin < 12 ? '#ef4444' : '#10b981' },
                  ].map((l) => (
                    <div key={l.label} className="glass-card p-4">
                      <div className="text-xs text-slate-500 mb-1">{l.label}</div>
                      <div className="text-2xl font-bold" style={{ color: l.color }}>{l.value}</div>
                      <div className="text-[10px] text-slate-500">{l.unit}</div>
                      <div className="text-[10px] text-slate-600 mt-1">Normal: {l.normal}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BP + steps trend */}
            {activeTab === 'trends' && (
              <div className="space-y-4">
                <div className="glass-card p-5">
                  <div className="section-header mb-4">
                    <TrendingUp size={14} className="text-cyber-cyan" />
                    Blood Pressure 30-Day Trend
                  </div>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={patient.vitals} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tickFormatter={(d) => d.slice(8)} tick={{ fill: '#64748b', fontSize: 10 }} interval={4} />
                      <YAxis domain={['auto', 'auto']} tick={{ fill: '#64748b', fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: '#0a1628', border: '1px solid rgba(6,182,212,0.2)', borderRadius: '8px', fontSize: '11px' }} />
                      <Line type="monotone" dataKey="systolic" stroke="#ef4444" strokeWidth={2} dot={false} name="Systolic" />
                      <Line type="monotone" dataKey="diastolic" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Diastolic" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="glass-card p-5">
                  <div className="section-header mb-4">
                    <Footprints size={14} className="text-risk-green" />
                    Activity & Sleep Correlation
                  </div>
                  <ResponsiveContainer width="100%" height={160}>
                    <AreaChart data={patient.vitals.slice(-14)} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                      <defs>
                        <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tickFormatter={(d) => d.slice(8)} tick={{ fill: '#64748b', fontSize: 10 }} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: '#0a1628', border: '1px solid rgba(6,182,212,0.2)', borderRadius: '8px', fontSize: '11px' }} />
                      <Area type="monotone" dataKey="steps" stroke="#10b981" strokeWidth={2} fill="url(#stepsGrad)" name="Steps" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* ── Risk Predictions ── */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="section-header">
                  <AlertTriangle size={14} className="text-risk-yellow" />
                  AI Risk Predictions
                </div>
                <button onClick={() => setShowAI(true)} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-cyber-cyan transition-colors">
                  <Info size={11} />
                  How MEDVERSE-X thinks
                </button>
              </div>
              <div className="space-y-3">
                {patient.prediction.map((pred, i) => (
                  <div key={pred.condition} className={`rounded-xl border p-4 transition-all duration-300 cursor-pointer ${pred.probability >= 75 ? 'border-risk-red/30 bg-risk-red/5' : pred.probability >= 50 ? 'border-risk-yellow/30 bg-risk-yellow/5' : 'border-risk-green/30 bg-risk-green/5'}`}
                    onClick={() => setExpandedPred(expandedPred === i ? null : i)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-slate-100">{pred.condition}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${pred.probability >= 75 ? 'text-risk-red bg-risk-red/10' : pred.probability >= 50 ? 'text-risk-yellow bg-risk-yellow/10' : 'text-risk-green bg-risk-green/10'}`}>
                            {pred.probability}% risk
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-1">Predicted within: {pred.timeframe}</div>
                        <div className="mt-2">
                          <div className="progress-bar">
                            <div
                              className={`h-full rounded-full transition-all duration-1000 ${pred.probability >= 75 ? 'bg-gradient-to-r from-red-700 to-risk-red' : pred.probability >= 50 ? 'bg-gradient-to-r from-amber-700 to-risk-yellow' : 'bg-gradient-to-r from-emerald-700 to-risk-green'}`}
                              style={{ width: `${pred.probability}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      {expandedPred === i ? <ChevronUp size={14} className="text-slate-400 shrink-0" /> : <ChevronDown size={14} className="text-slate-400 shrink-0" />}
                    </div>
                    {expandedPred === i && (
                      <div className="mt-3 pt-3 border-t border-slate-700/30 text-xs text-slate-300 leading-relaxed">
                        <span className="text-cyber-cyan font-medium">AI Reasoning: </span>{pred.reasoning}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* ── Medication Tracker ── */}
            {patient.medications.length > 0 && (
              <div className="glass-card p-5">
                <div className="section-header mb-4">
                  <Pill size={14} className="text-cyber-violet" />
                  Medication Tracker
                </div>
                <div className="space-y-3">
                  {patient.medications.map((med) => (
                    <div key={med.name} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-navy-900/60 border border-slate-700/20 hover:border-slate-700/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-cyber-violet/10 border border-cyber-violet/20 flex items-center justify-center shrink-0">
                          <Pill size={14} className="text-cyber-violet" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-slate-200">{med.name}</div>
                          <div className="text-xs text-slate-500">{med.frequency}</div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="flex items-center gap-1 text-xs text-slate-400 justify-end">
                          <Clock size={10} />
                          {med.nextDose}
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          <div className="progress-bar w-16">
                            <div className={`h-full rounded-full ${med.adherence >= 90 ? 'bg-risk-green' : med.adherence >= 75 ? 'bg-risk-yellow' : 'bg-risk-red'}`} style={{ width: `${med.adherence}%` }} />
                          </div>
                          <span className="text-[10px] text-slate-500">{med.adherence}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showAI && <AIExplainModal patient={patient} onClose={() => setShowAI(false)} />}
    </Layout>
  );
}
