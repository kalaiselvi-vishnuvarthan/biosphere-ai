import React from 'react';
import { ResponsiveCanvas } from '../common/ResponsiveCanvas';
import { OrbitControls } from '@react-three/drei';
import {
  HeartPulse,
  Zap,
  ArrowRight,
  Sparkles,
  Play,
  ShieldCheck
} from 'lucide-react';
import { LEARNING_LAB_MODULES } from '../../data/learningLab/learningLabRegistry';
import type { LearningLabModuleId } from '../../data/learningLab/learningLabTypes';

interface LearningLabHubProps {
  onOpenModule: (moduleId: LearningLabModuleId) => void;
}

// Compact Rotating 3D Preview for Cardiovascular Card
const CardioPreview3D: React.FC = () => {
  return (
    <ResponsiveCanvas camera={{ position: [0, 0, 3.2], fov: 45 }}>
      <ambientLight intensity={0.7} />
      <pointLight position={[10, 10, 10]} intensity={1.2} color="#f43f5e" />
      <pointLight position={[-10, -10, -10]} intensity={0.6} color="#38bdf8" />

      {/* Simplified Heart Chamber Previews */}
      <group rotation={[0.2, 0.4, 0]}>
        {/* Left Ventricle Cone */}
        <mesh position={[-0.3, -0.2, 0]}>
          <coneGeometry args={[0.55, 1.1, 24]} />
          <meshStandardMaterial color="#dc2626" emissive="#991b1b" emissiveIntensity={0.3} roughness={0.3} />
        </mesh>
        {/* Right Ventricle Cylinder */}
        <mesh position={[0.3, -0.1, 0.1]}>
          <cylinderGeometry args={[0.4, 0.3, 0.8, 20]} />
          <meshStandardMaterial color="#2563eb" emissive="#1d4ed8" emissiveIntensity={0.3} roughness={0.3} />
        </mesh>
        {/* Atria Spheres */}
        <mesh position={[-0.35, 0.5, -0.1]}>
          <sphereGeometry args={[0.38, 20, 16]} />
          <meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[0.4, 0.45, 0.1]}>
          <sphereGeometry args={[0.42, 20, 16]} />
          <meshStandardMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={0.3} />
        </mesh>
        {/* Aortic Arch Torus */}
        <mesh position={[-0.05, 0.95, 0]} rotation={[0, 0, 0.4]}>
          <torusGeometry args={[0.45, 0.09, 16, 24, Math.PI]} />
          <meshStandardMaterial color="#e11d48" emissive="#be123c" emissiveIntensity={0.4} />
        </mesh>
      </group>

      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={2.5} />
    </ResponsiveCanvas>
  );
};

// Compact Rotating 3D Preview for Nervous System Card
const NervousPreview3D: React.FC = () => {
  return (
    <ResponsiveCanvas camera={{ position: [0, 0, 3.2], fov: 45 }}>
      <ambientLight intensity={0.7} />
      <pointLight position={[10, 10, 10]} intensity={1.2} color="#06b6d4" />
      <pointLight position={[-10, -10, -10]} intensity={0.6} color="#8b5cf6" />

      {/* Simplified Brain Lobes Preview */}
      <group rotation={[0.2, 0.4, 0]}>
        {/* Frontal Lobe */}
        <mesh position={[0, 0.4, 0.35]}>
          <sphereGeometry args={[0.55, 20, 16]} />
          <meshStandardMaterial color="#60a5fa" emissive="#2563eb" emissiveIntensity={0.3} roughness={0.3} />
        </mesh>
        {/* Parietal Lobe */}
        <mesh position={[0, 0.5, -0.25]}>
          <sphereGeometry args={[0.5, 20, 16]} />
          <meshStandardMaterial color="#818cf8" emissive="#4f46e5" emissiveIntensity={0.3} roughness={0.3} />
        </mesh>
        {/* Temporal Lobe */}
        <mesh position={[0, 0.05, 0.1]}>
          <sphereGeometry args={[0.42, 18, 14]} />
          <meshStandardMaterial color="#a78bfa" emissive="#7c3aed" emissiveIntensity={0.3} roughness={0.3} />
        </mesh>
        {/* Cerebellum */}
        <mesh position={[0, -0.35, -0.45]}>
          <sphereGeometry args={[0.42, 18, 14]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.3} />
        </mesh>
        {/* Brainstem & Spinal Cord */}
        <mesh position={[0, -0.7, -0.15]}>
          <cylinderGeometry args={[0.1, 0.08, 0.9, 16]} />
          <meshStandardMaterial color="#10b981" emissive="#059669" emissiveIntensity={0.3} />
        </mesh>
      </group>

      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={2.5} />
    </ResponsiveCanvas>
  );
};

