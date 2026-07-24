// ─── Rule-Based Symptom → Condition → Specialist Engine ────────────────────
// Structured so a Medical RAG/LLM API can be swapped in at any node point.

export type UrgencyLevel = 'emergency' | 'urgent' | 'moderate' | 'routine';

export interface SymptomRule {
  id: string;
  symptoms: string[];          // All must be present (subset match)
  condition: string;
  urgency: UrgencyLevel;
  specializations: string[];   // Ordered by priority
  explanation: string;
  digitalTwinContext: string;  // Personalized based on patient vitals
  icdCode: string;
  emergencyAction?: string;
}

export interface SymptomOption {
  id: string;
  label: string;
  category: 'cardiac' | 'respiratory' | 'neurological' | 'metabolic' | 'musculoskeletal' | 'mental' | 'general' | 'gastrointestinal' | 'urological';
}

// ─── Common Symptom Chips ───────────────────────────────────────────────────

export const commonSymptoms: SymptomOption[] = [
  // Cardiac
  { id: 'chest-pain', label: 'Chest Pain', category: 'cardiac' },
  { id: 'palpitations', label: 'Palpitations', category: 'cardiac' },
  { id: 'irregular-heartbeat', label: 'Irregular Heartbeat', category: 'cardiac' },
  { id: 'ankle-swelling', label: 'Ankle Swelling', category: 'cardiac' },
  // Respiratory
  { id: 'shortness-of-breath', label: 'Shortness of Breath', category: 'respiratory' },
  { id: 'wheezing', label: 'Wheezing', category: 'respiratory' },
  { id: 'chronic-cough', label: 'Chronic Cough', category: 'respiratory' },
  { id: 'sore-throat', label: 'Sore Throat', category: 'respiratory' },
  // Neurological
  { id: 'severe-headache', label: 'Severe Headache', category: 'neurological' },
  { id: 'dizziness', label: 'Dizziness', category: 'neurological' },
  { id: 'tremor', label: 'Tremor / Shaking', category: 'neurological' },
  { id: 'numbness', label: 'Numbness / Tingling', category: 'neurological' },
  // Metabolic
  { id: 'excessive-thirst', label: 'Excessive Thirst', category: 'metabolic' },
  { id: 'frequent-urination', label: 'Frequent Urination', category: 'urological' },
  { id: 'weight-gain', label: 'Unexplained Weight Gain', category: 'metabolic' },
  { id: 'cold-intolerance', label: 'Cold Intolerance', category: 'metabolic' },
  // Musculoskeletal
  { id: 'joint-pain', label: 'Joint Pain', category: 'musculoskeletal' },
  { id: 'back-pain', label: 'Back Pain', category: 'musculoskeletal' },
  { id: 'muscle-weakness', label: 'Muscle Weakness', category: 'musculoskeletal' },
  // Mental
  { id: 'anxiety', label: 'Anxiety', category: 'mental' },
  { id: 'low-mood', label: 'Low Mood / Depression', category: 'mental' },
  { id: 'sleep-difficulty', label: 'Sleep Difficulty', category: 'mental' },
  { id: 'restlessness', label: 'Restlessness', category: 'mental' },
  // General
  { id: 'fever', label: 'Fever', category: 'general' },
  { id: 'fatigue', label: 'Fatigue', category: 'general' },
  { id: 'nausea', label: 'Nausea', category: 'general' },
  { id: 'loss-of-appetite', label: 'Loss of Appetite', category: 'general' },
  { id: 'blurred-vision', label: 'Blurred Vision', category: 'general' },
  // GI
  { id: 'abdominal-pain', label: 'Abdominal Pain', category: 'gastrointestinal' },
  { id: 'diarrhea', label: 'Diarrhea', category: 'gastrointestinal' },
  { id: 'vomiting', label: 'Vomiting', category: 'gastrointestinal' },
];

// ─── Symptom Rules ─────────────────────────────────────────────────────────
// Higher-specificity rules should come first.

