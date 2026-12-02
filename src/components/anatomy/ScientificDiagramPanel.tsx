import React, { useState } from 'react';
import {
  Info,
  Activity
} from 'lucide-react';

interface ScientificDiagramPanelProps {
  diagramId: string;
  title?: string;
  onSelectKeyPoint?: (point: string) => void;
}

export const ScientificDiagramPanel: React.FC<ScientificDiagramPanelProps> = ({
  diagramId,
  onSelectKeyPoint
}) => {
  const [activeStep, setActiveStep] = useState<number>(0);

  // Render diagram based on diagramId
  const renderDiagramContent = () => {
    switch (diagramId) {
      case 'insulin_glut4_pathway':
        return renderInsulinGlut4Diagram();
      case 'dna_replication_fork':
        return renderDnaReplicationDiagram();
      case 'action_potential_biophysics':
        return renderActionPotentialDiagram();
      case 'artery_vs_vein_comparison':
        return renderArteryVeinDiagram();
      default:
        return renderInsulinGlut4Diagram();
    }
  };

  // --------------------------------------------------------------------------
  // 1. Insulin Receptor & GLUT4 Translocation Diagram
  // --------------------------------------------------------------------------
  const renderInsulinGlut4Diagram = () => {
    const steps = [
      {
        id: 'step1',
        title: '1. Insulin Binding',
        desc: 'Insulin hormone binds to the extracellular alpha-subunits of the insulin receptor tyrosine kinase.'
      },
      {
        id: 'step2',
        title: '2. Autophosphorylation',
        desc: 'Beta-subunits undergo trans-autophosphorylation on tyrosine residues, recruiting IRS-1 (Insulin Receptor Substrate).'
      },
      {
        id: 'step3',
        title: '3. PI3K & Akt Activation',
        desc: 'IRS-1 activates PI3-Kinase (PIP2 → PIP3), triggering downstream Akt/PKB phosphorylation cascade.'
      },
      {
        id: 'step4',
        title: '4. GLUT4 Exocytosis',
        desc: 'Akt phosphorylates AS160, releasing intracellular GLUT4 storage vesicles (GSVs) to fuse with the plasma membrane.'
      },
      {
        id: 'step5',
        title: '5. Facilitated Glucose Influx',
        desc: 'GLUT4 transporters facilitate rapid passive glucose diffusion down its concentration gradient into skeletal muscle & adipose cells.'
      }
    ];

    return (
      <div className="flex flex-col h-full bg-[#0a0f1d] text-slate-100 p-4 overflow-y-auto">
        <div className="flex items-center justify-between mb-3 border-b border-cyan-900/40 pb-2">
          <div>
            <span className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
              Level 4 — Molecular Signaling Mechanism
            </span>
            <h4 className="text-sm font-bold text-white mt-1">
              Insulin Tyrosine Kinase & GLUT4 Vesicle Translocation
            </h4>
          </div>
          <span className="text-[10px] text-amber-300 bg-amber-950/60 border border-amber-800/40 px-2 py-0.5 rounded">
            Verified Scientific Diagram (Non-3D)
          </span>
        </div>

        {/* Interactive SVG Diagram */}
        <div className="relative w-full aspect-[16/9] max-h-72 bg-gradient-to-b from-slate-950 to-slate-900 rounded-xl border border-cyan-900/50 p-2 flex items-center justify-center overflow-hidden shadow-inner">
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <defs>
              <linearGradient id="membraneGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0284c7" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#0369a1" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="cytoplasmGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>
            </defs>

            {/* Extracellular Fluid Label */}
            <text x="20" y="30" fill="#94a3b8" fontSize="12" fontFamily="monospace">EXTRACELLULAR FLUID (High Glucose [G])</text>

            {/* Plasma Membrane Bilayer */}
            <rect x="0" y="70" width="800" height="30" fill="url(#membraneGrad)" rx="4" />
            <line x1="0" y1="70" x2="800" y2="70" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 2" />
            <line x1="0" y1="100" x2="800" y2="100" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 2" />
            <text x="700" y="90" fill="#e0f2fe" fontSize="11" fontWeight="bold">Plasma Membrane</text>

            {/* Cytoplasm Label */}
            <text x="20" y="130" fill="#94a3b8" fontSize="12" fontFamily="monospace">INTRACELLULAR CYTOPLASM (Skeletal Muscle / Adipocyte)</text>

            {/* Insulin Ligand */}
            <g transform="translate(140, 15)">
              <circle cx="15" cy="15" r="12" fill="#ec4899" stroke="#f472b6" strokeWidth="2" />
              <text x="7" y="19" fill="#ffffff" fontSize="11" fontWeight="bold">Ins</text>
            </g>
            <path d="M 155 35 L 155 60" stroke="#ec4899" strokeWidth="2" strokeDasharray="2 2" markerEnd="url(#arrow)" />

            {/* Insulin Receptor (Tyrosine Kinase) */}
            <g transform="translate(120, 55)">
              {/* Alpha Subunits */}
              <path d="M 10 15 Q 35 0 60 15" stroke="#f43f5e" strokeWidth="6" fill="none" strokeLinecap="round" />
              {/* Beta Subunits spanning membrane */}
              <rect x="18" y="15" width="8" height="55" fill="#f43f5e" rx="3" />
              <rect x="44" y="15" width="8" height="55" fill="#f43f5e" rx="3" />
              {/* Intracellular Tyrosine Kinase Domains */}
              <circle cx="22" cy="78" r="10" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
              <text x="18" y="82" fill="#78350f" fontSize="10" fontWeight="bold">P</text>
              <circle cx="48" cy="78" r="10" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
              <text x="44" y="82" fill="#78350f" fontSize="10" fontWeight="bold">P</text>
              <text x="10" y="105" fill="#fecdd3" fontSize="10">Tyr Kinase</text>
            </g>

            {/* IRS-1 */}
            <g transform="translate(195, 140)">
              <rect x="0" y="0" width="70" height="32" rx="8" fill="#10b981" stroke="#34d399" strokeWidth="1.5" />
              <text x="16" y="20" fill="#ffffff" fontSize="11" fontWeight="bold">IRS-1</text>
            </g>
            <path d="M 160 145 L 195 155" stroke="#fbbf24" strokeWidth="2" markerEnd="url(#arrow)" />

            {/* PI3-Kinase */}
            <g transform="translate(300, 150)">
              <rect x="0" y="0" width="65" height="32" rx="8" fill="#6366f1" stroke="#818cf8" strokeWidth="1.5" />
              <text x="14" y="20" fill="#ffffff" fontSize="11" fontWeight="bold">PI3K</text>
            </g>
            <path d="M 265 156 L 300 162" stroke="#34d399" strokeWidth="2" />

            {/* Akt / PKB */}
            <g transform="translate(400, 180)">
              <rect x="0" y="0" width="75" height="34" rx="8" fill="#8b5cf6" stroke="#a78bfa" strokeWidth="1.5" />
              <text x="12" y="21" fill="#ffffff" fontSize="11" fontWeight="bold">Akt / PKB</text>
            </g>
            <path d="M 365 170 L 400 190" stroke="#818cf8" strokeWidth="2" />

            {/* GLUT4 Storage Vesicle (GSV) */}
            <g transform="translate(520, 230)">
              <circle cx="50" cy="50" r="42" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="3 3" />
              <text x="25" y="45" fill="#93c5fd" fontSize="11" fontWeight="bold">GLUT4</text>
              <text x="25" y="60" fill="#64748b" fontSize="10">Vesicle</text>
              {/* Embedded GLUT4 transporters */}
              <rect x="15" y="20" width="10" height="6" fill="#38bdf8" rx="2" />
              <rect x="75" y="20" width="10" height="6" fill="#38bdf8" rx="2" />
              <rect x="45" y="85" width="10" height="6" fill="#38bdf8" rx="2" />
            </g>
            <path d="M 475 205 L 525 240" stroke="#a78bfa" strokeWidth="2" strokeDasharray="4 2" />

            {/* Vesicle Translocation Arrow */}
            <path d="M 570 230 L 570 115" stroke="#38bdf8" strokeWidth="3" markerEnd="url(#arrow)" />
            <text x="580" y="160" fill="#38bdf8" fontSize="11" fontWeight="bold">Translocation</text>

            {/* Membrane-Inserted GLUT4 Transporter */}
            <g transform="translate(640, 60)">
              <rect x="0" y="0" width="40" height="50" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" rx="6" />
              <rect x="12" y="5" width="16" height="40" fill="#0f172a" rx="3" />
              <text x="4" y="-8" fill="#38bdf8" fontSize="10" fontWeight="bold">GLUT4</text>
            </g>

            {/* Influx of Glucose */}
            <g transform="translate(650, 10)">
              <circle cx="8" cy="8" r="6" fill="#eab308" />
              <text x="5" y="11" fill="#000" fontSize="8" fontWeight="bold">G</text>
              <path d="M 8 18 L 8 45" stroke="#eab308" strokeWidth="2" />
            </g>
            <g transform="translate(650, 115)">
              <circle cx="8" cy="18" r="6" fill="#eab308" />
              <text x="5" y="21" fill="#000" fontSize="8" fontWeight="bold">G</text>
              <text x="-25" y="40" fill="#fde047" fontSize="10" fontWeight="bold">Glucose Influx</text>
            </g>
          </svg>
        </div>

        {/* Step-by-Step Mechanistic Progression */}
        <div className="mt-4 space-y-2">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            Biochemical Cascade Sequence
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {steps.map((st, idx) => {
              const active = activeStep === idx;
              return (
                <button
                  key={st.id}
                  onClick={() => {
                    setActiveStep(idx);
                    onSelectKeyPoint?.(st.title);
                  }}
                  className={`p-2.5 rounded-lg border text-left transition ${
                    active
                      ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md shadow-cyan-950'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="text-[11px] font-bold text-cyan-300">{st.title}</div>
                  <div className="text-[10px] text-slate-400 mt-1 line-clamp-3 leading-snug">
                    {st.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scientific Precision Note */}
        <div className="mt-3 p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-cyan-300">Crucial Biological Distinction:</strong> Insulin-stimulated glucose uptake via GLUT4 occurs predominantly in <strong>skeletal muscle</strong> and <strong>adipose tissue</strong>. The <strong>brain</strong> relies on insulin-independent GLUT1 and GLUT3, while the <strong>liver</strong> utilizes bidirectional GLUT2 transporters.
          </div>
        </div>
      </div>
    );
  };

  // --------------------------------------------------------------------------
  // 2. DNA Replication Fork Diagram
  // --------------------------------------------------------------------------
  const renderDnaReplicationDiagram = () => (
    <div className="flex flex-col h-full bg-[#0a0f1d] text-slate-100 p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-3 border-b border-cyan-900/40 pb-2">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
            Level 4 — Molecular Machinery
          </span>
          <h4 className="text-sm font-bold text-white mt-1">
            DNA Replication Fork & Enzymatic Replisome
          </h4>
        </div>
        <span className="text-[10px] text-amber-300 bg-amber-950/60 border border-amber-800/40 px-2 py-0.5 rounded">
          Verified Molecular Diagram
        </span>
      </div>

      <div className="relative w-full aspect-[16/9] max-h-72 bg-gradient-to-b from-slate-950 to-slate-900 rounded-xl border border-cyan-900/50 p-2 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 800 420" className="w-full h-full">
          {/* Parental Double Helix unwinding */}
          <path d="M 50 180 Q 150 150 250 200 T 400 200" stroke="#06b6d4" strokeWidth="4" fill="none" />
          <path d="M 50 220 Q 150 250 250 200 T 400 200" stroke="#3b82f6" strokeWidth="4" fill="none" />
          <text x="80" y="160" fill="#94a3b8" fontSize="11" fontFamily="monospace">Parental Duplex (5' → 3')</text>

          {/* DNA Helicase */}
          <polygon points="400,160 450,200 400,240" fill="#f59e0b" stroke="#fbbf24" strokeWidth="2" />
          <text x="405" y="205" fill="#78350f" fontSize="11" fontWeight="bold">Helicase</text>

          {/* Leading Strand (Continuous) */}
          <path d="M 450 160 L 720 100" stroke="#06b6d4" strokeWidth="3" fill="none" />
          <path d="M 470 150 L 700 95" stroke="#10b981" strokeWidth="4" strokeDasharray="6 0" fill="none" />
          <text x="560" y="90" fill="#10b981" fontSize="11" fontWeight="bold">Leading Strand (Continuous 5' → 3')</text>

          {/* DNA Polymerase III on Leading Strand */}
          <circle cx="580" cy="120" r="22" fill="#8b5cf6" stroke="#c084fc" strokeWidth="2" />
          <text x="563" y="125" fill="#ffffff" fontSize="10" fontWeight="bold">Pol III</text>

          {/* Lagging Strand (Discontinuous) */}
          <path d="M 450 240 L 720 320" stroke="#3b82f6" strokeWidth="3" fill="none" />

          {/* Okazaki Fragments */}
          <path d="M 480 250 L 540 270" stroke="#ec4899" strokeWidth="4" fill="none" />
          <path d="M 560 275 L 620 295" stroke="#ec4899" strokeWidth="4" fill="none" />
          <path d="M 640 300 L 700 320" stroke="#ec4899" strokeWidth="4" fill="none" />
          <text x="540" y="340" fill="#ec4899" fontSize="11" fontWeight="bold">Okazaki Fragments (Lagging Strand)</text>

          {/* RNA Primers */}
          <rect x="475" y="245" width="12" height="6" fill="#f43f5e" rx="2" />
          <rect x="555" y="270" width="12" height="6" fill="#f43f5e" rx="2" />
          <rect x="635" y="295" width="12" height="6" fill="#f43f5e" rx="2" />
          <text x="660" y="280" fill="#f43f5e" fontSize="10">RNA Primers (Primase)</text>

          {/* DNA Ligase */}
          <rect x="590" y="260" width="40" height="20" fill="#14b8a6" rx="4" />
          <text x="595" y="274" fill="#ffffff" fontSize="9" fontWeight="bold">Ligase</text>
        </svg>
      </div>

      <div className="mt-3 p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
        <strong className="text-cyan-300">Enzyme Key:</strong> <strong>Helicase</strong> unwinds DNA; <strong>Single-Stranded Binding Proteins (SSBs)</strong> prevent re-annealing; <strong>RNA Primase</strong> synthesizes RNA primers; <strong>DNA Pol III</strong> extends nucleotides; <strong>DNA Pol I</strong> removes RNA primers; <strong>DNA Ligase</strong> seals phosphodiester nicks.
      </div>
    </div>
  );

  // --------------------------------------------------------------------------
  // 3. Action Potential Biophysics Diagram
  // --------------------------------------------------------------------------
  const renderActionPotentialDiagram = () => (
    <div className="flex flex-col h-full bg-[#0a0f1d] text-slate-100 p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-3 border-b border-cyan-900/40 pb-2">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
            Level 4 — Electrophysiology
          </span>
          <h4 className="text-sm font-bold text-white mt-1">
            Neuronal Action Potential & Voltage-Gated Ion Channels
          </h4>
        </div>
        <span className="text-[10px] text-amber-300 bg-amber-950/60 border border-amber-800/40 px-2 py-0.5 rounded">
          Biophysical Trace
        </span>
      </div>

      <div className="relative w-full aspect-[16/9] max-h-72 bg-gradient-to-b from-slate-950 to-slate-900 rounded-xl border border-cyan-900/50 p-2 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 800 420" className="w-full h-full">
          {/* Axis */}
          <line x1="80" y1="360" x2="750" y2="360" stroke="#475569" strokeWidth="2" />
          <line x1="80" y1="40" x2="80" y2="360" stroke="#475569" strokeWidth="2" />
          <text x="40" y="365" fill="#94a3b8" fontSize="10">-90 mV</text>
          <text x="40" y="295" fill="#94a3b8" fontSize="10">-70 mV</text>
          <text x="40" y="240" fill="#94a3b8" fontSize="10">-55 mV</text>
          <text x="40" y="80" fill="#94a3b8" fontSize="10">+35 mV</text>

          {/* Horizontal Reference Lines */}
          <line x1="80" y1="295" x2="750" y2="295" stroke="#334155" strokeDasharray="4 4" />
          <text x="680" y="290" fill="#64748b" fontSize="10">Resting (-70)</text>

          <line x1="80" y1="240" x2="750" y2="240" stroke="#eab308" strokeDasharray="4 4" />
          <text x="680" y="235" fill="#eab308" fontSize="10">Threshold (-55)</text>

          {/* Action Potential Curve */}
          <path
            d="M 80 295 L 200 295 Q 240 295 260 240 L 320 80 Q 340 70 360 120 L 440 340 Q 480 355 540 295 L 750 295"
            stroke="#38bdf8"
            strokeWidth="4"
            fill="none"
          />

          {/* Annotations */}
          <text x="230" y="150" fill="#38bdf8" fontSize="11" fontWeight="bold">Depolarization (Na+ Influx)</text>
          <text x="390" y="160" fill="#f43f5e" fontSize="11" fontWeight="bold">Repolarization (K+ Efflux)</text>
          <text x="450" y="375" fill="#a855f7" fontSize="10" fontWeight="bold">Afterhyperpolarization</text>
        </svg>
      </div>

      <div className="mt-3 p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
        <strong className="text-cyan-300">Phase Details:</strong> <strong>Resting</strong>: High K+ permeability via leak channels. <strong>Phase 0</strong>: Rapid opening of Nav1.2/1.6 m-gates. <strong>Inactivation</strong>: Cytoplasmic IFM loop plugs pore (Absolute Refractory Period). <strong>Repolarization</strong>: Delayed-rectifier Kv channels open.
      </div>
    </div>
  );

  // --------------------------------------------------------------------------
  // 4. Artery vs Vein Histological Comparison
  // --------------------------------------------------------------------------
  const renderArteryVeinDiagram = () => (
    <div className="flex flex-col h-full bg-[#0a0f1d] text-slate-100 p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-3 border-b border-cyan-900/40 pb-2">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
            Comparative Histology
          </span>
          <h4 className="text-sm font-bold text-white mt-1">
            Artery vs. Vein Cross-Sectional Architecture
          </h4>
        </div>
        <span className="text-[10px] text-amber-300 bg-amber-950/60 border border-amber-800/40 px-2 py-0.5 rounded">
          Histological Comparison
        </span>
      </div>

      <div className="relative w-full aspect-[16/9] max-h-72 bg-gradient-to-b from-slate-950 to-slate-900 rounded-xl border border-cyan-900/50 p-2 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 800 420" className="w-full h-full">
          {/* Artery */}
          <g transform="translate(180, 200)">
            {/* Tunica Externa */}
            <circle cx="0" cy="0" r="130" fill="#450a0a" stroke="#ef4444" strokeWidth="2" />
            {/* Tunica Media (Thick) */}
            <circle cx="0" cy="0" r="105" fill="#991b1b" stroke="#f87171" strokeWidth="3" />
            {/* Tunica Intima */}
            <circle cx="0" cy="0" r="50" fill="#0f172a" stroke="#fecaca" strokeWidth="2" />
            {/* Lumen */}
            <circle cx="0" cy="0" r="45" fill="#7f1d1d" />
            <text x="-35" y="5" fill="#ffffff" fontSize="12" fontWeight="bold">Lumen (Narrow)</text>
            <text x="-40" y="-145" fill="#f87171" fontSize="14" fontWeight="bold">SYSTEMIC ARTERY</text>
            <text x="-65" y="80" fill="#fca5a5" fontSize="10">Thick Muscular Tunica Media</text>
          </g>

          {/* Vein */}
          <g transform="translate(560, 200)">
            {/* Tunica Externa */}
            <ellipse cx="0" cy="0" rx="150" ry="120" fill="#082f49" stroke="#0ea5e9" strokeWidth="2" />
            {/* Tunica Media (Thin) */}
            <ellipse cx="0" cy="0" rx="135" ry="105" fill="#075985" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Tunica Intima */}
            <ellipse cx="0" cy="0" rx="110" ry="80" fill="#0f172a" stroke="#bae6fd" strokeWidth="2" />
            {/* Wide Lumen */}
            <ellipse cx="0" cy="0" rx="100" ry="70" fill="#1e3a5f" />
            {/* Pocket Valve */}
            <path d="M -50 -20 Q 0 10 0 50" stroke="#38bdf8" strokeWidth="3" fill="none" />
            <path d="M 50 -20 Q 0 10 0 50" stroke="#38bdf8" strokeWidth="3" fill="none" />
            <text x="-35" y="5" fill="#ffffff" fontSize="12" fontWeight="bold">Lumen (Wide)</text>
            <text x="-40" y="-145" fill="#38bdf8" fontSize="14" fontWeight="bold">SYSTEMIC VEIN</text>
            <text x="-50" y="35" fill="#7dd3fc" fontSize="10">Endothelial Pocket Valve</text>
          </g>
        </svg>
      </div>

      <div className="mt-3 p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
        <strong className="text-cyan-300">Key High-Yield Differences:</strong>
        <ul className="list-disc ml-5 mt-1 space-y-0.5">
          <li><strong>Arteries:</strong> Thick muscular tunica media; withstand high hydrostatic pressure (~120 mmHg); no valves (except aortic/pulmonary semilunar valves at base).</li>
          <li><strong>Veins:</strong> Thin tunica media, large compliant lumen; low pressure (~5-10 mmHg); contain semilunar pocket valves to prevent blood pooling.</li>
        </ul>
      </div>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      {renderDiagramContent()}
    </div>
  );
};
