export type UserRole = 'patient' | 'doctor' | null;

export interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  selectedPatientId: string;
  setSelectedPatientId: (id: string) => void;
  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'timestamp'>) => void;
  clearNotification: (id: string) => void;
}

export interface Notification {
  id: string;
  type: 'medication' | 'risk' | 'appointment' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}
