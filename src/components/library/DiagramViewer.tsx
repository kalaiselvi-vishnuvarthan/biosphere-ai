import React from 'react';
import type { DiagramItem } from '../../types/library';

interface DiagramViewerProps {
  diagram: DiagramItem;
}

export const DiagramViewer: React.FC<DiagramViewerProps> = ({ diagram }) => {
  return (
    <div className="bg-slate-950/80 border border-cyan-900/50 rounded-xl p-4 my-4 flex flex-col items-center">
      <h4 className="text-sm font-bold text-cyan-300 mb-1 tracking-wide">
        {diagram.title}
      </h4>
      <p className="text-xs text-slate-400 mb-3 text-center">
        {diagram.caption}
      </p>

      <div className="w-full max-w-lg h-56 bg-[#090d16] rounded-lg border border-slate-800 p-3 flex items-center justify-center relative overflow-hidden shadow-inner">
        {diagram.svgType === 'cell' && (
          <svg viewBox="0 0 400 200" className="w-full h-full">
            <rect x="20" y="20" width="360" height="160" rx="30" fill="none" stroke="#06b6d4" strokeWidth="3" strokeDasharray="6 4" />
            <text x="35" y="40" fill="#06b6d4" fontSize="10" fontFamily="sans-serif">Plasma Membrane</text>

            <circle cx="120" cy="100" r="45" fill="#1e1b4b" stroke="#818cf8" strokeWidth="2.5" />
            <circle cx="120" cy="100" r="18" fill="#4338ca" />
            <text x="100" y="104" fill="#ffffff" fontSize="9" fontWeight="bold">Nucleolus</text>

            <ellipse cx="250" cy="70" rx="35" ry="18" fill="#450a0a" stroke="#f87171" strokeWidth="2" />
            <path d="M 225 70 Q 235 60 250 70 T 275 70" stroke="#f87171" strokeWidth="1.5" fill="none" />
            <text x="230" y="74" fill="#fca5a5" fontSize="8">Mitochondrion</text>

            <path d="M 165 90 C 180 80 180 120 195 110" stroke="#a7f3d0" strokeWidth="4" fill="none" />
            <text x="180" y="130" fill="#6ee7b7" fontSize="8">Rough ER</text>

            <path d="M 290 120 Q 320 110 340 125 M 295 130 Q 320 120 345 135 M 300 140 Q 320 130 350 145" stroke="#fde047" strokeWidth="2.5" fill="none" />
            <text x="305" y="160" fill="#fde047" fontSize="8">Golgi Apparatus</text>
          </svg>
        )}

        {diagram.svgType === 'dna' && (
          <svg viewBox="0 0 400 200" className="w-full h-full">
            <path d="M 30 100 C 90 20 150 180 210 100 C 270 20 330 180 390 100" fill="none" stroke="#06b6d4" strokeWidth="3" />
            <path d="M 30 100 C 90 180 150 20 210 100 C 270 180 330 20 390 100" fill="none" stroke="#14b8a6" strokeWidth="3" />
            <line x1="90" y1="60" x2="90" y2="140" stroke="#eab308" strokeWidth="2" strokeDasharray="3 3" />
            <line x1="150" y1="140" x2="150" y2="60" stroke="#f43f5e" strokeWidth="2" strokeDasharray="3 3" />
            <line x1="210" y1="100" x2="210" y2="100" stroke="#3b82f6" strokeWidth="2" />
            <line x1="270" y1="60" x2="270" y2="140" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="3 3" />
            <text x="40" y="30" fill="#06b6d4" fontSize="10" fontWeight="bold">5' Strand</text>
            <text x="40" y="180" fill="#14b8a6" fontSize="10" fontWeight="bold">3' Strand</text>
            <text x="210" y="40" fill="#eab308" fontSize="9">A-T Base Pair</text>
            <text x="210" y="170" fill="#f43f5e" fontSize="9">G-C Base Pair</text>
          </svg>
        )}

        {diagram.svgType === 'heart' && (
          <svg viewBox="0 0 400 200" className="w-full h-full">
            <path d="M 200 40 C 130 10 90 80 120 140 C 150 180 200 195 200 195 C 200 195 250 180 280 140 C 310 80 270 10 200 40 Z" fill="#991b1b" stroke="#f43f5e" strokeWidth="3" />
            <line x1="200" y1="40" x2="200" y2="190" stroke="#0f172a" strokeWidth="4" />
            <text x="140" y="80" fill="#ffffff" fontSize="9" fontWeight="bold">Right Atrium</text>
            <text x="215" y="80" fill="#ffffff" fontSize="9" fontWeight="bold">Left Atrium</text>
            <text x="135" y="140" fill="#ffffff" fontSize="9" fontWeight="bold">Right Ventricle</text>
            <text x="215" y="140" fill="#ffffff" fontSize="9" fontWeight="bold">Left Ventricle</text>
          </svg>
        )}

        {diagram.svgType === 'photosynthesis' && (
          <svg viewBox="0 0 400 200" className="w-full h-full">
            <circle cx="50" cy="40" r="25" fill="#fde047" />
            <line x1="80" y1="50" x2="140" y2="80" stroke="#fde047" strokeWidth="2.5" strokeDasharray="4 2" />
            <path d="M 140 120 Q 220 30 320 100 Q 220 180 140 120 Z" fill="#15803d" stroke="#4ade80" strokeWidth="3" />
            <text x="180" y="100" fill="#ffffff" fontSize="11" fontWeight="bold">H2O + CO2 → C6H12O6 + O2</text>
            <text x="40" y="100" fill="#fde047" fontSize="9">Light Energy</text>
          </svg>
        )}

        {diagram.svgType !== 'cell' && diagram.svgType !== 'dna' && diagram.svgType !== 'heart' && diagram.svgType !== 'photosynthesis' && (
          <svg viewBox="0 0 400 200" className="w-full h-full">
            <rect x="50" y="30" width="300" height="140" rx="12" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
            <circle cx="200" cy="100" r="35" fill="#1e293b" stroke="#14b8a6" strokeWidth="2" />
            <text x="145" y="104" fill="#38bdf8" fontSize="11" fontWeight="bold">Scientific Diagram</text>
          </svg>
        )}
      </div>
    </div>
  );
};
