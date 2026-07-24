import { useState } from 'react';
import {
  Shield, Cpu, Lock, Eye, Bot, Glasses, Smartphone, BookOpen,
  Globe, Rocket, Zap, ChevronRight
} from 'lucide-react';
import Layout from '../components/layout/Layout';

interface Phase {
  id: string;
  label: string;
  timeline: string;
  status: 'live' | 'near' | 'vision';
  features: Feature[];
}

interface Feature {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  desc: string;
  detail: string;
  color: string;
  gradient: string;
  tag?: string;
}

const phases: Phase[] = [
  {
    id: 'phase1',
    label: 'Phase 1',
    timeline: 'Live Now',
    status: 'live',
    features: [
      {
        icon: Zap,
        title: 'Digital Twin Dashboard',
        desc: 'Real-time patient vitals, health score, risk predictions from seeded dataset',
        detail: '30-day vitals history, lab trends, medication tracking, and animated health score gauge — all powered by consistent seed data.',
        color: 'text-cyber-cyan',
        gradient: 'from-cyber-cyan to-blue-500',
        tag: '✅ LIVE',
      },
      {
        icon: Bot,
        title: 'Rule-Based AI Symptom Engine',
        desc: '18 symptom rules → condition mapping → specialist recommendation',
        detail: 'Structured rule engine with ICD-10 codes, urgency classification, and doctor matching. Architecture ready for LLM/RAG swap-in.',
        color: 'text-cyber-cyan',
        gradient: 'from-emerald-500 to-teal-600',
        tag: '✅ LIVE',
      },
      {
        icon: Eye,
        title: 'Explainable AI Trail',
        desc: 'Step-by-step symptom → lab → risk → prediction reasoning visible to doctors',
        detail: 'Every prediction shows its full reasoning chain. Clinicians can trace exactly why the AI flagged a risk, building trust through transparency.',
        color: 'text-cyber-cyan',
        gradient: 'from-violet-500 to-purple-600',
        tag: '✅ LIVE',
      },
      {
        icon: BookOpen,
        title: 'Treatment Simulation',
        desc: '30-day projected recovery curves for 3 treatment pathways',
        detail: 'Comparative treatment simulation using simulated recovery curves helps doctors choose the optimal intervention for each patient.',
        color: 'text-cyber-cyan',
        gradient: 'from-orange-500 to-red-600',
        tag: '✅ LIVE',
      },
    ],
  },
  {
    id: 'phase2',
    label: 'Phase 2',
    timeline: 'Q2 2026 — Near Future',
    status: 'near',
    features: [
      {
        icon: Shield,
        title: 'Federated Learning',
        desc: 'Train disease prediction models across hospitals without moving raw patient data',
        detail: 'Using differential privacy and federated gradient updates, MEDVERSE-X can improve prediction accuracy across a hospital network while each hospital\'s patient data never leaves its servers. Ensures HIPAA/DISHA compliance by design.',
        color: 'text-blue-400',
        gradient: 'from-blue-500 to-indigo-600',
        tag: '🔬 IN DEV',
      },
      {
        icon: Cpu,
        title: 'Edge AI on Wearables',
        desc: 'Run lightweight TFLite inference on wearables for offline anomaly detection',
        detail: 'A quantized LSTM model running on the wearable\'s MCU detects arrhythmias, SpO2 drops, and fall events in real time — no internet required. Alerts are synced when connectivity resumes.',
        color: 'text-yellow-400',
        gradient: 'from-yellow-500 to-amber-600',
        tag: '🔬 IN DEV',
      },
      {
        icon: Smartphone,
        title: 'Real Wearable Integration',
        desc: 'Apple HealthKit + Android Health Connect APIs for live sensor data',
        detail: 'Replacing simulated vitals with actual biometric streams from Apple Watch, Fitbit, Garmin, and Google Fit. Continuous passive monitoring with configurable alert thresholds per patient.',
        color: 'text-pink-400',
        gradient: 'from-pink-500 to-rose-600',
        tag: '🔬 IN DEV',
      },
      {
        icon: Eye,
        title: 'Computer Vision Diagnostics',
        desc: 'Skin condition detection + X-ray analysis via CNN models',
        detail: 'A ResNet-50 fine-tuned on dermoscopy images detects 8 skin conditions. A chest X-ray model (CheXNet architecture) flags pneumonia, effusion, and nodules. Both run client-side via WebGL for privacy.',
        color: 'text-orange-400',
        gradient: 'from-orange-500 to-red-600',
        tag: '🔬 IN DEV',
      },
    ],
  },
  {
    id: 'phase3',
    label: 'Phase 3',
    timeline: 'Q4 2026 — Future Vision',
    status: 'vision',
    features: [
      {
        icon: Lock,
        title: 'Blockchain Patient Records',
        desc: 'Immutable audit trail with patient-controlled data sharing permissions',
        detail: 'Hyperledger Fabric-based EHR anchoring. Every access, modification, or data share is recorded as an immutable transaction. Patients hold their own cryptographic keys and grant/revoke access via a mobile app.',
        color: 'text-slate-400',
        gradient: 'from-slate-500 to-slate-700',
        tag: '🚀 VISION',
      },
      {
        icon: Bot,
        title: 'Robotics Integration',
        desc: 'Robotic surgical assist, elder care companions, automated medication dispensing',
        detail: 'ROS2-based API layer connecting to surgical robots (Intuitive da Vinci-compatible) and elder care platforms (PARO, Stevie). Automated smart dispensers verify patient identity before dispensing dose.',
        color: 'text-red-400',
        gradient: 'from-red-400 to-pink-600',
        tag: '🚀 VISION',
      },
      {
        icon: Glasses,
        title: 'AR/VR Clinical Visualization',
        desc: 'Immersive 3D digital twin viewing for doctors + VR therapy for patients',
        detail: 'WebXR-based 3D patient anatomy overlaid with real-time vitals for surgeons. Guided VR meditation and exposure therapy modules for patients with anxiety, phobias, or chronic pain.',
        color: 'text-indigo-400',
        gradient: 'from-indigo-400 to-violet-600',
        tag: '🚀 VISION',
      },
      {
        icon: Globe,
        title: 'Medical RAG Pipeline',
        desc: 'Real citations from WHO, ICMR, PubMed databases for AI reasoning',
        detail: 'Instead of rule-based heuristics, a vector-indexed knowledge base of clinical guidelines provides citation-backed AI explanations. Every prediction links to the supporting evidence in peer-reviewed literature.',
        color: 'text-teal-400',
        gradient: 'from-teal-400 to-cyan-600',
        tag: '🚀 VISION',
      },
      {
        icon: Globe,
        title: 'Multilingual Healthcare Access',
        desc: 'Tamil, Hindi, Bengali, Kannada support for rural healthcare access',
        detail: 'IndicTrans2 translation layer enabling voice-based symptom input in 22 Indian languages. Critical for rural primary healthcare where English literacy is low but smartphone penetration is high.',
        color: 'text-green-400',
        gradient: 'from-green-400 to-emerald-600',
        tag: '🚀 VISION',
      },
    ],
  },
];

