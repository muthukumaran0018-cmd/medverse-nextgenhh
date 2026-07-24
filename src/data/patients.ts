// ─── TypeScript Types ───────────────────────────────────────────────────────

export interface VitalReading {
  [key: string]: any;
  date: string;
  heartRate: number;
  spo2: number;
  sleepHours: number;
  steps: number;
  temperature: number;
  systolic: number;
  diastolic: number;
  stressScore: number;
}

export interface LabRecord {
  date: string;
  bloodSugar: number;       // mg/dL
  cholesterol: number;      // mg/dL
  hemoglobin: number;       // g/dL
  creatinine?: number;
  wbc?: number;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  nextDose: string;
  adherence: number; // 0-100
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  bloodGroup: string;
  photo: string;
  conditions: string[];
  allergies: string[];
  vitals: VitalReading[];
  labs: LabRecord[];
  medications: Medication[];
  healthScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
  prediction: {
    condition: string;
    probability: number;
    timeframe: string;
    reasoning: string;
  }[];
  symptoms: string[];
  lastCheckupDate: string;
  assignedDoctor: string;
}

// ─── Helper: generate 30-day vitals ────────────────────────────────────────

function generateVitals(
  baseHR: number,
  baseSpo2: number,
  baseSleep: number,
  baseSteps: number,
  baseTemp: number,
  baseSystolic: number,
  baseDiastolic: number,
  baseStress: number,
  trend: 'stable' | 'worsening' | 'improving' = 'stable',
  seed = 42
): VitalReading[] {
  const vitals: VitalReading[] = [];
  let s = seed;
  const pseudoRandom = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const trendFactor = trend === 'worsening' ? i * 0.3 : trend === 'improving' ? (29 - i) * 0.2 : 0;
    const jitter = (range: number) => (pseudoRandom() - 0.5) * range;
    vitals.push({
      date: date.toISOString().split('T')[0],
      heartRate: Math.round(baseHR + trendFactor * 0.5 + jitter(8)),
      spo2: Math.min(100, Math.round(baseSpo2 - trendFactor * 0.05 + jitter(2))),
      sleepHours: parseFloat((baseSleep - trendFactor * 0.02 + jitter(1.5)).toFixed(1)),
      steps: Math.round(baseSteps - trendFactor * 30 + jitter(2000)),
      temperature: parseFloat((baseTemp + trendFactor * 0.01 + jitter(0.4)).toFixed(1)),
      systolic: Math.round(baseSystolic + trendFactor * 0.8 + jitter(8)),
      diastolic: Math.round(baseDiastolic + trendFactor * 0.4 + jitter(5)),
      stressScore: Math.min(100, Math.round(baseStress + trendFactor * 0.5 + jitter(10))),
    });
  }
  return vitals;
}

// ─── SEED PATIENTS ──────────────────────────────────────────────────────────

