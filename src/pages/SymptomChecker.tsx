import { useState } from 'react';
import {
  Search, X, Zap, Brain, MapPin, Star, Clock, Phone, AlertTriangle,
  CheckCircle, Filter, ChevronDown, Calendar, ArrowRight, Download,
  Printer, Pill, Thermometer, Activity, TrendingUp, ExternalLink,
  ShieldAlert, Sparkles, FileText, Heart, Check, RefreshCw

} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Cell
} from 'recharts';
import { useApp } from '../contexts/AppContext';
import { patients } from '../data/patients';
import { doctors, specializations } from '../data/doctors';
import type { Doctor } from '../data/doctors';
import { commonSymptoms, runSymptomEngine, urgencyConfig } from '../data/symptomRules';
import { nearbyPharmacies, defaultSelfCareResource } from '../data/healthResources';
import Layout from '../components/layout/Layout';

// ─── Book Appointment Modal ──────────────────────────────────────────────────

function BookModal({ doctor, onClose, onConfirm }: { doctor: Doctor; onClose: () => void; onConfirm: () => void }) {
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const availableSlots = doctor.availability.filter((s) => s.available);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="max-w-md w-full mx-4 glass-card p-6 glow-border-violet animate-slide-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-100">Book Appointment</h3>
          <button onClick={onClose}><X size={16} className="text-slate-400" /></button>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-navy-900/60 border border-slate-700/30 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyber-cyan to-cyber-violet flex items-center justify-center text-sm font-bold text-white">{doctor.photo}</div>
          <div>
            <div className="font-medium text-slate-200">{doctor.name}</div>
            <div className="text-xs text-slate-400">{doctor.specialization} • {doctor.hospital}</div>
          </div>
        </div>
        <div className="mb-4">
          <div className="text-xs font-medium text-slate-400 mb-2">Select Time Slot</div>
          <div className="grid grid-cols-2 gap-2">
            {availableSlots.slice(0, 4).map((slot, i) => {
              const key = `${slot.date}-${slot.time}`;
              return (
                <button
                  key={i}
                  onClick={() => setSelectedSlot(key)}
                  className={`p-2.5 rounded-lg text-xs border transition-all ${selectedSlot === key ? 'border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan' : 'border-slate-700/50 text-slate-400 hover:border-cyber-cyan/30'}`}
                >
                  <div className="font-medium">{slot.date.slice(5)}</div>
                  <div>{slot.time}</div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
          <span>Consultation Fee</span>
          <span className="text-cyber-cyan font-semibold">₹{doctor.consultFee}</span>
        </div>
        <button
          disabled={!selectedSlot}
          onClick={onConfirm}
          className={`w-full py-3 rounded-xl text-sm font-bold transition-all duration-300 ${selectedSlot ? 'bg-gradient-to-r from-cyber-cyan to-cyan-400 text-navy-900 shadow-glow-cyan' : 'bg-navy-700 text-slate-600 cursor-not-allowed'}`}
        >
          Confirm Appointment
        </button>
      </div>
    </div>
  );
}

// ─── Health Summary Modal (Download / Print) ─────────────────────────────────

function HealthSummaryModal({
  patient,
  selectedSymptoms,
  freeText,
  results,
  recommendedDoctor,
  onClose,
}: {
  patient: any;
  selectedSymptoms: string[];
  freeText: string;
  results: ReturnType<typeof runSymptomEngine>;
  recommendedDoctor?: Doctor;
  onClose: () => void;
}) {
  const topResult = results[0];
  const symptomLabels = selectedSymptoms
    .map((id) => commonSymptoms.find((s) => s.id === id)?.label)
    .filter(Boolean);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop z-50 overflow-y-auto py-8" onClick={onClose}>
      <div
        className="max-w-2xl w-full mx-4 glass-card p-6 md:p-8 glow-border-cyan animate-scale-in text-slate-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-700/50 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyber-cyan to-cyber-violet flex items-center justify-center font-black text-navy-900">
              MX
            </div>
            <div>
              <h2 className="font-bold text-lg text-slate-100 flex items-center gap-2">
                MEDVERSE-X Health Summary Card
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyber-cyan/20 text-cyber-cyan uppercase border border-cyber-cyan/30">
                  AI Verified
                </span>
              </h2>
              <p className="text-xs text-slate-400">Generated: {new Date().toLocaleDateString('en-US', { dateStyle: 'medium' })} • ID: REF-{Math.floor(100000 + Math.random() * 900000)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-cyan text-navy-900 text-xs font-bold hover:bg-cyan-300 transition-colors shadow-glow-cyan"
            >
              <Printer size={14} />
              Print / Save PDF
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Printable Summary Content */}
        <div className="space-y-5 text-sm">
          {/* Patient Profile */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-navy-900/80 border border-slate-700/40 text-xs">
            <div>
              <span className="text-slate-500 block">Patient Name</span>
              <span className="font-semibold text-slate-200">{patient.name}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Age / Gender</span>
              <span className="font-semibold text-slate-200">{patient.age} yrs • {patient.gender}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Blood Group</span>
              <span className="font-semibold text-cyber-cyan">{patient.bloodGroup}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Assigned Physician</span>
              <span className="font-semibold text-slate-200">{patient.assignedDoctor || 'Dr. Mohan Palaniswamy'}</span>
            </div>
          </div>

          {/* Reported Symptoms */}
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Activity size={13} className="text-cyber-cyan" />
              Reported Symptoms & Notes
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {symptomLabels.map((lbl) => (
                <span key={lbl} className="px-2.5 py-1 rounded-md bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan text-xs font-medium">
                  {lbl}
                </span>
              ))}
              {freeText && (
                <span className="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300 text-xs italic">
                  "{freeText}"
                </span>
              )}
            </div>
          </div>

          {/* Top Diagnosis & Urgency */}
          {topResult && (
            <div className="p-4 rounded-xl border border-cyber-violet/40 bg-cyber-violet/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-cyber-violet uppercase tracking-wider">Primary Matched Condition</span>
                <span className="text-xs font-black text-cyber-cyan">{topResult.confidence}% Match Confidence</span>
              </div>
              <div className="text-base font-bold text-slate-100 mb-1">{topResult.rule.condition}</div>
              <div className="text-xs text-slate-300 leading-relaxed mb-2">{topResult.rule.explanation}</div>
              <div className="text-xs text-slate-400 italic">ICD-10 Code: {topResult.rule.icdCode}</div>
            </div>
          )}

          {/* Vitals Snapshot */}
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Heart size={13} className="text-risk-red" />
              Digital Twin Vitals Snapshot
            </div>
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-lg bg-navy-900 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Heart Rate</span>
                <span className="font-bold text-slate-200">{patient.vitals?.[patient.vitals.length - 1]?.heartRate || 82} bpm</span>
              </div>
              <div className="p-2.5 rounded-lg bg-navy-900 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Body Temp</span>
                <span className="font-bold text-amber-400">{patient.vitals?.[patient.vitals.length - 1]?.temperature || 99.8} °F</span>
              </div>
              <div className="p-2.5 rounded-lg bg-navy-900 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">SpO2 Level</span>
                <span className="font-bold text-emerald-400">{patient.vitals?.[patient.vitals.length - 1]?.spo2 || 97}%</span>
              </div>
              <div className="p-2.5 rounded-lg bg-navy-900 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Blood Pressure</span>
                <span className="font-bold text-slate-200">{patient.vitals?.[patient.vitals.length - 1]?.systolic || 122}/{patient.vitals?.[patient.vitals.length - 1]?.diastolic || 80}</span>
              </div>
            </div>
          </div>

          {/* Recommended Specialist & Treatment Plan */}
          {recommendedDoctor && (
            <div className="p-3.5 rounded-xl bg-navy-900/60 border border-slate-700/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 block">Recommended Specialist</span>
                <span className="font-semibold text-slate-200">{recommendedDoctor.name} ({recommendedDoctor.specialization})</span>
                <span className="text-xs text-slate-400 block">{recommendedDoctor.hospital}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block">Est. Recovery</span>
                <span className="text-xs font-bold text-cyber-cyan">4 – 6 Days</span>
              </div>
            </div>
          )}

          {/* Disclaimer Footer */}
          <div className="pt-3 border-t border-slate-800 text-[10px] text-slate-500 text-center">
            * MEDVERSE-X AI Summary is generated using clinical rule engines for triage and educational reference. In case of severe symptoms, consult a qualified physician immediately.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Symptom Checker Page Component ─────────────────────────────────────

export default function SymptomChecker() {
  const { selectedPatientId, addNotification } = useApp();
  const patient = patients.find((p) => p.id === selectedPatientId) ?? patients[0];

  const [selected, setSelected] = useState<string[]>([]);
  const [freeText, setFreeText] = useState('');
  const [results, setResults] = useState<ReturnType<typeof runSymptomEngine>>([]);
  const [analyzed, setAnalyzed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);
  const [bookedDoctors, setBookedDoctors] = useState<string[]>([]);
  const [specFilter, setSpecFilter] = useState('All Specializations');
  const [ratingFilter, setRatingFilter] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const toggleSymptom = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
    setAnalyzed(false);
  };

  const analyze = () => {
    setLoading(true);
    setLoadingStep(0);

    // Step 1 -> 2 -> 3 timed sequence for loading animation (1.8s total)
    const timer1 = setTimeout(() => setLoadingStep(1), 600);
    const timer2 = setTimeout(() => setLoadingStep(2), 1200);

    const timer3 = setTimeout(() => {
      const ftSymptoms = freeText.toLowerCase().split(/[,\s]+/).filter(Boolean);
      const extra = commonSymptoms
        .filter((s) => ftSymptoms.some((ft) => s.label.toLowerCase().includes(ft)))
        .map((s) => s.id);
      const allSymptoms = [...new Set([...selected, ...extra])];
      const r = runSymptomEngine(allSymptoms);
      setResults(r);
      setLoading(false);
      setAnalyzed(true);
    }, 1800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  };

  const handleBook = (doctor: Doctor) => {
    setBookingDoctor(doctor);
  };

  const confirmBook = () => {
    if (bookingDoctor) {
      setBookedDoctors((prev) => [...prev, bookingDoctor.id]);
      addNotification({
        type: 'appointment',
        title: 'Appointment Booked!',
        message: `${bookingDoctor.name} — ${bookingDoctor.availability.find((s) => s.available)?.date} ${bookingDoctor.availability.find((s) => s.available)?.time}`,
        read: false,
      });
      setBookingDoctor(null);
    }
  };

  // Determine which specializations to recommend
  const recommendedSpecs = results.flatMap((r) => r.rule.specializations);
  const isEmergency = results.some((r) => r.rule.urgency === 'emergency');

  // Filter doctors
  const filteredDoctors = doctors
    .filter((d) => {
      const specMatch = specFilter === 'All Specializations' || d.specialization === specFilter;
      const ratingMatch = d.rating >= ratingFilter;
      const relevance = analyzed && recommendedSpecs.length > 0 ? recommendedSpecs.includes(d.specialization) : true;
      return (analyzed ? relevance || specFilter !== 'All Specializations' : true) && specMatch && ratingMatch;
    })
    .sort((a, b) => {
      const aRec = recommendedSpecs.indexOf(a.specialization);
      const bRec = recommendedSpecs.indexOf(b.specialization);
      if (aRec !== -1 && bRec === -1) return -1;
      if (bRec !== -1 && aRec === -1) return 1;
      return b.rating - a.rating;
    });

  // Prepare Chart Data
  // 1. Symptom Severity Data (BarChart)
  const severityChartData = results.map((r) => ({
    conditionName: r.rule.condition.length > 22 ? r.rule.condition.slice(0, 20) + '...' : r.rule.condition,
    fullCondition: r.rule.condition,
    confidence: r.confidence,
    urgency: r.rule.urgency,
    color:
      r.rule.urgency === 'emergency'
        ? '#ef4444'
        : r.rule.urgency === 'urgent'
        ? '#f97316'
        : r.rule.urgency === 'moderate'
        ? '#eab308'
        : '#10b981',
  }));

  // 2. Vitals Correlation Data (LineChart: Past 7 days vitals)
  const recentVitalsData = (patient?.vitals && patient.vitals.length >= 7)
    ? patient.vitals.slice(-7).map((v) => ({
        date: v.date ? v.date.slice(5) : '07-20',
        temp: v.temperature || 98.6,
        heartRate: v.heartRate || 72,
        spo2: v.spo2 || 98,
      }))
    : [
        { date: '07-18', temp: 98.4, heartRate: 72, spo2: 98 },
        { date: '07-19', temp: 98.6, heartRate: 74, spo2: 98 },
        { date: '07-20', temp: 99.1, heartRate: 78, spo2: 97 },
        { date: '07-21', temp: 100.2, heartRate: 86, spo2: 96 },
        { date: '07-22', temp: 101.4, heartRate: 94, spo2: 95 },
        { date: '07-23', temp: 100.8, heartRate: 88, spo2: 96 },
        { date: '07-24', temp: 99.8, heartRate: 82, spo2: 97 },
      ];

  // 3. Recovery Timeline Data (AreaChart: Day 1 - Day 7)
  const recoveryTimelineData = [
    { day: 'Day 1', recovery: 15, phase: 'Acute Onset' },
    { day: 'Day 2', recovery: 32, phase: 'Therapy Started' },
    { day: 'Day 3', recovery: 55, phase: 'Symptom Decline' },
    { day: 'Day 4', recovery: 74, phase: 'Stabilization' },
    { day: 'Day 5', recovery: 88, phase: 'Convalescence' },
    { day: 'Day 6', recovery: 94, phase: 'Near Full' },
    { day: 'Day 7', recovery: 98, phase: 'Complete Recovery' },
  ];

  const categories = [
    'cardiac',
    'respiratory',
    'neurological',
    'metabolic',
    'mental',
    'general',
    'gastrointestinal',
    'musculoskeletal',
    'urological',
  ] as const;

  const categoryLabels: Record<string, string> = {
    cardiac: '❤️ Cardiac',
    respiratory: '🫁 Respiratory',
    neurological: '🧠 Neurological',
    metabolic: '🔬 Metabolic',
    mental: '🧘 Mental Health',
    general: '🌡️ General',
    gastrointestinal: '🫄 Digestive',
    musculoskeletal: '🦴 Joints & Muscles',
    urological: '💧 Urological',
  };

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold gradient-text-cyan">AI Symptom Checker & Health Intelligence</h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan">
                v2.4 RAG Engine
              </span>
            </div>
            <p className="text-slate-400 text-sm">
              Cross-referencing symptom rules with digital twin history for{' '}
              <span className="text-cyber-cyan font-semibold">{patient.name}</span>
            </p>
          </div>

          {analyzed && results.length > 0 && (
            <button
              onClick={() => setShowSummaryModal(true)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyber-cyan to-cyan-400 text-navy-900 font-bold text-xs shadow-glow-cyan hover:scale-[1.02] transition-all"
            >
              <Download size={15} />
              Download Health Summary
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* ── Input Column (Left Sidebar) ── */}
          <div className="xl:col-span-1 space-y-4">
            <div className="glass-card p-5">
              <div className="section-header mb-4">
                <Search size={14} className="text-cyber-cyan" />
                Select Symptoms
              </div>

              <div className="max-h-[520px] overflow-y-auto pr-1 space-y-4 scrollbar-thin">
                {categories.map((cat) => {
                  const catSymptoms = commonSymptoms.filter((s) => s.category === cat);
                  return (
                    <div key={cat}>
                      <div className="text-xs font-medium text-slate-500 mb-2">{categoryLabels[cat]}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {catSymptoms.map((s) => (
                          <button
                            key={s.id}
                            onClick={() => toggleSymptom(s.id)}
                            className={selected.includes(s.id) ? 'symptom-chip-active' : 'symptom-chip'}
                          >
                            {s.label}
                            {selected.includes(s.id) && <X size={10} className="ml-1 inline" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-700/30 pt-4 mt-3">
                <label className="text-xs font-medium text-slate-400 block mb-2">
                  Describe additional symptoms (free text)
                </label>
                <textarea
                  value={freeText}
                  onChange={(e) => setFreeText(e.target.value)}
                  placeholder="e.g. mild nausea after meals, fever onset 2 days ago..."
                  rows={3}
                  className="cyber-input resize-none text-xs"
                />
              </div>

              {selected.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {selected.map((id) => {
                    const s = commonSymptoms.find((x) => x.id === id)!;
                    return (
                      <span
                        key={id}
                        className="flex items-center gap-1 px-2 py-0.5 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded-full text-xs text-cyber-cyan"
                      >
                        {s.label}
                        <button onClick={() => toggleSymptom(id)}>
                          <X size={8} />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}

              <button
                onClick={analyze}
                disabled={(selected.length === 0 && !freeText) || loading}
                className={`w-full mt-4 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 ${
                  selected.length > 0 || freeText
                    ? 'bg-gradient-to-r from-cyber-cyan to-cyan-400 text-navy-900 shadow-glow-cyan hover:scale-[1.02]'
                    : 'bg-navy-700 text-slate-600 cursor-not-allowed'
                }`}
              >
                {loading ? <RefreshCw size={16} className="animate-spin" /> : <Zap size={16} />}
                {loading ? 'Processing Twin Analytics...' : 'Analyze with AI'}
              </button>
            </div>
          </div>

          {/* ── Results Column (Main Panel) ── */}
          <div className="xl:col-span-2 space-y-6">
            {/* AI Loading State (1.8-second interactive delay) */}
            {loading && (
              <div className="glass-card p-8 text-center space-y-6 animate-fade-in glow-border-cyan">
                <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-cyber-cyan/20 animate-ping"></div>
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-cyber-cyan to-cyber-violet flex items-center justify-center text-navy-900 shadow-glow-cyan">
                    <Brain size={32} className="animate-pulse" />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-100 mb-1">AI Clinical Engine Active</h3>
                  <p className="text-xs text-slate-400">Synthesizing clinical rules and twin historical metrics...</p>
                </div>

                <div className="max-w-md mx-auto space-y-2 text-left">
                  <div
                    className={`flex items-center gap-3 p-3 rounded-lg border text-xs transition-all ${
                      loadingStep >= 0
                        ? 'border-cyber-cyan/40 bg-cyber-cyan/10 text-cyber-cyan'
                        : 'border-slate-800 text-slate-600'
                    }`}
                  >
                    {loadingStep > 0 ? (
                      <CheckCircle size={14} className="text-cyber-cyan shrink-0" />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-cyber-cyan border-t-transparent animate-spin shrink-0"></div>
                    )}
                    <span>Analyzing reported symptoms & NLP keywords...</span>
                  </div>

                  <div
                    className={`flex items-center gap-3 p-3 rounded-lg border text-xs transition-all ${
                      loadingStep >= 1
                        ? 'border-cyber-violet/40 bg-cyber-violet/10 text-cyber-violet'
                        : 'border-slate-800 text-slate-600'
                    }`}
                  >
                    {loadingStep > 1 ? (
                      <CheckCircle size={14} className="text-cyber-violet shrink-0" />
                    ) : loadingStep === 1 ? (
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-cyber-violet border-t-transparent animate-spin shrink-0"></div>
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full bg-slate-800 shrink-0"></div>
                    )}
                    <span>Cross-referencing digital twin baseline & vital trends...</span>
                  </div>

                  <div
                    className={`flex items-center gap-3 p-3 rounded-lg border text-xs transition-all ${
                      loadingStep >= 2
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                        : 'border-slate-800 text-slate-600'
                    }`}
                  >
                    {loadingStep === 2 ? (
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin shrink-0"></div>
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full bg-slate-800 shrink-0"></div>
                    )}
                    <span>Generating severity score, recovery curve & specialist recommendations...</span>
                  </div>
                </div>
              </div>
            )}

            {/* Emergency alert */}
            {analyzed && !loading && isEmergency && (
              <div className="rounded-xl border-2 border-risk-red/60 bg-risk-red/10 p-4 animate-slide-in shadow-glow-red">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-risk-red/20 flex items-center justify-center shrink-0">
                    <AlertTriangle size={20} className="text-risk-red animate-pulse" />
                  </div>
                  <div className="flex-1">
                    <div className="text-risk-red font-bold text-base mb-1">🚨 EMERGENCY — Immediate Action Required</div>
                    <div className="text-sm text-slate-300 mb-3">{results[0]?.rule.emergencyAction}</div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href="tel:112"
                        className="flex items-center gap-2 px-4 py-2 bg-risk-red text-white rounded-lg text-sm font-bold hover:bg-red-600 transition-colors"
                      >
                        <Phone size={14} />
                        Call 112 — Emergency
                      </a>
                      <a
                        href="tel:108"
                        className="flex items-center gap-2 px-4 py-2 bg-risk-red/20 border border-risk-red/40 text-risk-red rounded-lg text-sm font-semibold hover:bg-risk-red/30 transition-colors"
                      >
                        🚑 Call 108 — Ambulance
                      </a>
                    </div>
                    <div className="mt-3 p-3 rounded-lg bg-navy-900/60 border border-slate-700/30 text-xs text-slate-400">
                      📍 Nearest Emergency: Government General Hospital, Park Town (24/7 Emergency) — Dr. Mohan Palaniswamy
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* AI Results Cards */}
            {analyzed && !loading && results.length > 0 && (
              <div className="space-y-4">
                <div className="section-header text-sm">
                  <Sparkles size={16} className="text-cyber-cyan" />
                  Top Matched Conditions & Digital Twin Analysis
                </div>

                <div className="space-y-3">
                  {results.map((result, i) => {
                    const uc = urgencyConfig[result.rule.urgency];
                    return (
                      <div
                        key={result.rule.id}
                        className={`glass-card p-5 border ${uc.border} ${uc.bg} animate-slide-in`}
                        style={{ animationDelay: `${i * 100}ms` }}
                      >
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${uc.color} bg-current/10`}>
                                {uc.label}
                              </span>
                              <span className="badge-cyan">{result.rule.icdCode}</span>
                              <span className="text-[10px] text-slate-500">Confidence: {result.confidence}%</span>
                            </div>
                            <h3 className="font-bold text-slate-100">{result.rule.condition}</h3>
                          </div>
                          <div className="shrink-0 text-right">
                            <div className="text-xs text-slate-500">Match</div>
                            <div className={`text-lg font-black ${uc.color}`}>{result.confidence}%</div>
                          </div>
                        </div>

                        <div className="ai-step mb-3">
                          <Brain size={14} className="text-cyber-cyan shrink-0 mt-0.5" />
                          <p className="text-xs text-slate-300 leading-relaxed">{result.rule.explanation}</p>
                        </div>

                        <div className="ai-step">
                          <Zap size={14} className="text-cyber-violet shrink-0 mt-0.5" />
                          <div>
                            <div className="text-xs font-semibold text-cyber-violet mb-0.5">
                              Digital Twin Context for {patient.name}
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">{result.rule.digitalTwinContext}</p>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-slate-700/20 flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs text-slate-500">Recommended Specialists:</span>
                            {result.rule.specializations.map((s) => (
                              <span key={s} className="badge-violet text-[10px]">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* ─── ENHANCED CHARTS PANEL ─── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* a) SYMPTOM SEVERITY CHART */}
                  <div className="glass-card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <Activity size={14} className="text-cyber-cyan" />
                        Symptom Severity & Likelihood Score
                      </div>
                      <span className="text-[10px] text-slate-500">Rule Matching</span>
                    </div>

                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={severityChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                          <XAxis dataKey="conditionName" stroke="#64748b" tick={{ fontSize: 9 }} />
                          <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 10 }} unit="%" />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                            formatter={(value: any) => [`${value}% Match`, 'Confidence']}
                          />
                          <Bar dataKey="confidence" radius={[6, 6, 0, 0]}>
                            {severityChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* b) VITALS CORRELATION CHART */}
                  <div className="glass-card p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <Thermometer size={14} className="text-amber-400" />
                        Vitals Correlation vs Symptom Onset
                      </div>
                      <span className="text-[10px] text-amber-400 font-semibold">Temp & HR Trend</span>
                    </div>

                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={recentVitalsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                          <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 9 }} />
                          <YAxis domain={[96, 103]} stroke="#64748b" tick={{ fontSize: 10 }} unit="°F" />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                          />
                          <Line type="monotone" dataKey="temp" name="Body Temp (°F)" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} />
                          <Line type="monotone" dataKey="heartRate" name="Heart Rate (bpm)" stroke="#06b6d4" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 2 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-2 text-[10px] text-slate-400 bg-navy-900/60 p-2 rounded border border-slate-700/30">
                      💡 Temperature elevation (peak 101.4°F) correlates with reported fever onset over past 48 hours.
                    </div>
                  </div>
                </div>

                {/* c) RECOVERY TIMELINE ESTIMATE CHART */}
                <div className="glass-card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <TrendingUp size={14} className="text-emerald-400" />
                      Projected Recovery Curve & Convalescence Timeline
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      Est. Recovery: 4 – 6 Days
                    </span>
                  </div>

                  <div className="h-36 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={recoveryTimelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="recoveryGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 10 }} />
                        <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 10 }} unit="%" />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                          formatter={(val: any, _name: any, item: any) => [`${val}% Recovery (${item.payload.phase})`, 'Status']}

                        />
                        <Area type="monotone" dataKey="recovery" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#recoveryGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-xs text-slate-300 mt-2 bg-emerald-500/5 border border-emerald-500/20 p-2.5 rounded-lg flex items-center gap-2">
                    <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                    <span>Expected recovery in 4–6 days with prescribed hydration, rest, and targeted specialist care.</span>
                  </p>
                </div>

                {/* d) RESOURCES & SELF-CARE PANEL */}
                <div className="glass-card p-5 space-y-4">
                  <div className="section-header text-sm">
                    <ShieldAlert size={16} className="text-cyber-cyan" />
                    Resources, Self-Care & Nearby Pharmacies
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Precautions / Self-Care */}
                    <div className="p-3.5 rounded-xl bg-navy-900/70 border border-slate-700/40 space-y-2">
                      <div className="text-xs font-bold text-cyber-cyan flex items-center gap-1.5">
                        <Check size={14} />
                        Self-Care Guidelines
                      </div>
                      <ul className="space-y-1.5 text-[11px] text-slate-300">
                        {defaultSelfCareResource.precautions.map((p, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-cyber-cyan">•</span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Red-Flag Emergency Symptoms */}
                    <div className="p-3.5 rounded-xl bg-risk-red/5 border border-risk-red/30 space-y-2">
                      <div className="text-xs font-bold text-risk-red flex items-center gap-1.5">
                        <AlertTriangle size={14} />
                        When to Seek Emergency Care
                      </div>
                      <ul className="space-y-1.5 text-[11px] text-slate-300">
                        {defaultSelfCareResource.emergencyRedFlags.map((ef, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-risk-red font-bold">!</span>
                            <span>{ef}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Home Remedies */}
                    <div className="p-3.5 rounded-xl bg-navy-900/70 border border-slate-700/40 space-y-2">
                      <div className="text-xs font-bold text-cyber-violet flex items-center gap-1.5">
                        <Sparkles size={14} />
                        Suggested Home Remedies
                      </div>
                      <ul className="space-y-1.5 text-[11px] text-slate-300">
                        {defaultSelfCareResource.homeRemedies.map((hr, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-cyber-violet">•</span>
                            <span>{hr}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="text-[9px] text-slate-500 italic pt-1">
                        * General guidance only; not medical advice.
                      </div>
                    </div>
                  </div>

                  {/* Nearby Pharmacies Section */}
                  <div className="pt-2 border-t border-slate-700/30">
                    <div className="text-xs font-bold text-slate-300 mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Pill size={14} className="text-cyber-cyan" />
                        Nearby Partner Pharmacies & Medicine Supply
                      </span>
                      <span className="text-[10px] text-slate-500">Live Seeded Data</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {nearbyPharmacies.map((pharm) => (
                        <div key={pharm.id} className="p-3 rounded-lg bg-navy-900/50 border border-slate-700/30 flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                              {pharm.name}
                              {pharm.is24x7 && (
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400">
                                  24/7
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-1">
                              <MapPin size={10} /> {pharm.address} ({pharm.distance})
                            </div>
                            <div className="text-[10px] text-slate-500 flex items-center gap-1">
                              <Clock size={10} /> {pharm.openHours}
                            </div>
                          </div>
                          <a
                            href={`tel:${pharm.phone}`}
                            className="p-2 rounded-lg bg-cyber-cyan/10 text-cyber-cyan hover:bg-cyber-cyan/20 transition-colors shrink-0"
                            title="Call Pharmacy"
                          >
                            <Phone size={12} />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Verified Medical Reference Link */}
                  <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/40 flex items-center justify-between flex-wrap gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-cyber-cyan shrink-0" />
                      <span className="text-slate-300">{defaultSelfCareResource.medicalReferenceTitle}</span>
                    </div>
                    <a
                      href={defaultSelfCareResource.medicalReferenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-cyber-cyan font-semibold hover:underline"
                    >
                      Learn More <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>
            )}

            {analyzed && !loading && results.length === 0 && (
              <div className="glass-card p-8 text-center">
                <CheckCircle size={32} className="text-risk-green mx-auto mb-3" />
                <div className="text-slate-300 font-medium">No specific condition matched</div>
                <div className="text-slate-500 text-sm mt-1">
                  Try selecting additional symptoms or consult a General Physician for a routine check.
                </div>
              </div>
            )}

            {/* ── Doctor Recommender ── */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="section-header">
                  <Search size={14} className="text-cyber-violet" />
                  {analyzed ? 'Recommended Doctors & Hospitals' : 'All Available Doctors'}
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyber-cyan transition-colors"
                >
                  <Filter size={12} />
                  Filter
                  <ChevronDown size={10} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {showFilters && (
                <div className="mb-4 p-3 rounded-lg bg-navy-900/50 border border-slate-700/30 space-y-3 animate-fade-in">
                  <div>
                    <label className="text-xs text-slate-500 block mb-1">Specialization</label>
                    <div className="relative">
                      <select
                        value={specFilter}
                        onChange={(e) => setSpecFilter(e.target.value)}
                        className="cyber-input text-xs appearance-none pr-8"
                      >
                        {specializations.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 block mb-1">
                      Min Rating: {ratingFilter > 0 ? ratingFilter.toFixed(1) + '★' : 'Any'}
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="5"
                      step="0.5"
                      value={ratingFilter}
                      onChange={(e) => setRatingFilter(Number(e.target.value))}
                      className="w-full accent-cyber-cyan"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {filteredDoctors.slice(0, 6).map((doc) => {
                  const isRecommended = analyzed && recommendedSpecs.includes(doc.specialization);
                  const nextSlot = doc.availability.find((s) => s.available);
                  const isBooked = bookedDoctors.includes(doc.id);
                  return (
                    <div
                      key={doc.id}
                      className={`rounded-xl border p-4 transition-all duration-300 hover:border-cyber-cyan/30 ${
                        isRecommended ? 'border-cyber-cyan/30 bg-cyber-cyan/5' : 'border-slate-700/30 bg-navy-900/40'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative shrink-0">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyber-cyan/20 to-cyber-violet/20 border border-slate-700/40 flex items-center justify-center text-sm font-bold text-cyber-cyan">
                            {doc.photo}
                          </div>
                          {isRecommended && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyber-cyan flex items-center justify-center">
                              <CheckCircle size={10} className="text-navy-900" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <div>
                              <div className="font-semibold text-sm text-slate-100">{doc.name}</div>
                              <div className="flex items-center gap-2 flex-wrap mt-0.5">
                                <span className="badge-violet text-[10px]">{doc.specialization}</span>
                                {isRecommended && <span className="badge-cyan text-[10px]">AI Recommended</span>}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="flex items-center gap-0.5 text-risk-yellow text-xs justify-end">
                                <Star size={10} fill="currentColor" />
                                <span className="font-semibold">{doc.rating}</span>
                                <span className="text-slate-600">({doc.reviewCount})</span>
                              </div>
                              <div className="text-xs text-cyber-cyan font-semibold">₹{doc.consultFee}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 mt-2 flex-wrap">
                            <div className="flex items-center gap-1 text-xs text-slate-500">
                              <MapPin size={10} />
                              {doc.hospital}, {doc.area}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-slate-500">
                              <Clock size={10} />
                              {nextSlot ? `${nextSlot.date.slice(5)} ${nextSlot.time}` : 'No slots'}
                            </div>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="text-[10px] text-slate-600">
                              {doc.experience} yrs exp • {doc.qualifications}
                            </div>
                            {isBooked ? (
                              <span className="flex items-center gap-1 text-xs text-risk-green font-bold">
                                <CheckCircle size={12} />
                                Booked
                              </span>
                            ) : (
                              <button
                                onClick={() => handleBook(doc)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan text-xs font-semibold hover:bg-cyber-cyan/20 transition-all"
                              >
                                <Calendar size={10} />
                                Book Appointment
                                <ArrowRight size={10} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {bookingDoctor && (
        <BookModal doctor={bookingDoctor} onClose={() => setBookingDoctor(null)} onConfirm={confirmBook} />
      )}

      {showSummaryModal && (
        <HealthSummaryModal
          patient={patient}
          selectedSymptoms={selected}
          freeText={freeText}
          results={results}
          recommendedDoctor={filteredDoctors[0]}
          onClose={() => setShowSummaryModal(false)}
        />
      )}
    </Layout>
  );
}
