import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import {
  Brain, Network, Shield, Eye, Cpu, Wifi, Zap, Database,
  Activity, BarChart3, Bot, Glasses, Stethoscope, ChevronRight,
  Heart, Lock, Globe
} from 'lucide-react';

const technologies = [
  { icon: Brain, label: 'Agentic AI', desc: 'Autonomous multi-agent reasoning chains', color: 'from-violet-500 to-purple-600' },
  { icon: Database, label: 'Medical RAG', desc: 'Retrieval-augmented clinical knowledge', color: 'from-cyan-500 to-blue-600' },
  { icon: Activity, label: 'Digital Twin', desc: 'Living real-time patient simulation', color: 'from-emerald-500 to-teal-600' },
  { icon: Eye, label: 'Computer Vision', desc: 'Skin/X-ray/scan AI analysis', color: 'from-orange-500 to-red-600' },
  { icon: Shield, label: 'Federated Learning', desc: 'Privacy-preserving distributed ML', color: 'from-blue-500 to-indigo-600' },
  { icon: Cpu, label: 'Edge AI', desc: 'On-device inference for wearables', color: 'from-yellow-500 to-amber-600' },
  { icon: Wifi, label: 'IoT Wearables', desc: 'Real-time health data streams', color: 'from-pink-500 to-rose-600' },
  { icon: Zap, label: 'Explainable AI', desc: 'Transparent clinical reasoning trails', color: 'from-lime-500 to-green-600' },
  { icon: Lock, label: 'Blockchain', desc: 'Immutable patient record audit trail', color: 'from-slate-400 to-slate-600' },
  { icon: Network, label: 'Knowledge Graphs', desc: 'Disease–symptom–drug relationships', color: 'from-fuchsia-500 to-violet-600' },
  { icon: BarChart3, label: 'Predictive Analytics', desc: '90-day risk forecasting models', color: 'from-teal-500 to-cyan-600' },
  { icon: Bot, label: 'Robotics Integration', desc: 'Surgical assist & elder care robots', color: 'from-red-400 to-pink-600' },
  { icon: Glasses, label: 'AR/VR Visualization', desc: 'Immersive 3D clinical environments', color: 'from-indigo-400 to-violet-600' },
];

const stats = [
  { value: '15+', label: 'Patient Profiles', icon: Heart },
  { value: '30-day', label: 'Vitals History', icon: Activity },
  { value: '18', label: 'Symptom Rules', icon: Brain },
  { value: '15', label: 'Specialist Doctors', icon: Stethoscope },
];

