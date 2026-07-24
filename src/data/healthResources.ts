export interface Pharmacy {
  id: string;
  name: string;
  distance: string;
  openHours: string;
  phone: string;
  address: string;
  is24x7: boolean;
}

export interface SelfCareResource {
  precautions: string[];
  emergencyRedFlags: string[];
  homeRemedies: string[];
  medicalReferenceUrl: string;
  medicalReferenceTitle: string;
}

export const nearbyPharmacies: Pharmacy[] = [
  {
    id: 'p1',
    name: 'Apollo Pharmacy — 24/7 Express',
    distance: '0.4 km',
    openHours: 'Open 24/7',
    phone: '+91 44 2829 3333',
    address: '12 Hospital Road, Near City Center, Chennai',
    is24x7: true,
  },
  {
    id: 'p2',
    name: 'MedPlus Health Store',
    distance: '0.8 km',
    openHours: '8:00 AM – 11:00 PM',
    phone: '+91 44 2434 1122',
    address: '45 Mount Road, Anna Salai, Chennai',
    is24x7: false,
  },
  {
    id: 'p3',
    name: 'Netmeds Specialty Pharmacy',
    distance: '1.2 km',
    openHours: 'Open 24/7',
    phone: '+91 44 4555 7777',
    address: '88 Greams Road, Thousand Lights, Chennai',
    is24x7: true,
  },
  {
    id: 'p4',
    name: 'Frank Ross Wellness Pharmacy',
    distance: '1.6 km',
    openHours: '9:00 AM – 10:00 PM',
    phone: '+91 44 2626 8899',
    address: '102 Nungambakkam High Rd, Chennai',
    is24x7: false,
  },
];

export const defaultSelfCareResource: SelfCareResource = {
  precautions: [
    'Maintain adequate hydration (drink 2.5L – 3L of water/fluids daily).',
    'Get at least 8 hours of uninterrupted rest to support immune recovery.',
    'Monitor body temperature and heart rate every 4–6 hours.',
    'Avoid strenuous physical activity until symptoms subside.',
  ],
  emergencyRedFlags: [
    'Sudden severe shortness of breath or persistent chest pressure.',
    'High fever (>103°F / 39.4°C) that does not respond to antipyretics.',
    'Confusion, extreme drowsiness, or inability to stay awake.',
    'Bluish tint on lips, face, or fingernails (indicates low oxygen levels).',
  ],
  homeRemedies: [
    'Warm saline gargle 3x daily for throat discomfort or cough.',
    'Steam inhalation with eucalyptus oil to clear upper respiratory passages.',
    'Oral Rehydration Solution (ORS) or electrolyte mix to prevent dehydration.',
    'Cool compresses applied to forehead for temperature regulation.',
  ],
  medicalReferenceUrl: 'https://www.who.int/health-topics',
  medicalReferenceTitle: 'WHO / ICMR Clinical Guidelines & Patient Care Standards (2026 Edition)',
};
