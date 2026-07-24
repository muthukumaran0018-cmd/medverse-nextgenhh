import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, Bell, ChevronDown, LogOut, Brain, Network,
  Stethoscope, LayoutDashboard, Search, Telescope, Check,
  AlertTriangle, Info, Calendar, Pill
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Notification } from '../../types';


const navLinks = [
  { to: '/patient', label: 'Digital Twin', icon: LayoutDashboard, role: 'patient' },
  { to: '/symptoms', label: 'Symptom Checker', icon: Search, role: 'patient' },
  { to: '/doctor', label: 'Doctor Dashboard', icon: Stethoscope, role: 'doctor' },
  { to: '/knowledge-graph', label: 'Knowledge Graph', icon: Network, role: 'both' },
  { to: '/future-scope', label: 'Future Scope', icon: Telescope, role: 'both' },
];

const notifIcon: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  medication: Pill,
  risk: AlertTriangle,
  appointment: Calendar,
  info: Info,
};


const notifColor: Record<string, string> = {
  medication: 'text-cyber-cyan',
  risk: 'text-risk-yellow',
  appointment: 'text-cyber-violet',
  info: 'text-slate-400',
};

export default function Navbar() {
  const { role, setRole, notifications, clearNotification } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unread = notifications.filter((n: Notification) => !n.read).length;

  const visibleLinks = navLinks.filter(
    (l) => l.role === 'both' || l.role === role
  );

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    setRole(null);
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 h-16">
      <div className="absolute inset-0 bg-navy-900/90 backdrop-blur-md border-b border-slate-700/50" />
      <div className="relative max-w-screen-xl mx-auto px-4 h-full flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0 group">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyber-cyan to-cyber-violet flex items-center justify-center shadow-glow-cyan group-hover:shadow-glow-violet transition-all duration-300">
              <Activity size={16} className="text-white" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-risk-green animate-pulse-slow" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-sm font-black tracking-tight gradient-text-hero text-glow-cyan">
              MEDVERSE<span className="text-cyber-violet">-X</span>
            </span>
            <span className="text-[9px] text-slate-500 tracking-widest uppercase">Digital Twin AI</span>
          </div>
        </Link>

        {/* Nav links */}
        {role && (
          <div className="hidden md:flex items-center gap-1">
            {visibleLinks.map((link) => {
              const Icon = link.icon;
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <Icon size={14} />
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}

        {/* Right controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Role badge */}
          {role && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-800 border border-slate-700/50">
              <Brain size={12} className={role === 'doctor' ? 'text-cyber-violet' : 'text-cyber-cyan'} />
              <span className="text-xs font-medium text-slate-300 capitalize">{role}</span>
              <ChevronDown size={10} className="text-slate-500" />
            </div>
          )}

          {/* Notification bell */}
          {role && (
            <div ref={notifRef} className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-lg text-slate-400 hover:text-cyber-cyan hover:bg-cyber-cyan/10 transition-all duration-200"
              >
                <Bell size={18} />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-risk-red text-white text-[9px] font-bold flex items-center justify-center">
                    {unread}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute top-full right-0 mt-2 w-80 glass-card border border-slate-700/50 shadow-card py-2 animate-fade-in">
                  <div className="px-4 py-2 border-b border-slate-700/30 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-200">Notifications</span>
                    <span className="badge-cyan">{unread} new</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.map((n: Notification) => {
                      const Icon = notifIcon[n.type] || Info;
                      const color = notifColor[n.type] || 'text-slate-400';
                      return (
                        <div
                          key={n.id}
                          className={`px-4 py-3 border-b border-slate-800/50 hover:bg-white/5 transition-colors ${
                            !n.read ? 'bg-cyber-cyan/5' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <Icon size={14} className={`${color} mt-0.5 shrink-0`} />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-slate-200">{n.title}</p>
                              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                            </div>
                            {!n.read && (
                              <button
                                onClick={() => clearNotification(n.id)}
                                className="shrink-0 p-1 rounded hover:bg-white/10 transition-colors"
                              >
                                <Check size={10} className="text-risk-green" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Logout / Sign in */}
          {role ? (
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-slate-500 hover:text-risk-red hover:bg-risk-red/10 transition-all duration-200"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