export const patients: Patient[] = [
  {
    id: 'p001',
    name: 'Arjun Sharma',
    age: 52,
    gender: 'Male',
    bloodGroup: 'B+',
    photo: 'AS',
    conditions: ['Hypertension', 'Type 2 Diabetes'],
    allergies: ['Penicillin', 'Sulfa drugs'],
    vitals: generateVitals(84, 95, 5.5, 4200, 37.1, 138, 88, 72, 'worsening', 101),
    labs: [
      { date: '2025-07-01', bloodSugar: 178, cholesterol: 234, hemoglobin: 13.2, creatinine: 1.1, wbc: 7.2 },
      { date: '2025-06-01', bloodSugar: 165, cholesterol: 228, hemoglobin: 13.5, creatinine: 1.0, wbc: 6.8 },
      { date: '2025-05-01', bloodSugar: 152, cholesterol: 220, hemoglobin: 13.8, creatinine: 0.9, wbc: 6.5 },
    ],
    medications: [
      { name: 'Metformin 500mg', dosage: '500mg', frequency: 'Twice daily', startDate: '2024-01-10', nextDose: '8:00 PM', adherence: 88 },
      { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', startDate: '2024-03-15', nextDose: '9:00 AM', adherence: 92 },
      { name: 'Atorvastatin', dosage: '20mg', frequency: 'Once at night', startDate: '2024-03-15', nextDose: '10:00 PM', adherence: 75 },
    ],
    healthScore: 52,
    riskLevel: 'high',
    riskFactors: ['Elevated resting HR', 'Uncontrolled blood sugar', 'Low sleep (<6hrs)', 'Rising BP trend'],
    prediction: [
      { condition: 'Hypertensive Crisis', probability: 78, timeframe: '3 months', reasoning: 'Rising systolic BP trend (+12mmHg over 30 days) combined with poor medication adherence to Atorvastatin (75%) and chronic sleep deprivation (<5.5hrs avg).' },
      { condition: 'Diabetic Nephropathy', probability: 45, timeframe: '12 months', reasoning: 'HbA1c proxy (fasting BG 178mg/dL) with mildly rising creatinine (0.9→1.1) indicates early renal stress.' },
    ],
    symptoms: ['headache', 'fatigue', 'frequent urination', 'blurred vision'],
    lastCheckupDate: '2025-07-20',
    assignedDoctor: 'Dr. Ramesh Chandrasekaran',
  },
  {
    id: 'p002',
    name: 'Priya Nair',
    age: 34,
    gender: 'Female',
    bloodGroup: 'O+',
    photo: 'PN',
    conditions: ['Asthma', 'Anxiety Disorder'],
    allergies: ['Aspirin', 'Dust mites'],
    vitals: generateVitals(76, 93, 6.2, 6800, 36.8, 118, 76, 58, 'stable', 102),
    labs: [
      { date: '2025-07-01', bloodSugar: 98, cholesterol: 188, hemoglobin: 11.8, wbc: 8.1 },
      { date: '2025-06-01', bloodSugar: 95, cholesterol: 182, hemoglobin: 12.0, wbc: 7.8 },
    ],
    medications: [
      { name: 'Salbutamol Inhaler', dosage: '100mcg', frequency: 'As needed', startDate: '2022-06-01', nextDose: 'As needed', adherence: 95 },
      { name: 'Montelukast', dosage: '10mg', frequency: 'Once daily', startDate: '2024-01-20', nextDose: '9:00 PM', adherence: 90 },
      { name: 'Sertraline', dosage: '50mg', frequency: 'Once daily', startDate: '2024-05-10', nextDose: '8:00 AM', adherence: 82 },
    ],
    healthScore: 67,
    riskLevel: 'medium',
    riskFactors: ['Low SpO2 during exercise', 'Anxiety-triggered breathlessness', 'Mild anemia'],
    prediction: [
      { condition: 'Asthma Exacerbation', probability: 55, timeframe: '1 month', reasoning: 'SpO2 dipping to 93% correlates with elevated stress score (avg 58) and seasonal pollen data. Inhaler use frequency increased.' },
      { condition: 'Iron-deficiency Anemia', probability: 62, timeframe: '2 months', reasoning: 'Hemoglobin trending down (12.0 → 11.8 g/dL) with low step count suggesting fatigue progression.' },
    ],
    symptoms: ['shortness of breath', 'wheezing', 'fatigue', 'anxiety'],
    lastCheckupDate: '2025-07-18',
    assignedDoctor: 'Dr. Kavitha Subramaniam',
  },
  {
    id: 'p003',
    name: 'Rahul Mehta',
    age: 28,
    gender: 'Male',
    bloodGroup: 'A+',
    photo: 'RM',
    conditions: ['None'],
    allergies: ['None'],
    vitals: generateVitals(68, 98, 7.5, 9500, 36.6, 112, 72, 28, 'improving', 103),
    labs: [
      { date: '2025-07-01', bloodSugar: 88, cholesterol: 162, hemoglobin: 15.2, creatinine: 0.8, wbc: 6.2 },
    ],
    medications: [
      { name: 'Vitamin D3', dosage: '1000 IU', frequency: 'Once daily', startDate: '2025-01-01', nextDose: '8:00 AM', adherence: 78 },
    ],
    healthScore: 91,
    riskLevel: 'low',
    riskFactors: ['Slightly irregular sleep schedule on weekends'],
    prediction: [
      { condition: 'Vitamin D deficiency', probability: 30, timeframe: '6 months', reasoning: 'Indoor work lifestyle with low outdoor exposure. Supplementation adherence at 78%.' },
    ],
    symptoms: ['mild headache'],
    lastCheckupDate: '2025-07-22',
    assignedDoctor: 'Dr. Arunkumar Balaji',
  },
  {
    id: 'p004',
    name: 'Lakshmi Venkat',
    age: 61,
    gender: 'Female',
    bloodGroup: 'AB+',
    photo: 'LV',
    conditions: ['Coronary Artery Disease', 'Hypothyroidism', 'Osteoporosis'],
    allergies: ['Ibuprofen', 'Latex'],
    vitals: generateVitals(90, 92, 5.0, 3100, 37.3, 148, 94, 80, 'worsening', 104),
    labs: [
      { date: '2025-07-01', bloodSugar: 142, cholesterol: 268, hemoglobin: 11.2, creatinine: 1.3, wbc: 9.1 },
      { date: '2025-06-01', bloodSugar: 135, cholesterol: 255, hemoglobin: 11.5, creatinine: 1.2, wbc: 8.8 },
    ],
    medications: [
      { name: 'Aspirin', dosage: '75mg', frequency: 'Once daily', startDate: '2023-02-01', nextDose: '8:00 AM', adherence: 95 },
      { name: 'Levothyroxine', dosage: '50mcg', frequency: 'Once daily (empty stomach)', startDate: '2022-11-15', nextDose: '6:00 AM', adherence: 88 },
      { name: 'Atorvastatin', dosage: '40mg', frequency: 'Once at night', startDate: '2023-02-01', nextDose: '10:00 PM', adherence: 80 },
      { name: 'Alendronate', dosage: '70mg', frequency: 'Once weekly', startDate: '2024-03-01', nextDose: 'Monday 9:00 AM', adherence: 72 },
    ],
    healthScore: 38,
    riskLevel: 'high',
    riskFactors: ['Very high cholesterol (268mg/dL)', 'Elevated BP (148/94)', 'Low SpO2', 'Poor sleep (<5hrs)'],
    prediction: [
      { condition: 'Acute Cardiac Event', probability: 82, timeframe: '6 months', reasoning: 'Cholesterol 268mg/dL + BP 148/94 + existing CAD + rising heart rate trend = high HEART score. Immediate cardiologist review recommended.' },
      { condition: 'Hypothyroid Crisis', probability: 38, timeframe: '3 months', reasoning: 'TSH likely elevated based on fatigue patterns and weight gain signal in step count decline.' },
    ],
    symptoms: ['chest discomfort', 'fatigue', 'swollen ankles', 'shortness of breath', 'cold intolerance'],
    lastCheckupDate: '2025-07-15',
    assignedDoctor: 'Dr. Ramesh Chandrasekaran',
  },
  {
    id: 'p005',
    name: 'Karthik Subramaniam',
    age: 45,
    gender: 'Male',
    bloodGroup: 'O-',
    photo: 'KS',
    conditions: ['Migraine', 'Sleep Apnea'],
    allergies: ['Codeine'],
    vitals: generateVitals(78, 94, 5.8, 5500, 36.9, 122, 80, 65, 'stable', 105),
    labs: [
      { date: '2025-07-01', bloodSugar: 105, cholesterol: 198, hemoglobin: 14.1, wbc: 7.5 },
    ],
    medications: [
      { name: 'Sumatriptan', dosage: '50mg', frequency: 'As needed (migraine)', startDate: '2023-07-01', nextDose: 'As needed', adherence: 90 },
      { name: 'Melatonin', dosage: '5mg', frequency: 'Once at night', startDate: '2024-09-01', nextDose: '10:00 PM', adherence: 70 },
    ],
    healthScore: 63,
    riskLevel: 'medium',
    riskFactors: ['Chronic sleep deprivation', 'High stress score (avg 65)', 'Nighttime SpO2 drops'],
    prediction: [
      { condition: 'Chronic Migraine progression', probability: 58, timeframe: '2 months', reasoning: 'Average sleep of 5.8hrs with stress score 65 are the two strongest migraine triggers. Frequency increasing month-over-month.' },
    ],
    symptoms: ['severe headache', 'nausea', 'light sensitivity', 'fatigue'],
    lastCheckupDate: '2025-07-19',
    assignedDoctor: 'Dr. Kavitha Subramaniam',
  },
  {
    id: 'p006',
    name: 'Deepa Krishnan',
    age: 38,
    gender: 'Female',
    bloodGroup: 'B-',
    photo: 'DK',
    conditions: ['PCOS', 'Insulin Resistance'],
    allergies: ['Metformin (GI intolerance)'],
    vitals: generateVitals(80, 97, 6.8, 5200, 36.7, 116, 74, 50, 'stable', 106),
    labs: [
      { date: '2025-07-01', bloodSugar: 118, cholesterol: 205, hemoglobin: 12.4, wbc: 7.0 },
      { date: '2025-06-01', bloodSugar: 112, cholesterol: 198, hemoglobin: 12.6, wbc: 6.8 },
    ],
    medications: [
      { name: 'Inositol', dosage: '2g', frequency: 'Twice daily', startDate: '2024-11-01', nextDose: '8:00 AM', adherence: 85 },
      { name: 'Levonorgestrel IUD', dosage: 'N/A', frequency: 'N/A (5-year)', startDate: '2023-01-15', nextDose: 'Annual check', adherence: 100 },
    ],
    healthScore: 71,
    riskLevel: 'medium',
    riskFactors: ['Insulin resistance trending', 'PCOS-related metabolic risk', 'Borderline pre-diabetes'],
    prediction: [
      { condition: 'Type 2 Diabetes onset', probability: 48, timeframe: '18 months', reasoning: 'Fasting glucose rising (112→118) with PCOS-related insulin resistance. BMI not tracked but metabolic markers worsening.' },
    ],
    symptoms: ['irregular periods', 'fatigue', 'weight gain', 'acne'],
    lastCheckupDate: '2025-07-21',
    assignedDoctor: 'Dr. Kavitha Subramaniam',
  },
  {
    id: 'p007',
    name: 'Suresh Patel',
    age: 70,
    gender: 'Male',
    bloodGroup: 'A-',
    photo: 'SP',
    conditions: ['COPD', 'Hypertension', 'Type 2 Diabetes', 'CKD Stage 2'],
    allergies: ['NSAIDs', 'Contrast dye'],
    vitals: generateVitals(95, 88, 4.5, 2100, 37.5, 155, 98, 85, 'worsening', 107),
    labs: [
      { date: '2025-07-01', bloodSugar: 198, cholesterol: 242, hemoglobin: 10.8, creatinine: 1.8, wbc: 10.2 },
      { date: '2025-06-01', bloodSugar: 188, cholesterol: 238, hemoglobin: 11.0, creatinine: 1.6, wbc: 9.8 },
    ],
    medications: [
      { name: 'Tiotropium Inhaler', dosage: '18mcg', frequency: 'Once daily', startDate: '2022-01-01', nextDose: '8:00 AM', adherence: 90 },
      { name: 'Furosemide', dosage: '40mg', frequency: 'Once daily', startDate: '2023-06-01', nextDose: '8:00 AM', adherence: 80 },
      { name: 'Insulin Glargine', dosage: '20 units', frequency: 'Once daily (night)', startDate: '2024-01-01', nextDose: '10:00 PM', adherence: 88 },
      { name: 'Losartan', dosage: '50mg', frequency: 'Once daily', startDate: '2023-06-01', nextDose: '9:00 AM', adherence: 82 },
    ],
    healthScore: 24,
    riskLevel: 'high',
    riskFactors: ['SpO2 critically low (avg 88%)', 'Multi-organ involvement', 'Uncontrolled BP (155/98)', 'Renal function declining'],
    prediction: [
      { condition: 'COPD Exacerbation / Respiratory Failure', probability: 88, timeframe: '1 month', reasoning: 'SpO2 at 88% average with worsening trend. COPD + CKD + high creatinine = very high risk. Immediate pulmonologist & nephrologist review.' },
      { condition: 'CKD Progression to Stage 3', probability: 70, timeframe: '6 months', reasoning: 'Creatinine rising 1.6→1.8 in 1 month with uncontrolled BP 155/98 as the key driver.' },
    ],
    symptoms: ['chronic cough', 'breathlessness at rest', 'ankle swelling', 'fatigue', 'decreased urine output'],
    lastCheckupDate: '2025-07-14',
    assignedDoctor: 'Dr. Arunkumar Balaji',
  },
  {
    id: 'p008',
    name: 'Anita Desai',
    age: 29,
    gender: 'Female',
    bloodGroup: 'O+',
    photo: 'AD',
    conditions: ['Depression', 'Iron Deficiency Anemia'],
    allergies: ['None'],
    vitals: generateVitals(72, 97, 8.5, 3800, 36.5, 108, 68, 72, 'stable', 108),
    labs: [
      { date: '2025-07-01', bloodSugar: 90, cholesterol: 175, hemoglobin: 10.2, wbc: 6.5 },
      { date: '2025-06-01', bloodSugar: 88, cholesterol: 172, hemoglobin: 10.5, wbc: 6.3 },
    ],
    medications: [
      { name: 'Escitalopram', dosage: '10mg', frequency: 'Once daily', startDate: '2025-02-01', nextDose: '9:00 AM', adherence: 78 },
      { name: 'Ferrous Sulfate', dosage: '200mg', frequency: 'Twice daily', startDate: '2025-03-01', nextDose: '8:00 PM', adherence: 65 },
    ],
    healthScore: 58,
    riskLevel: 'medium',
    riskFactors: ['Persistent anemia despite supplementation', 'Low physical activity', 'Depression + poor medication adherence (65%)'],
    prediction: [
      { condition: 'Severe Anemia', probability: 60, timeframe: '6 weeks', reasoning: 'Hemoglobin declining (10.5→10.2) despite iron supplementation — likely poor absorption or dietary iron deficiency. Gastroenterology referral may be needed.' },
    ],
    symptoms: ['persistent fatigue', 'palpitations', 'low mood', 'pale skin', 'poor concentration'],
    lastCheckupDate: '2025-07-23',
    assignedDoctor: 'Dr. Kavitha Subramaniam',
  },
  {
    id: 'p009',
    name: 'Vijay Kumar',
    age: 55,
    gender: 'Male',
    bloodGroup: 'B+',
    photo: 'VK',
    conditions: ['Atrial Fibrillation', 'Heart Failure (EF 40%)'],
    allergies: ['Warfarin (bleeding risk elevated)', 'Amiodarone'],
    vitals: generateVitals(92, 91, 5.2, 2800, 37.2, 140, 90, 75, 'worsening', 109),
    labs: [
      { date: '2025-07-01', bloodSugar: 108, cholesterol: 218, hemoglobin: 12.8, creatinine: 1.4, wbc: 8.5 },
    ],
    medications: [
      { name: 'Apixaban', dosage: '5mg', frequency: 'Twice daily', startDate: '2024-04-01', nextDose: '8:00 PM', adherence: 92 },
      { name: 'Carvedilol', dosage: '6.25mg', frequency: 'Twice daily', startDate: '2024-04-01', nextDose: '8:00 AM', adherence: 88 },
      { name: 'Sacubitril/Valsartan', dosage: '24/26mg', frequency: 'Twice daily', startDate: '2024-06-01', nextDose: '8:00 PM', adherence: 85 },
    ],
    healthScore: 41,
    riskLevel: 'high',
    riskFactors: ['Irregular heart rhythm (AFib)', 'Reduced ejection fraction 40%', 'Fluid retention trend'],
    prediction: [
      { condition: 'Heart Failure Decompensation', probability: 72, timeframe: '2 months', reasoning: 'Rising resting HR + declining SpO2 + increasing step count decline suggest progressive fluid overload. Weekly weight monitoring critical.' },
    ],
    symptoms: ['irregular heartbeat', 'shortness of breath', 'ankle swelling', 'fatigue', 'dizziness'],
    lastCheckupDate: '2025-07-12',
    assignedDoctor: 'Dr. Ramesh Chandrasekaran',
  },
  {
    id: 'p010',
    name: 'Meena Gopalan',
    age: 42,
    gender: 'Female',
    bloodGroup: 'A+',
    photo: 'MG',
    conditions: ['Rheumatoid Arthritis', 'Hypothyroidism'],
    allergies: ['Sulfa drugs', 'Gold compounds'],
    vitals: generateVitals(74, 96, 6.5, 4800, 36.8, 120, 78, 55, 'stable', 110),
    labs: [
      { date: '2025-07-01', bloodSugar: 96, cholesterol: 210, hemoglobin: 11.9, wbc: 11.2 },
    ],
    medications: [
      { name: 'Methotrexate', dosage: '15mg', frequency: 'Once weekly', startDate: '2023-09-01', nextDose: 'Friday 9:00 AM', adherence: 90 },
      { name: 'Levothyroxine', dosage: '75mcg', frequency: 'Once daily (empty stomach)', startDate: '2022-05-01', nextDose: '6:00 AM', adherence: 92 },
      { name: 'Folic Acid', dosage: '5mg', frequency: 'Six days a week', startDate: '2023-09-01', nextDose: '9:00 AM', adherence: 88 },
    ],
    healthScore: 65,
    riskLevel: 'medium',
    riskFactors: ['Elevated WBC (inflammatory marker)', 'Joint inflammation flares', 'Borderline high cholesterol'],
    prediction: [
      { condition: 'RA Flare (Systemic)', probability: 52, timeframe: '6 weeks', reasoning: 'WBC 11.2 (elevated) with seasonal cold weather pattern. Stress score trending up correlates with previous flare triggers.' },
    ],
    symptoms: ['joint pain', 'morning stiffness', 'fatigue', 'swollen joints'],
    lastCheckupDate: '2025-07-17',
    assignedDoctor: 'Dr. Arunkumar Balaji',
  },
  {
    id: 'p011',
    name: 'Ravi Shankar',
    age: 19,
    gender: 'Male',
    bloodGroup: 'O+',
    photo: 'RS',
    conditions: ['None'],
    allergies: ['None'],
    vitals: generateVitals(65, 99, 7.0, 11200, 36.5, 110, 70, 25, 'improving', 111),
    labs: [
      { date: '2025-07-01', bloodSugar: 85, cholesterol: 155, hemoglobin: 15.8, wbc: 5.8 },
    ],
    medications: [],
    healthScore: 96,
    riskLevel: 'low',
    riskFactors: ['None significant'],
    prediction: [
      { condition: 'Lifestyle-related risk (future)', probability: 12, timeframe: '10 years', reasoning: 'Current health is excellent. Maintain active lifestyle to minimize future metabolic risks.' },
    ],
    symptoms: ['seasonal cold'],
    lastCheckupDate: '2025-07-24',
    assignedDoctor: 'Dr. Kavitha Subramaniam',
  },
  {
    id: 'p012',
    name: 'Saranya Murugan',
    age: 47,
    gender: 'Female',
    bloodGroup: 'B+',
    photo: 'SM',
    conditions: ['Type 2 Diabetes', 'Obesity (BMI 34)'],
    allergies: ['None'],
    vitals: generateVitals(85, 95, 6.0, 4100, 37.0, 132, 85, 62, 'worsening', 112),
    labs: [
      { date: '2025-07-01', bloodSugar: 168, cholesterol: 228, hemoglobin: 12.8, creatinine: 1.0, wbc: 7.8 },
      { date: '2025-06-01', bloodSugar: 158, cholesterol: 220, hemoglobin: 13.0, creatinine: 0.9, wbc: 7.5 },
    ],
    medications: [
      { name: 'Metformin 1g', dosage: '1000mg', frequency: 'Twice daily', startDate: '2023-04-01', nextDose: '8:00 PM', adherence: 80 },
      { name: 'Sitagliptin', dosage: '100mg', frequency: 'Once daily', startDate: '2024-08-01', nextDose: '9:00 AM', adherence: 72 },
    ],
    healthScore: 49,
    riskLevel: 'high',
    riskFactors: ['Poorly controlled diabetes', 'Obesity compounding metabolic risk', 'Rising BP trend'],
    prediction: [
      { condition: 'Metabolic Syndrome complications', probability: 68, timeframe: '6 months', reasoning: 'Obesity (BMI 34) + rising glucose + cholesterol + BP = classic Metabolic Syndrome. CVD risk elevated.' },
    ],
    symptoms: ['fatigue', 'excessive thirst', 'frequent urination', 'weight gain'],
    lastCheckupDate: '2025-07-16',
    assignedDoctor: 'Dr. Kavitha Subramaniam',
  },
  {
    id: 'p013',
    name: 'Gopal Krishnamurthy',
    age: 65,
    gender: 'Male',
    bloodGroup: 'AB-',
    photo: 'GK',
    conditions: ["Parkinson's Disease (Stage 2)", 'Hypertension'],
    allergies: ['Metoclopramide'],
    vitals: generateVitals(78, 94, 5.5, 2200, 37.0, 135, 86, 60, 'stable', 113),
    labs: [
      { date: '2025-07-01', bloodSugar: 100, cholesterol: 192, hemoglobin: 13.5, wbc: 7.0 },
    ],
    medications: [
      { name: 'Levodopa/Carbidopa', dosage: '100/25mg', frequency: 'Three times daily', startDate: '2023-11-01', nextDose: '2:00 PM', adherence: 94 },
      { name: 'Pramipexole', dosage: '0.5mg', frequency: 'Three times daily', startDate: '2023-11-01', nextDose: '2:00 PM', adherence: 91 },
      { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', startDate: '2022-03-01', nextDose: '9:00 AM', adherence: 88 },
    ],
    healthScore: 56,
    riskLevel: 'medium',
    riskFactors: ["Parkinson's motor fluctuations", 'Fall risk elevated', 'Dyskinesia episodes'],
    prediction: [
      { condition: "Parkinson's Stage 3 Progression", probability: 42, timeframe: '12 months', reasoning: 'Step count declining (progressive gait difficulty). Motor wearing-off periods increasing. Neurologist dose adjustment review recommended.' },
    ],
    symptoms: ['tremor', 'rigidity', 'slowness of movement', 'balance issues'],
    lastCheckupDate: '2025-07-11',
    assignedDoctor: 'Dr. Ramesh Chandrasekaran',
  },
  {
    id: 'p014',
    name: 'Nithya Rajan',
    age: 25,
    gender: 'Female',
    bloodGroup: 'O+',
    photo: 'NR',
    conditions: ['Generalized Anxiety Disorder'],
    allergies: ['None'],
    vitals: generateVitals(78, 98, 6.5, 6200, 36.6, 112, 72, 78, 'stable', 114),
    labs: [
      { date: '2025-07-01', bloodSugar: 92, cholesterol: 168, hemoglobin: 13.2, wbc: 6.8 },
    ],
    medications: [
      { name: 'Buspirone', dosage: '10mg', frequency: 'Twice daily', startDate: '2025-01-15', nextDose: '8:00 PM', adherence: 75 },
    ],
    healthScore: 72,
    riskLevel: 'medium',
    riskFactors: ['Very high stress score (avg 78)', 'Sleep onset difficulty', 'Anxiety-related palpitations'],
    prediction: [
      { condition: 'Anxiety-related cardiovascular stress', probability: 38, timeframe: '6 months', reasoning: 'Chronic high-stress state (avg 78/100) elevates cortisol, raising cardiovascular risk long-term. Therapy + medication adherence critical.' },
    ],
    symptoms: ['anxiety', 'palpitations', 'sleep difficulty', 'restlessness', 'excessive worry'],
    lastCheckupDate: '2025-07-22',
    assignedDoctor: 'Dr. Kavitha Subramaniam',
  },
  {
    id: 'p015',
    name: 'Balaji Srinivasan',
    age: 58,
    gender: 'Male',
    bloodGroup: 'A+',
    photo: 'BS',
    conditions: ['Chronic Kidney Disease Stage 3', 'Hypertension', 'Anemia of CKD'],
    allergies: ['Contrast dye', 'NSAIDs'],
    vitals: generateVitals(88, 93, 6.0, 3500, 37.1, 145, 92, 68, 'worsening', 115),
    labs: [
      { date: '2025-07-01', bloodSugar: 115, cholesterol: 222, hemoglobin: 10.0, creatinine: 2.1, wbc: 8.2 },
      { date: '2025-06-01', bloodSugar: 110, cholesterol: 218, hemoglobin: 10.4, creatinine: 1.9, wbc: 7.9 },
    ],
    medications: [
      { name: 'Erythropoietin injection', dosage: '4000 IU', frequency: 'Weekly', startDate: '2024-11-01', nextDose: 'Thursday', adherence: 88 },
      { name: 'Losartan', dosage: '100mg', frequency: 'Once daily', startDate: '2023-01-01', nextDose: '9:00 AM', adherence: 85 },
      { name: 'Sevelamer', dosage: '800mg', frequency: 'Three times daily with meals', startDate: '2024-06-01', nextDose: '1:00 PM', adherence: 70 },
    ],
    healthScore: 35,
    riskLevel: 'high',
    riskFactors: ['CKD Stage 3 progressing', 'Creatinine rising rapidly (1.9→2.1)', 'Severe anemia (Hb 10g/dL)', 'Uncontrolled BP'],
    prediction: [
      { condition: 'CKD Progression to Stage 4 / Dialysis', probability: 76, timeframe: '6 months', reasoning: 'Creatinine rising 0.2 in 1 month with uncontrolled BP 145/92 = rapid GFR decline. Nephrology urgent review required.' },
      { condition: 'Cardiovascular event (CKD-linked)', probability: 58, timeframe: '12 months', reasoning: 'CKD Stage 3 + anemia + hypertension = KDIGO high cardiovascular risk category.' },
    ],
    symptoms: ['fatigue', 'decreased urine output', 'swollen ankles', 'headache', 'nausea'],
    lastCheckupDate: '2025-07-13',
    assignedDoctor: 'Dr. Ramesh Chandrasekaran',
  },
];

export const patientById = (id: string): Patient | undefined =>
  patients.find((p) => p.id === id);
