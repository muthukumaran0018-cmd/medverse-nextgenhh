import { useEffect, useRef, useCallback, useState } from 'react';
import { Network, Info, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { patients } from '../data/patients';
import Layout from '../components/layout/Layout';

// ─── Graph Data Builder ─────────────────────────────────────────────────────

type NodeType = 'patient' | 'symptom' | 'condition' | 'medication' | 'risk' | 'lab';

interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

interface GraphLink {
  source: string;
  target: string;
  label: string;
}

const nodeColors: Record<NodeType, string> = {
  patient: '#06b6d4',
  symptom: '#f59e0b',
  condition: '#ef4444',
  medication: '#10b981',
  risk: '#ec4899',
  lab: '#8b5cf6',
};

const nodeSizes: Record<NodeType, number> = {
  patient: 22,
  symptom: 10,
  condition: 16,
  medication: 12,
  risk: 12,
  lab: 11,
};

function buildGraph(patientId: string): { nodes: GraphNode[]; links: GraphLink[] } {
  const patient = patients.find((p) => p.id === patientId);
  if (!patient) return { nodes: [], links: [] };

  const nodes: GraphNode[] = [];
  const links: GraphLink[] = [];
  const seen = new Set<string>();

  const addNode = (id: string, label: string, type: NodeType) => {
    if (!seen.has(id)) {
      nodes.push({ id, label, type });
      seen.add(id);
    }
  };

  const addLink = (source: string, target: string, label: string) => {
    links.push({ source, target, label });
  };

  // Patient node
  addNode('patient', patient.name, 'patient');

  // Conditions
  patient.conditions.forEach((c) => {
    if (c !== 'None') {
      const id = `cond-${c}`;
      addNode(id, c, 'condition');
      addLink('patient', id, 'has condition');
    }
  });

  // Symptoms
  patient.symptoms.forEach((s) => {
    const id = `sym-${s}`;
    addNode(id, s, 'symptom');
    addLink('patient', id, 'presents with');
    // Link symptoms to conditions
    patient.conditions.slice(0, 1).forEach((c) => {
      if (c !== 'None') addLink(id, `cond-${c}`, 'associated with');
    });
  });

  // Medications
  patient.medications.slice(0, 4).forEach((m) => {
    const id = `med-${m.name}`;
    addNode(id, m.name.split(' ')[0], 'medication');
    addLink('patient', id, 'takes');
    // Medication treats condition
    if (patient.conditions[0] && patient.conditions[0] !== 'None') {
      addLink(id, `cond-${patient.conditions[0]}`, 'treats');
    }
  });

  // Risk factors
  patient.riskFactors.slice(0, 4).forEach((rf, i) => {
    const id = `risk-${i}`;
    addNode(id, rf.split(' ').slice(0, 3).join(' '), 'risk');
    addLink('patient', id, 'risk factor');
    if (patient.conditions[0] && patient.conditions[0] !== 'None') {
      addLink(id, `cond-${patient.conditions[0]}`, 'elevates risk of');
    }
  });

  // Lab results
  if (patient.labs[0]) {
    const labEntries = [
      { key: 'BS', label: `Blood Sugar\n${patient.labs[0].bloodSugar}mg/dL` },
      { key: 'CH', label: `Cholesterol\n${patient.labs[0].cholesterol}mg/dL` },
      { key: 'HB', label: `Hemoglobin\n${patient.labs[0].hemoglobin}g/dL` },
    ];
    labEntries.forEach((l) => {
      const id = `lab-${l.key}`;
      addNode(id, l.label.split('\n')[0], 'lab');
      addLink('patient', id, 'lab result');
    });
  }

  return { nodes, links };
}

// ─── Force-Directed Canvas Graph ────────────────────────────────────────────

function ForceGraph({ patientId }: { patientId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const stateRef = useRef<{ nodes: GraphNode[]; links: GraphLink[]; scale: number; offsetX: number; offsetY: number; dragging: GraphNode | null; dragOffX: number; dragOffY: number }>({
    nodes: [], links: [], scale: 1, offsetX: 0, offsetY: 0,
    dragging: null, dragOffX: 0, dragOffY: 0,
  });

  const [tooltip, setTooltip] = useState<{ x: number; y: number; label: string; type: NodeType } | null>(null);

  const initGraph = useCallback(() => {
    const { nodes, links } = buildGraph(patientId);
    const canvas = canvasRef.current!;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Circular initial layout
    nodes.forEach((n, i) => {
      if (n.type === 'patient') {
        n.x = cx; n.y = cy;
      } else {
        const angle = (i / nodes.length) * Math.PI * 2;
        const r = 160 + Math.random() * 80;
        n.x = cx + Math.cos(angle) * r;
        n.y = cy + Math.sin(angle) * r;
      }
      n.vx = 0; n.vy = 0;
    });

    stateRef.current.nodes = nodes;
    stateRef.current.links = links;
  }, [patientId]);

  const simulate = useCallback(() => {
    const { nodes, links } = stateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2, cy = canvas.height / 2;

    // Forces
    nodes.forEach((n) => {
      // Center gravity
      n.vx! += (cx - n.x!) * 0.003;
      n.vy! += (cy - n.y!) * 0.003;

      // Repulsion
      nodes.forEach((m) => {
        if (n === m) return;
        const dx = n.x! - m.x!, dy = n.y! - m.y!;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = 1800 / (dist * dist);
        n.vx! += (dx / dist) * force;
        n.vy! += (dy / dist) * force;
      });
    });

    // Spring links
    links.forEach((l) => {
      const a = nodes.find((n) => n.id === l.source)!;
      const b = nodes.find((n) => n.id === l.target)!;
      if (!a || !b) return;
      const dx = b.x! - a.x!, dy = b.y! - a.y!;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const target = a.type === 'patient' ? 120 : 90;
      const force = (dist - target) * 0.04;
      a.vx! += (dx / dist) * force;
      a.vy! += (dy / dist) * force;
      b.vx! -= (dx / dist) * force;
      b.vy! -= (dy / dist) * force;
    });

    // Update positions
    nodes.forEach((n) => {
      if (stateRef.current.dragging?.id === n.id) return;
      n.vx! *= 0.88;
      n.vy! *= 0.88;
      n.x! += n.vx!;
      n.y! += n.vy!;
    });
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const { nodes, links, scale, offsetX, offsetY } = stateRef.current;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Draw links
    links.forEach((l) => {
      const a = nodes.find((n) => n.id === l.source)!;
      const b = nodes.find((n) => n.id === l.target)!;
      if (!a || !b) return;
      ctx.beginPath();
      ctx.moveTo(a.x!, a.y!);
      ctx.lineTo(b.x!, b.y!);
      ctx.strokeStyle = 'rgba(148,163,184,0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Link label
      const mx = (a.x! + b.x!) / 2, my = (a.y! + b.y!) / 2;
      ctx.font = '8px Inter, sans-serif';
      ctx.fillStyle = 'rgba(100,116,139,0.7)';
      ctx.textAlign = 'center';
      ctx.fillText(l.label, mx, my);
    });

    // Draw nodes
    nodes.forEach((n) => {
      const color = nodeColors[n.type];
      const size = nodeSizes[n.type];

      // Glow
      const glow = ctx.createRadialGradient(n.x!, n.y!, 0, n.x!, n.y!, size * 2.5);
      glow.addColorStop(0, color + '44');
      glow.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(n.x!, n.y!, size * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      // Node circle
      ctx.beginPath();
      ctx.arc(n.x!, n.y!, size, 0, Math.PI * 2);
      ctx.fillStyle = color + '33';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      const words = n.label.split(' ');
      const short = words.slice(0, 2).join(' ');
      ctx.font = `${n.type === 'patient' ? '11' : '9'}px Inter, sans-serif`;
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(short, n.x!, n.y! + size + 13);
    });

    ctx.restore();
  }, []);

  const loop = useCallback(() => {
    simulate();
    draw();
    animRef.current = requestAnimationFrame(loop);
  }, [simulate, draw]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    initGraph();
    loop();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [patientId, initGraph, loop]);

  // Mouse events
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const { scale, offsetX, offsetY, nodes, dragging } = stateRef.current;
    const mx = (e.clientX - rect.left - offsetX) / scale;
    const my = (e.clientY - rect.top - offsetY) / scale;

    if (dragging) {
      dragging.x = mx + stateRef.current.dragOffX;
      dragging.y = my + stateRef.current.dragOffY;
      dragging.vx = 0; dragging.vy = 0;
    }

    const hit = nodes.find((n) => Math.hypot(n.x! - mx, n.y! - my) < nodeSizes[n.type] + 4);
    if (hit) {
      setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top, label: hit.label, type: hit.type });
    } else {
      setTooltip(null);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const { scale, offsetX, offsetY, nodes } = stateRef.current;
    const mx = (e.clientX - rect.left - offsetX) / scale;
    const my = (e.clientY - rect.top - offsetY) / scale;
    const hit = nodes.find((n) => Math.hypot(n.x! - mx, n.y! - my) < nodeSizes[n.type] + 4);
    if (hit) {
      stateRef.current.dragging = hit;
      stateRef.current.dragOffX = hit.x! - mx;
      stateRef.current.dragOffY = hit.y! - my;
    }
  };

  const handleMouseUp = () => { stateRef.current.dragging = null; };

  const handleZoom = (dir: 1 | -1) => {
    const newScale = Math.max(0.3, Math.min(3, stateRef.current.scale + dir * 0.2));
    stateRef.current.scale = newScale;
  };

  const handleReset = () => {
    stateRef.current.scale = 1;
    stateRef.current.offsetX = 0;
    stateRef.current.offsetY = 0;
    initGraph();
  };

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      {tooltip && (
        <div
          className="absolute pointer-events-none glass-card px-2.5 py-1.5 text-xs font-medium border"
          style={{ left: tooltip.x + 12, top: tooltip.y - 12, borderColor: nodeColors[tooltip.type] + '60', color: nodeColors[tooltip.type] }}
        >
          <div className="text-[10px] text-slate-500 capitalize">{tooltip.type}</div>
          {tooltip.label}
        </div>
      )}
      <div className="absolute bottom-3 right-3 flex flex-col gap-1">
        <button onClick={() => handleZoom(1)} className="w-8 h-8 glass-card flex items-center justify-center text-slate-400 hover:text-cyber-cyan transition-colors"><ZoomIn size={14} /></button>
        <button onClick={() => handleZoom(-1)} className="w-8 h-8 glass-card flex items-center justify-center text-slate-400 hover:text-cyber-cyan transition-colors"><ZoomOut size={14} /></button>
        <button onClick={handleReset} className="w-8 h-8 glass-card flex items-center justify-center text-slate-400 hover:text-cyber-cyan transition-colors"><RotateCcw size={14} /></button>
      </div>
    </div>
  );
}