export const symptomRules: SymptomRule[] = [
  {
    id: 'r001',
    symptoms: ['chest-pain', 'shortness-of-breath'],
    condition: 'Possible Acute Coronary Syndrome / Cardiac Emergency',
    urgency: 'emergency',
    specializations: ['Emergency Medicine', 'Cardiologist'],
    explanation: 'Chest pain combined with shortness of breath is a red-flag combination that could indicate a heart attack, angina, or pulmonary embolism. This requires IMMEDIATE evaluation.',
    digitalTwinContext: 'Your digital twin shows an elevated resting heart rate trend over the past 14 days and BP readings above normal. Combined with these symptoms, the cardiac risk is critically elevated.',
    icdCode: 'I21 (STEMI/NSTEMI)',
    emergencyAction: 'Call Emergency Services (112) immediately. Chew 325mg aspirin if not allergic. Do NOT drive yourself.',
  },
  {
    id: 'r002',
    symptoms: ['chest-pain', 'palpitations'],
    condition: 'Possible Cardiac Arrhythmia or Acute Angina',
    urgency: 'urgent',
    specializations: ['Cardiologist', 'Emergency Medicine'],
    explanation: 'Chest pain with palpitations suggests a possible arrhythmia (irregular electrical activity of the heart) or angina. ECG and troponin levels need urgent assessment.',
    digitalTwinContext: 'Your digital twin baseline shows an elevated resting heart rate. Any irregularity in heartbeat combined with chest discomfort warrants immediate cardiological evaluation.',
    icdCode: 'I47 (Paroxysmal tachycardia)',
  },
  {
    id: 'r003',
    symptoms: ['fever', 'chronic-cough', 'shortness-of-breath'],
    condition: 'Possible Lower Respiratory Tract Infection (Pneumonia)',
    urgency: 'urgent',
    specializations: ['Pulmonologist', 'General Physician'],
    explanation: 'The combination of fever, persistent cough, and breathlessness is highly suggestive of pneumonia or severe bronchitis. Chest X-ray and CBC are needed promptly.',
    digitalTwinContext: 'Your SpO2 readings have been trending slightly lower than baseline. This symptom combination demands immediate attention to prevent respiratory compromise.',
    icdCode: 'J18 (Pneumonia)',
  },
  {
    id: 'r004',
    symptoms: ['fever', 'chronic-cough'],
    condition: 'Possible Viral/Bacterial Respiratory Infection',
    urgency: 'moderate',
    specializations: ['General Physician', 'Pulmonologist'],
    explanation: 'Fever with cough most commonly indicates a viral upper/lower respiratory tract infection. Assessment will help rule out bacterial infection requiring antibiotics.',
    digitalTwinContext: 'Your recent vitals show a slight temperature elevation trend. Starting evaluation promptly can prevent escalation.',
    icdCode: 'J06 (Acute upper respiratory infection)',
  },
  {
    id: 'r005',
    symptoms: ['wheezing', 'shortness-of-breath'],
    condition: 'Asthma Exacerbation / Bronchospasm',
    urgency: 'urgent',
    specializations: ['Pulmonologist'],
    explanation: 'Wheezing with breathlessness is a classic presentation of asthma or COPD exacerbation. SpO2 monitoring and bronchodilator therapy should be initiated promptly.',
    digitalTwinContext: 'Your SpO2 has been in the 93-95% range — borderline. An exacerbation could rapidly worsen oxygen levels. Early intervention is key.',
    icdCode: 'J45 (Asthma)',
  },
  {
    id: 'r006',
    symptoms: ['severe-headache', 'nausea', 'dizziness'],
    condition: 'Migraine or Hypertensive Headache',
    urgency: 'moderate',
    specializations: ['Neurologist', 'General Physician'],
    explanation: 'The classic migraine triad of severe headache, nausea, and dizziness requires neurological evaluation. If BP is elevated, hypertensive headache must be ruled out first.',
    digitalTwinContext: 'Your digital twin shows elevated stress scores (avg 72/100) this week — a known migraine trigger. Your resting BP has also been trending up.',
    icdCode: 'G43 (Migraine)',
  },
  {
    id: 'r007',
    symptoms: ['severe-headache', 'numbness'],
    condition: 'Possible TIA (Transient Ischaemic Attack) — Stroke Risk',
    urgency: 'emergency',
    specializations: ['Emergency Medicine', 'Neurologist'],
    explanation: 'Sudden severe headache with numbness/tingling can indicate a TIA or early stroke. Time is critical — "Time is Brain." Every minute of delay increases damage.',
    digitalTwinContext: 'Your BP trend and cardiovascular risk factors place you in a higher stroke-risk category. This combination demands emergency evaluation.',
    icdCode: 'G45 (TIA)',
    emergencyAction: 'Use FAST test (Face drooping, Arm weakness, Speech difficulty, Time to call 112). CALL EMERGENCY NOW.',
  },
  {
    id: 'r008',
    symptoms: ['excessive-thirst', 'frequent-urination', 'blurred-vision'],
    condition: 'Possible Hyperglycemia / Diabetic Episode',
    urgency: 'urgent',
    specializations: ['Endocrinologist', 'General Physician'],
    explanation: 'The triad of excessive thirst, frequent urination, and blurred vision strongly suggests significantly elevated blood glucose (hyperglycemia). Immediate blood sugar check needed.',
    digitalTwinContext: 'Your lab records show blood sugar trending above 160mg/dL. These symptoms indicate your glucose may be acutely spiking — check your glucometer immediately.',
    icdCode: 'E11 (Type 2 Diabetes)',
  },
  {
    id: 'r009',
    symptoms: ['fatigue', 'cold-intolerance', 'weight-gain'],
    condition: 'Possible Hypothyroidism',
    urgency: 'routine',
    specializations: ['Endocrinologist', 'General Physician'],
    explanation: 'The classic triad of fatigue, cold intolerance, and weight gain is strongly associated with an underactive thyroid (hypothyroidism). TSH blood test will confirm.',
    digitalTwinContext: 'Your step count has been declining over 30 days alongside fatigue patterns — consistent with low metabolic rate from hypothyroidism.',
    icdCode: 'E03 (Hypothyroidism)',
  },
  {
    id: 'r010',
    symptoms: ['joint-pain', 'muscle-weakness', 'fatigue'],
    condition: 'Possible Rheumatoid Arthritis / Autoimmune Condition',
    urgency: 'moderate',
    specializations: ['Rheumatologist', 'General Physician'],
    explanation: 'Joint pain with muscle weakness and fatigue can indicate an inflammatory autoimmune condition such as Rheumatoid Arthritis. RF, ANA, and CRP blood tests are needed.',
    digitalTwinContext: 'Your WBC count is slightly elevated (inflammatory marker). Morning stiffness patterns correlate strongly with RA flare risk.',
    icdCode: 'M05 (Rheumatoid Arthritis)',
  },
  {
    id: 'r011',
    symptoms: ['anxiety', 'sleep-difficulty', 'restlessness'],
    condition: 'Generalized Anxiety Disorder (GAD) / Burnout',
    urgency: 'moderate',
    specializations: ['Psychiatrist', 'General Physician'],
    explanation: 'Persistent anxiety with sleep difficulty and restlessness meeting GAD diagnostic criteria. Mental health intervention — therapy and/or medication — is recommended.',
    digitalTwinContext: 'Your stress score has averaged 75+/100 over 14 days. Sleep data shows <6.5hrs average with delayed sleep onset. Your mental health digital twin flags a burnout risk.',
    icdCode: 'F41.1 (GAD)',
  },
  {
    id: 'r012',
    symptoms: ['low-mood', 'fatigue', 'sleep-difficulty'],
    condition: 'Possible Depression / Depressive Episode',
    urgency: 'moderate',
    specializations: ['Psychiatrist', 'General Physician'],
    explanation: 'Persistent low mood, fatigue, and sleep disturbance (either insomnia or hypersomnia) meeting depressive episode criteria. PHQ-9 screening and professional evaluation needed.',
    digitalTwinContext: 'Your activity data (low steps, reduced sleep quality) and mood tracker data over 2 weeks suggest a pattern consistent with a depressive episode.',
    icdCode: 'F32 (Depressive Episode)',
  },
  {
    id: 'r013',
    symptoms: ['ankle-swelling', 'shortness-of-breath', 'fatigue'],
    condition: 'Possible Heart Failure Decompensation',
    urgency: 'urgent',
    specializations: ['Cardiologist', 'Emergency Medicine'],
    explanation: 'Ankle swelling with breathlessness and fatigue is a classic presentation of decompensated heart failure (fluid overload). Urgent assessment of BNP, echo, and chest X-ray needed.',
    digitalTwinContext: 'Your resting heart rate has been rising and SpO2 declining over the past week — consistent with progressive fluid overload from cardiac decompensation.',
    icdCode: 'I50 (Heart Failure)',
    emergencyAction: 'If you cannot lie flat or breathlessness is severe at rest, call 112 immediately.',
  },
  {
    id: 'r014',
    symptoms: ['frequent-urination', 'ankle-swelling', 'fatigue'],
    condition: 'Possible Chronic Kidney Disease (CKD) / Renal Dysfunction',
    urgency: 'moderate',
    specializations: ['Nephrologist', 'General Physician'],
    explanation: 'This combination can indicate kidney dysfunction. Creatinine, eGFR, and urine protein tests will assess renal function.',
    digitalTwinContext: 'Your creatinine has been rising in recent labs. Monitoring kidney function urgently is important to prevent progression.',
    icdCode: 'N18 (CKD)',
  },
  {
    id: 'r015',
    symptoms: ['abdominal-pain', 'nausea', 'vomiting'],
    condition: 'Possible Gastroenteritis / Gastrointestinal Infection',
    urgency: 'moderate',
    specializations: ['Gastroenterologist', 'General Physician'],
    explanation: 'Abdominal pain with nausea and vomiting most commonly indicates gastroenteritis. Stool culture and LFT/KFT may be needed to rule out more serious causes.',
    digitalTwinContext: 'No specific GI risk flagged in your digital twin, but any acute abdominal illness should be evaluated to prevent dehydration.',
    icdCode: 'K52 (Gastroenteritis)',
  },
  {
    id: 'r016',
    symptoms: ['fever', 'nausea'],
    condition: 'Possible Viral Fever / Infection',
    urgency: 'routine',
    specializations: ['General Physician'],
    explanation: 'Fever with nausea suggests a viral illness. Adequate hydration, rest, and antipyretic medications are standard management. If fever persists >3 days, further investigation needed.',
    digitalTwinContext: 'Your vitals baseline is within normal range. Early-stage viral illness is manageable at home with monitoring.',
    icdCode: 'B34 (Viral infection)',
  },
  {
    id: 'r017',
    symptoms: ['tremor', 'muscle-weakness', 'dizziness'],
    condition: "Possible Parkinson's Disease / Movement Disorder",
    urgency: 'moderate',
    specializations: ['Neurologist'],
    explanation: 'Tremor, muscle weakness, and dizziness together suggest a movement disorder requiring neurological evaluation. MRI brain and specialist assessment needed.',
    digitalTwinContext: 'Declining step count and activity pattern changes are consistent with progressive movement difficulty noted in your twin data.',
    icdCode: 'G20 (Parkinson\'s Disease)',
  },
  // Default catch-all
  {
    id: 'r018',
    symptoms: ['fatigue'],
    condition: 'Non-specific Fatigue — General Health Review Recommended',
    urgency: 'routine',
    specializations: ['General Physician'],
    explanation: 'Isolated fatigue can have many causes — anemia, thyroid issues, sleep disorders, viral illness, or stress. A general blood panel (CBC, TFT, fasting glucose) is recommended.',
    digitalTwinContext: 'Your sleep data and activity levels will help the physician narrow down the cause. Bring your MEDVERSE-X vital trends report to your appointment.',
    icdCode: 'R53 (Malaise and fatigue)',
  },
];