export default function Landing() {
  const navigate = useNavigate();
  const { setRole } = useApp();

  const handleRole = (role: 'patient' | 'doctor') => {
    setRole(role);
    navigate(role === 'patient' ? '/patient' : '/doctor');
  };

  return (
    <div className="min-h-screen bg-navy-900 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-cyber-cyan/5 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full bg-cyber-violet/5 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 rounded-full bg-cyber-cyan/3 blur-3xl" />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: `
              linear-gradient(rgba(6,182,212,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(6,182,212,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="relative pt-24 pb-16">
        {/* ── Hero Section ───────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 text-center py-16">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan text-xs font-semibold mb-8 animate-fade-in">
            <div className="w-1.5 h-1.5 rounded-full bg-risk-green animate-pulse" />
            MEDVERSE-X Enterprise — Healthcare AI Platform
          </div>

          {/* Wordmark */}
          <h1 className="text-5xl sm:text-7xl font-black mb-4 animate-slide-in leading-none tracking-tight">
            <span className="gradient-text-hero text-glow-cyan">MEDVERSE</span>
            <span className="text-cyber-violet">-X</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 font-medium mb-2 animate-slide-in animate-delay-100">
            Autonomous Digital Twin Healthcare Super Intelligence
          </p>
          <p className="text-sm sm:text-base text-slate-500 max-w-2xl mx-auto mb-10 animate-slide-in animate-delay-200 leading-relaxed">
            Unifying fragmented patient data — hospitals, labs, pharmacies, wearables — into a
            <span className="text-cyber-cyan"> living digital twin</span> per patient. Predicting diseases,
            simulating treatments, and coordinating care — shifting healthcare from
            <span className="text-cyber-violet"> reactive to proactive</span>.
          </p>

          {/* Stats bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto mb-12 animate-fade-in animate-delay-300">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="glass-card p-4 text-center">
                  <Icon size={18} className="text-cyber-cyan mx-auto mb-1" />
                  <div className="text-xl font-black gradient-text-cyan">{s.value}</div>
                  <div className="text-xs text-slate-400">{s.label}</div>
                </div>
              );
            })}
          </div>

          {/* Role selector */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-in animate-delay-300">
            <button
              onClick={() => handleRole('patient')}
              className="group relative w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-base bg-gradient-to-r from-cyber-cyan to-cyan-400 text-navy-900 shadow-glow-cyan hover:shadow-[0_0_40px_rgba(6,182,212,0.5)] transition-all duration-300 hover:scale-105 flex items-center justify-center gap-3"
            >
              <Heart size={20} className="group-hover:animate-pulse" />
              <div className="text-left">
                <div>Continue as Patient</div>
                <div className="text-xs font-normal opacity-70">View your digital health twin</div>
              </div>
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => handleRole('doctor')}
              className="group relative w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-base bg-gradient-to-r from-cyber-violet to-purple-500 text-white shadow-glow-violet hover:shadow-[0_0_40px_rgba(139,92,246,0.5)] transition-all duration-300 hover:scale-105 flex items-center justify-center gap-3"
            >
              <Stethoscope size={20} className="group-hover:animate-pulse" />
              <div className="text-left">
                <div>Continue as Doctor</div>
                <div className="text-xs font-normal opacity-70">AI-assisted patient management</div>
              </div>
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Demo note */}
          <p className="mt-4 text-xs text-slate-600 animate-fade-in animate-delay-500">
            Demo uses seeded dataset — consistent and repeatable across all demo runs
          </p>
        </section>

        {/* ── How MEDVERSE-X Works ───────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 py-12">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-100 mb-2">How MEDVERSE-X Thinks</h2>
            <p className="text-slate-500 text-sm">From fragmented data → to actionable intelligence</p>
          </div>
          <div className="flex flex-col md:flex-row items-stretch gap-0 relative">
            {[
              { step: '01', title: 'Data Ingestion', desc: 'Vitals, labs, wearables, pharmacy & hospital records unified into a single patient profile', icon: Database, color: 'text-cyber-cyan' },
              { step: '02', title: 'Digital Twin', desc: 'A real-time simulation of the patient\'s physiology — updated continuously from all data streams', icon: Activity, color: 'text-cyber-violet' },
              { step: '03', title: 'AI Reasoning', desc: 'Rule-based + ML hybrid engine analyzes patterns, flags risks, and generates explainable predictions', icon: Brain, color: 'text-cyber-cyan' },
              { step: '04', title: 'Proactive Care', desc: 'Recommends doctors, simulates treatments, and sends reminders — before the patient deteriorates', icon: Heart, color: 'text-risk-green' },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="flex md:flex-col flex-row items-start md:items-center gap-4 flex-1">
                  <div className="glass-card p-5 w-full text-center hover:border-cyber-cyan/30 transition-all duration-300 group">
                    <div className="text-xs font-mono text-slate-600 mb-2">{item.step}</div>
                    <div className={`w-10 h-10 rounded-xl bg-navy-900/50 border border-slate-700/50 flex items-center justify-center mx-auto mb-3 group-hover:border-cyber-cyan/30 transition-all`}>
                      <Icon size={20} className={item.color} />
                    </div>
                    <div className="font-semibold text-slate-200 text-sm mb-1">{item.title}</div>
                    <div className="text-xs text-slate-500 leading-relaxed">{item.desc}</div>
                  </div>
                  {i < 3 && (
                    <div className="hidden md:flex items-center text-slate-700 -mx-3 z-10">
                      <ChevronRight size={20} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Technology Grid ────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 py-12">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-100 mb-2">Powered by 13 Advanced Technologies</h2>
            <p className="text-slate-500 text-sm">A convergent architecture spanning AI, blockchain, robotics, and extended reality</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {technologies.map((tech, i) => {
              const Icon = tech.icon;
              return (
                <div
                  key={tech.label}
                  className="glass-card-hover p-4 group cursor-default"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${tech.color} flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="text-sm font-semibold text-slate-200 mb-1">{tech.label}</div>
                  <div className="text-xs text-slate-500 leading-relaxed">{tech.desc}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Problem Statement ─────────────────────────── */}
        <section className="max-w-4xl mx-auto px-6 py-12">
          <div className="glass-card p-8 glow-border-cyan">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyber-cyan/10 border border-cyber-cyan/30 flex items-center justify-center shrink-0">
                <Globe size={24} className="text-cyber-cyan" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-100 mb-3">The Problem We Solve</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { problem: 'Fragmented records across 5+ systems per patient', solution: 'Unified digital twin from all sources' },
                    { problem: 'Reactive care — detect disease after symptoms appear', solution: '90-day predictive risk forecasting' },
                    { problem: 'Doctor overload — average 5 min per patient consultation', solution: 'AI pre-analysis: reasoning ready before consult' },
                    { problem: 'Medication non-adherence costs ₹2T/year in India', solution: 'Smart reminders + adherence tracking' },
                  ].map((item) => (
                    <div key={item.problem} className="flex flex-col gap-1 p-3 rounded-lg bg-navy-900/60 border border-slate-700/30">
                      <div className="flex items-start gap-2">
                        <span className="text-risk-red text-xs mt-0.5">✗</span>
                        <span className="text-xs text-slate-400">{item.problem}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-risk-green text-xs mt-0.5">✓</span>
                        <span className="text-xs text-cyber-cyan font-medium">{item.solution}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 py-8 text-center">
          <p className="text-slate-500 text-sm mb-6">Ready to explore? Select your role to begin the demo.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => handleRole('patient')}
              className="btn-cyber-primary flex items-center gap-2"
            >
              <Heart size={16} />
              Patient Dashboard
              <ChevronRight size={14} />
            </button>
            <button
              onClick={() => handleRole('doctor')}
              className="btn-cyber-secondary flex items-center gap-2"
            >
              <Stethoscope size={16} />
              Doctor Dashboard
              <ChevronRight size={14} />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