// ─── Knowledge Graph Page ────────────────────────────────────────────────────

export default function KnowledgeGraph() {
  const { selectedPatientId, setSelectedPatientId } = useApp();
  const [showInfo, setShowInfo] = useState(false);
  const patient = patients.find((p) => p.id === selectedPatientId) ?? patients[0];

  const nodeTypes: { type: NodeType; label: string; desc: string }[] = [
    { type: 'patient', label: 'Patient', desc: 'Central digital twin node' },
    { type: 'condition', label: 'Condition', desc: 'Medical diagnoses' },
    { type: 'symptom', label: 'Symptom', desc: 'Reported symptoms' },
    { type: 'medication', label: 'Medication', desc: 'Current medications' },
    { type: 'risk', label: 'Risk Factor', desc: 'Identified risk contributors' },
    { type: 'lab', label: 'Lab Result', desc: 'Biomarker data' },
  ];

  return (
    <Layout>
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold gradient-text-cyan mb-1">Knowledge Graph</h1>
            <p className="text-slate-500 text-sm">Interactive medical knowledge network — drag nodes, zoom to explore</p>
          </div>
          <button onClick={() => setShowInfo(!showInfo)} className="btn-cyber-outline flex items-center gap-2">
            <Info size={14} />
            Legend
          </button>
        </div>

        {/* Patient selector */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="text-xs text-slate-500">Patient:</span>
          {patients.slice(0, 10).map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPatientId(p.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${p.id === selectedPatientId ? 'bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/40' : 'text-slate-500 border border-transparent hover:border-slate-700'}`}
            >
              {p.name.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Graph canvas */}
          <div className="lg:col-span-3">
            <div className="glass-card glow-border-cyan" style={{ height: '560px' }}>
              <div className="p-3 border-b border-slate-700/30 flex items-center gap-2">
                <Network size={14} className="text-cyber-cyan" />
                <span className="text-xs font-medium text-slate-300">Digital Twin — {patient.name}</span>
                <span className="badge-cyan ml-auto">Interactive</span>
              </div>
              <div style={{ height: 'calc(100% - 44px)' }}>
                <ForceGraph patientId={selectedPatientId} />
              </div>
            </div>
          </div>

          {/* Side panel */}
          <div className="space-y-4">
            {/* Legend */}
            <div className="glass-card p-4">
              <div className="section-header mb-3">
                <Network size={13} className="text-cyber-cyan" />
                Node Types
              </div>
              <div className="space-y-2">
                {nodeTypes.map((nt) => (
                  <div key={nt.type} className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: nodeColors[nt.type], boxShadow: `0 0 6px ${nodeColors[nt.type]}88` }} />
                    <div>
                      <div className="text-xs font-medium text-slate-200">{nt.label}</div>
                      <div className="text-[10px] text-slate-500">{nt.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="glass-card p-4">
              <div className="section-header mb-3">
                <Info size={13} className="text-cyber-violet" />
                Graph Stats
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Conditions', count: patient.conditions.filter((c) => c !== 'None').length, color: 'text-risk-red' },
                  { label: 'Symptoms', count: patient.symptoms.length, color: 'text-risk-yellow' },
                  { label: 'Medications', count: patient.medications.length, color: 'text-risk-green' },
                  { label: 'Risk Factors', count: patient.riskFactors.length, color: 'text-cyber-pink' },
                  { label: 'Lab Markers', count: patient.labs[0] ? 3 : 0, color: 'text-cyber-violet' },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">{s.label}</span>
                    <span className={`font-bold ${s.color}`}>{s.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* How to use */}
            <div className="glass-card p-4">
              <div className="text-xs font-medium text-slate-400 mb-2">How to use</div>
              <div className="space-y-1.5 text-[10px] text-slate-500">
                <div>🖱️ Drag nodes to rearrange</div>
                <div>🔍 Use +/- to zoom in/out</div>
                <div>🔄 Reset to re-center graph</div>
                <div>💡 Hover nodes for details</div>
                <div>📌 Switch patient above to explore different graphs</div>
              </div>
            </div>

            {/* XAI Insight */}
            <div className="glass-card p-4 border border-cyber-cyan/20 bg-cyber-cyan/5">
              <div className="text-xs font-semibold text-cyber-cyan mb-2">🧠 Explainable AI</div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                This knowledge graph represents the <strong className="text-slate-300">causal relationships</strong> between {patient.name}'s conditions, symptoms, medications, and risk factors — making AI reasoning
                <strong className="text-cyber-cyan"> transparent and auditable</strong> for clinicians.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