// ─── Engine Function ────────────────────────────────────────────────────────

export interface DiagnosisResult {
  rule: SymptomRule;
  matchScore: number;  // 0-1, proportion of rule symptoms matched
  confidence: number;  // 0-100
}

export function runSymptomEngine(selectedSymptomIds: string[]): DiagnosisResult[] {
  if (selectedSymptomIds.length === 0) return [];

  const results: DiagnosisResult[] = [];

  for (const rule of symptomRules) {
    const matched = rule.symptoms.filter((s) => selectedSymptomIds.includes(s));
    if (matched.length === 0) continue;

    const matchScore = matched.length / rule.symptoms.length;
    const coverageScore = matched.length / Math.max(selectedSymptomIds.length, 1);
    const confidence = Math.round(
      (matchScore * 0.6 + coverageScore * 0.4) *
        (rule.urgency === 'emergency'
          ? 95
          : rule.urgency === 'urgent'
          ? 88
          : rule.urgency === 'moderate'
          ? 78
          : 65)
    );

    results.push({ rule, matchScore, confidence });
  }

  // Sort: emergency first, then by confidence descending
  results.sort((a, b) => {
    const urgencyOrder: Record<UrgencyLevel, number> = {
      emergency: 4,
      urgent: 3,
      moderate: 2,
      routine: 1,
    };
    const aU = urgencyOrder[a.rule.urgency];
    const bU = urgencyOrder[b.rule.urgency];
    if (aU !== bU) return bU - aU;
    return b.confidence - a.confidence;
  });

  return results.slice(0, 3); // Return top 3 matches
}

export const urgencyConfig: Record<UrgencyLevel, { color: string; bg: string; border: string; label: string; icon: string }> = {
  emergency: {
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/40',
    label: '🚨 EMERGENCY',
    icon: '🚨',
  },
  urgent: {
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/40',
    label: '⚠️ URGENT',
    icon: '⚠️',
  },
  moderate: {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/40',
    label: '🔶 MODERATE',
    icon: '🔶',
  },
  routine: {
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/40',
    label: '✅ ROUTINE',
    icon: '✅',
  },
};
