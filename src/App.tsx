import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './contexts/AppContext';
import Landing from './pages/Landing';
import PatientDashboard from './pages/PatientDashboard';
import SymptomChecker from './pages/SymptomChecker';
import DoctorDashboard from './pages/DoctorDashboard';
import KnowledgeGraph from './pages/KnowledgeGraph';
import FutureScope from './pages/FutureScope';
import MentalHealthWidget from './components/MentalHealthWidget';

function ProtectedRoute({ element, requiredRole }: { element: React.ReactElement; requiredRole?: 'patient' | 'doctor' }) {
  const { role } = useApp();
  if (!role) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === 'patient' ? '/patient' : '/doctor'} replace />;
  }
  return element;
}

function AppRoutes() {
  const { role } = useApp();
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/patient" element={<ProtectedRoute element={<PatientDashboard />} requiredRole="patient" />} />
        <Route path="/symptoms" element={<ProtectedRoute element={<SymptomChecker />} requiredRole="patient" />} />
        <Route path="/doctor" element={<ProtectedRoute element={<DoctorDashboard />} requiredRole="doctor" />} />
        <Route path="/knowledge-graph" element={<ProtectedRoute element={<KnowledgeGraph />} />} />
        <Route path="/future-scope" element={<ProtectedRoute element={<FutureScope />} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {role && <MentalHealthWidget />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
