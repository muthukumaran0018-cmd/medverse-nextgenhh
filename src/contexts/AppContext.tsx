import React, { createContext, useContext, useState, useCallback } from 'react';
import type { UserRole, AppContextType, Notification } from '../types';

const AppContext = createContext<AppContextType | null>(null);

const DEFAULT_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    type: 'medication',
    title: 'Medication Reminder',
    message: 'Time to take Metformin 500mg — 8:00 PM dose',
    timestamp: new Date().toISOString(),
    read: false,
  },
  {
    id: 'n2',
    type: 'risk',
    title: '⚠️ Risk Alert',
    message: 'Your resting heart rate has been elevated for 3 consecutive days',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    read: false,
  },
  {
    id: 'n3',
    type: 'appointment',
    title: 'Appointment Confirmed',
    message: 'Dr. Ramesh Chandrasekaran — Tomorrow at 10:00 AM',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    read: true,
  },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>(null);
  const [selectedPatientId, setSelectedPatientId] = useState('p001');
  const [notifications, setNotifications] = useState<Notification[]>(DEFAULT_NOTIFICATIONS);

  const addNotification = useCallback((n: Omit<Notification, 'id' | 'timestamp'>) => {
    const notification: Notification = {
      ...n,
      id: `n${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setNotifications((prev) => [notification, ...prev]);
  }, []);

  const clearNotification = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        selectedPatientId,
        setSelectedPatientId,
        notifications,
        addNotification,
        clearNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