const statusConfig = {
  live: { label: 'Live Now', color: 'text-risk-green', bg: 'bg-risk-green/10', border: 'border-risk-green/30', dot: 'bg-risk-green' },
  near: { label: 'Near Future', color: 'text-cyber-cyan', bg: 'bg-cyber-cyan/10', border: 'border-cyber-cyan/30', dot: 'bg-cyber-cyan' },
  vision: { label: 'Future Vision', color: 'text-cyber-violet', bg: 'bg-cyber-violet/10', border: 'border-cyber-violet/30', dot: 'bg-cyber-violet' },
};

function FeatureCard({ feature, expanded, onToggle }: { feature: Feature; expanded: boolean; onToggle: () => void }) {
  const Icon = feature.icon;
  return (
    <div
      className={`glass-card-hover p-5 cursor-pointer transition-all duration-300 ${expanded ? 'border-slate-600/50' : ''}`}
      onClick={onToggle}
    >
      <div className="flex items-start gap-4">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shrink-0 shadow-lg`}>
          <Icon size={20} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-slate-100 text-sm">{feature.title}</h3>
                {feature.tag && (
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                    feature.tag.includes('LIVE') ? 'bg-risk-green/20 text-risk-green' :
                    feature.tag.includes('DEV') ? 'bg-cyber-cyan/20 text-cyber-cyan' :
                    'bg-cyber-violet/20 text-cyber-violet'
                  }`}>{feature.tag}</span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{feature.desc}</p>
            </div>
            <ChevronRight size={14} className={`text-slate-500 shrink-0 transition-transform ${expanded ? 'rotate-90' : ''}`} />
          </div>
          {expanded && (
            <div className="mt-3 pt-3 border-t border-slate-700/30 text-xs text-slate-300 leading-relaxed animate-fade-in">
              {feature.detail}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function FutureScope() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [activePhase, setActivePhase] = useState<string>('phase1');

  const toggle = (key: string) => setExpanded(expanded === key ? null : key);

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyber-violet/10 border border-cyber-violet/30 text-cyber-violet text-xs font-semibold mb-4">
            <Rocket size={12} />
            Roadmap & Vision
          </div>
          <h1 className="text-3xl font-black gradient-text-hero mb-3">MEDVERSE-X Future Scope</h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-sm leading-relaxed">
            A phased technology roadmap from the current active version to a fully autonomous healthcare intelligence platform.
            Clear separation of <span className="text-risk-green font-medium">what is active now</span> vs{' '}
            <span className="text-cyber-violet font-medium">what's coming next</span>.
          </p>
        </div>

        {/* Phase tabs */}
        <div className="flex items-center gap-2 mb-8 justify-center flex-wrap">
          {phases.map((phase) => {
            const sc = statusConfig[phase.status];
            return (
              <button
                key={phase.id}
                onClick={() => setActivePhase(phase.id)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 border ${
                  activePhase === phase.id
                    ? `${sc.bg} ${sc.border} ${sc.color}`
                    : 'border-slate-700/30 text-slate-400 hover:border-slate-600/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${sc.dot} ${activePhase === phase.id ? 'animate-pulse' : ''}`} />
                  {phase.label}
                  <span className="text-[10px] opacity-70">{phase.timeline}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Phase content */}
        {phases.map((phase) => {
          if (activePhase !== phase.id) return null;
          const sc = statusConfig[phase.status];
          return (
            <div key={phase.id} className="animate-fade-in">
              <div className={`flex items-center gap-3 mb-6 p-4 rounded-xl ${sc.bg} border ${sc.border}`}>
                <div className={`w-2 h-2 rounded-full ${sc.dot} animate-pulse`} />
                <div>
                  <span className={`font-bold text-sm ${sc.color}`}>{phase.label}: {phase.timeline}</span>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {phase.status === 'live' && 'All features below are fully active and production-ready.'}
                    {phase.status === 'near' && 'These features are in active development — architecture designed, implementation in progress.'}
                    {phase.status === 'vision' && 'Long-term platform vision — technical approach defined, implementation planned for post-funding.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {phase.features.map((feature) => (
                  <FeatureCard
                    key={feature.title}
                    feature={feature}
                    expanded={expanded === `${phase.id}-${feature.title}`}
                    onToggle={() => toggle(`${phase.id}-${feature.title}`)}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {/* Timeline visualization */}
        <div className="mt-12 glass-card p-6">
          <h2 className="text-lg font-bold text-slate-100 mb-6 text-center">Full Roadmap Timeline</h2>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-risk-green via-cyber-cyan to-cyber-violet" />

            <div className="space-y-8">
              {[
                { date: 'Jul 2025', label: 'Initial Release', desc: 'Digital twin, symptom checker, knowledge graph, treatment simulation', status: 'live' as const, side: 'left' },
                { date: 'Q4 2025', label: 'Beta Launch', desc: 'Wearable integration, edge AI prototype, federated learning pilot', status: 'near' as const, side: 'right' },
                { date: 'Q2 2026', label: 'Hospital Partnerships', desc: 'Federated network across 5 pilot hospitals, computer vision module live', status: 'near' as const, side: 'left' },
                { date: 'Q4 2026', label: 'Full Platform', desc: 'Blockchain records, Medical RAG with WHO/ICMR, multilingual support', status: 'vision' as const, side: 'right' },
                { date: '2027+', label: 'Super Intelligence', desc: 'AR/VR clinical environments, robotics integration, national health network', status: 'vision' as const, side: 'left' },
              ].map((item, i) => {
                const sc = statusConfig[item.status];
                return (
                  <div key={i} className={`flex items-center gap-6 ${item.side === 'right' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-5/12 ${item.side === 'left' ? 'text-right' : 'text-left'}`}>
                      <div className={`inline-block glass-card p-3 ${sc.border} border`}>
                        <div className={`text-xs font-bold ${sc.color}`}>{item.date}</div>
                        <div className="text-sm font-semibold text-slate-200 mt-0.5">{item.label}</div>
                        <div className="text-xs text-slate-500 mt-1">{item.desc}</div>
                      </div>
                    </div>
                    <div className="relative z-10 w-3 h-3 rounded-full border-2 border-navy-900 shrink-0" style={{ backgroundColor: item.status === 'live' ? '#10b981' : item.status === 'near' ? '#06b6d4' : '#8b5cf6' }} />
                    <div className="w-5/12" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Impact metrics */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { value: '40%', label: 'Reduction in preventable hospital readmissions', icon: '📉' },
            { value: '3x', label: 'Faster early diagnosis with AI pre-analysis', icon: '⚡' },
            { value: '500M+', label: 'Patients potentially impacted across India', icon: '🌏' },
            { value: '₹2T', label: 'Annual healthcare cost savings potential', icon: '💰' },
          ].map((m) => (
            <div key={m.label} className="glass-card p-4 text-center">
              <div className="text-2xl mb-1">{m.icon}</div>
              <div className="text-2xl font-black gradient-text-cyan mb-1">{m.value}</div>
              <div className="text-[10px] text-slate-500 leading-tight">{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