export const LearningLabHub: React.FC<LearningLabHubProps> = ({ onOpenModule }) => {
  const cardioMeta = LEARNING_LAB_MODULES.cardiovascular;
  const nervousMeta = LEARNING_LAB_MODULES.nervous;

  return (
    <div className="min-h-full bg-[#050811] text-slate-100 p-4 sm:p-8 space-y-10 max-w-7xl mx-auto">
      {/* 1. Scientific Laboratory Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-xl shadow-cyan-950">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/80 font-bold">
                Interactive Biological Systems
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-teal-950 text-teal-300 border border-teal-800/80 font-bold">
                Gemini AI Enabled
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide mt-1">
              3D Learning <span className="text-cyan-400">Laboratory</span>
            </h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
          An independent high-fidelity 3D biological learning environment dedicated to understanding 
          <strong> HOW human biological systems function</strong> through interactive 3D models, continuous animations, 
          physiological simulations, and dedicated conversational Gemini AI explanations.
        </p>
      </div>

      {/* 2. Two Large Interactive Module Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Module 1: Blood Circulation System */}
        <div className="group rounded-3xl bg-gradient-to-b from-[#0c1324] to-[#070b16] border border-cyan-950/80 hover:border-rose-500/50 shadow-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between">
          <div>
            {/* 3D Preview Canvas Header */}
            <div className="h-64 sm:h-72 w-full relative bg-[#040711] overflow-hidden border-b border-slate-800/80">
              <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-800/60 text-[10px] font-mono text-rose-300 font-bold backdrop-blur-md">
                <HeartPulse className="w-3.5 h-3.5" />
                <span>MODULE 01 • 3D SIMULATION</span>
              </div>

              <div className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-700/80 text-[10px] font-mono text-slate-400 backdrop-blur-md">
                Interactive 3D Preview
              </div>

              <CardioPreview3D />
            </div>

            {/* Module Description Content */}
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-xl font-black text-white group-hover:text-rose-400 transition-colors">
                  {cardioMeta.title}
                </h3>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  {cardioMeta.subtitle}
                </p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {cardioMeta.description}
              </p>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {cardioMeta.keyCategories.map(cat => (
                  <span
                    key={cat}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-800"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              {/* Simulations List */}
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/60 space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-slate-400 font-bold flex items-center gap-1.5">
                  <Play className="w-3 h-3 text-rose-400" />
                  <span>5 Scientific Simulations Included:</span>
                </div>
                <ul className="text-[11px] text-slate-300 space-y-0.5 list-disc list-inside">
                  <li>Complete Connected Double Circulation Pathway</li>
                  <li>Heart Pumping Cycle (Atrial & Ventricular Systole)</li>
                  <li>Pulmonary Circuit & Alveolar Gas Exchange</li>
                  <li>Systemic Arterial Wave & Peripheral Perfusion</li>
                  <li>Capillary Microcirculation & Starling Forces</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Launch Button */}
          <div className="p-6 pt-0">
            <button
              onClick={() => onOpenModule('cardiovascular')}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-sm transition flex items-center justify-center gap-2 shadow-xl shadow-rose-950/50 group-hover:shadow-rose-600/30"
            >
              <span>Enter Blood Circulation Lab</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Module 2: Nervous System */}
        <div className="group rounded-3xl bg-gradient-to-b from-[#0c1324] to-[#070b16] border border-cyan-950/80 hover:border-cyan-500/50 shadow-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between">
          <div>
            {/* 3D Preview Canvas Header */}
            <div className="h-64 sm:h-72 w-full relative bg-[#040711] overflow-hidden border-b border-slate-800/80">
              <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-800/60 text-[10px] font-mono text-cyan-300 font-bold backdrop-blur-md">
                <Zap className="w-3.5 h-3.5" />
                <span>MODULE 02 • 3D SIMULATION</span>
              </div>

              <div className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-700/80 text-[10px] font-mono text-slate-400 backdrop-blur-md">
                Interactive 3D Preview
              </div>

              <NervousPreview3D />
            </div>

            {/* Module Description Content */}
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-xl font-black text-white group-hover:text-cyan-400 transition-colors">
                  {nervousMeta.title}
                </h3>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  {nervousMeta.subtitle}
                </p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {nervousMeta.description}
              </p>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {nervousMeta.keyCategories.map(cat => (
                  <span
                    key={cat}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-800"
                  >
                    {cat}
                  </span>
                ))}
              </div>

              {/* Simulations List */}
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/60 space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-slate-400 font-bold flex items-center gap-1.5">
                  <Play className="w-3 h-3 text-cyan-400" />
                  <span>6 Scientific Simulations Included:</span>
                </div>
                <ul className="text-[11px] text-slate-300 space-y-0.5 list-disc list-inside">
                  <li>Action Potential & Saltatory Conduction (10 Stages)</li>
                  <li>Sensory-to-Motor Reflex Arc (Patellar & Withdrawal)</li>
                  <li>Brain-to-Muscle Pyramidal Motor Pathway</li>
                  <li>Sympathetic "Fight-or-Flight" Adrenergic Cascade</li>
                  <li>Parasympathetic "Rest-and-Digest" Vagal Modulation</li>
                  <li>Inter-Hemispheric Corpus Callosum Communication</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Launch Button */}
          <div className="p-6 pt-0">
            <button
              onClick={() => onOpenModule('nervous')}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-bold text-sm transition flex items-center justify-center gap-2 shadow-xl shadow-cyan-950/50 group-hover:shadow-cyan-600/30"
            >
              <span>Enter Nervous System Lab</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Scientific Attribution & Licensing Card */}
      <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Approved Scientific Open Source 3D Model & Curricular Attributions</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-400">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/60">
            <div className="font-bold text-white mb-1">NIH 3D & OrganUI Heart Anatomy</div>
            <p className="text-[11px] leading-relaxed">
              Anatomical proportions referenced from the NIH 3D Heart Library (U.S. Public Domain) and OrganUI Open Architecture (MIT/CC-BY 4.0).
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/60">
            <div className="font-bold text-white mb-1">Z-Anatomy & Open Anatomy Atlas</div>
            <p className="text-[11px] leading-relaxed">
              Cerebral, spinal, and neuronal coordinates referenced from Z-Anatomy (CC BY-SA 4.0) and CognitionLab Open Anatomy Atlas (CC BY 4.0).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
