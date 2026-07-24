import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Search, Activity, ArrowUpRight, ArrowUpDown
} from 'lucide-react';

import { useApp } from '../contexts/AppContext';
import { patients } from '../data/patients';
import Layout from '../components/layout/Layout';

// ─── Doctor Dashboard ────────────────────────────────────────────────────────

export default function DoctorDashboard() {
  const { setSelectedPatientId } = useApp();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState<'name' | 'age' | 'riskLevel' | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (column: 'name' | 'age' | 'riskLevel') => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const filtered = patients.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.conditions.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const sorted = [...filtered].sort((a, b) => {
    if (!sortColumn) return 0;
    let valA: any = a[sortColumn];
    let valB: any = b[sortColumn];
    
    if (sortColumn === 'riskLevel') {
      const riskMap = { high: 3, medium: 2, low: 1 };
      valA = riskMap[a.riskLevel] || 0;
      valB = riskMap[b.riskLevel] || 0;
    }
    
    if (typeof valA === 'string') {
      return sortDirection === 'asc' 
        ? valA.localeCompare(valB) 
        : valB.localeCompare(valA);
    } else {
      return sortDirection === 'asc' 
        ? valA - valB 
        : valB - valA;
    }
  });

  const riskCounts = {
    high: patients.filter((p) => p.riskLevel === 'high').length,
    medium: patients.filter((p) => p.riskLevel === 'medium').length,
    low: patients.filter((p) => p.riskLevel === 'low').length,
  };

  const handleRowClick = (patientId: string) => {
    setSelectedPatientId(patientId);
    navigate('/patient');
  };

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold gradient-text-violet mb-1">Doctor Dashboard</h1>
            <p className="text-slate-500 text-sm">AI-assisted patient intelligence for proactive care management</p>
          </div>
        </div>

        {/* Risk summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Critical Patients', count: riskCounts.high, color: 'text-risk-red', bg: 'bg-risk-red/10', border: 'border-risk-red/30' },
            { label: 'Moderate Risk', count: riskCounts.medium, color: 'text-risk-yellow', bg: 'bg-risk-yellow/10', border: 'border-risk-yellow/30' },
            { label: 'Stable Patients', count: riskCounts.low, color: 'text-risk-green', bg: 'bg-risk-green/10', border: 'border-risk-green/30' },
          ].map((r) => (
            <div key={r.label} className={`glass-card p-4 border ${r.border} ${r.bg} flex items-center justify-between`}>
              <div>
                <div className="text-xs text-slate-400 mb-0.5">{r.label}</div>
                <div className={`text-2xl font-black ${r.color}`}>{r.count}</div>
              </div>
              <Activity size={24} className={r.color} />
            </div>
          ))}
        </div>

        {/* Search & Actions Panel */}
        <div className="glass-card p-4 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search patients by name or condition..."
              className="cyber-input pl-10 w-full"
            />
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5 shrink-0">
            <Users size={14} className="text-cyber-cyan" />
            Showing {sorted.length} of {patients.length} Registered Patients
          </div>
        </div>

        {/* Fixed Patient Table Layout */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-700/50 bg-navy-900/40">
                  <th 
                    className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-200 transition-colors"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center gap-1">
                      Patient Name
                      <ArrowUpDown size={12} className="opacity-60" />
                    </div>
                  </th>
                  <th 
                    className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-200 transition-colors text-center"
                    onClick={() => handleSort('age')}
                  >
                    <div className="flex items-center gap-1 justify-center">
                      Age
                      <ArrowUpDown size={12} className="opacity-60" />
                    </div>
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
                    Gender
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Condition
                  </th>
                  <th 
                    className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider cursor-pointer hover:text-slate-200 transition-colors text-center"
                    onClick={() => handleSort('riskLevel')}
                  >
                    <div className="flex items-center gap-1 justify-center">
                      Risk Level
                      <ArrowUpDown size={12} className="opacity-60" />
                    </div>
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Last Checkup
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Assigned Doctor
                  </th>
                  <th className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {sorted.map((p) => (
                  <tr 
                    key={p.id}
                    onClick={() => handleRowClick(p.id)}
                    className="hover:bg-cyber-violet/5 cursor-pointer transition-colors duration-150 group"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyber-cyan/20 to-cyber-violet/20 border border-slate-700/40 flex items-center justify-center text-xs font-bold text-cyber-cyan group-hover:scale-105 transition-transform">
                          {p.photo}
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-slate-200 block group-hover:text-cyber-cyan transition-colors">{p.name}</span>
                          <span className="text-[10px] text-slate-500">ID: {p.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-slate-300 text-center font-medium">
                      {p.age}
                    </td>
                    <td className="p-4 text-sm text-slate-400 text-center">
                      {p.gender}
                    </td>
                    <td className="p-4 text-sm text-slate-300 max-w-[200px] truncate">
                      <div className="flex flex-wrap gap-1">
                        {p.conditions.map((c) => (
                          <span key={c} className="badge-violet text-[10px] py-0.5 px-1.5">{c}</span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      {p.riskLevel === 'high' ? (
                        <span className="badge-red py-1 px-2.5">HIGH</span>
                      ) : p.riskLevel === 'medium' ? (
                        <span className="badge-yellow py-1 px-2.5">MED</span>
                      ) : (
                        <span className="badge-green py-1 px-2.5">LOW</span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-slate-400">
                      {p.lastCheckupDate}
                    </td>
                    <td className="p-4 text-sm text-slate-300 font-medium">
                      {p.assignedDoctor}
                    </td>
                    <td className="p-4 text-right">
                      <button className="inline-flex items-center gap-1 text-xs text-cyber-cyan group-hover:text-cyber-cyan-light font-semibold bg-cyber-cyan/5 border border-cyber-cyan/20 rounded-lg py-1 px-2.5 transition-all">
                        View Twin
                        <ArrowUpRight size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
                {sorted.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500 text-sm">
                      No patients match your search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}


