import React, { useState } from 'react';
import type { NavRoute } from '../layout/Sidebar';
import {
  Box,
  Dna,
  FlaskConical,
  ArrowRight,
  Send,
  Search,
  Heart,
  Brain,
  Zap,
  Activity
} from 'lucide-react';

interface DashboardHomeProps {
  onNavigate: (route: NavRoute, payload?: any) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ onNavigate }) => {
  const [questionInput, setQuestionInput] = useState('');

  const suggestedQuestions = [
    'How does the heart regulate blood flow?',
    'How does insulin lower blood glucose?',
    'How does a neuron transmit a signal?',
    'How do nephrons maintain osmolarity in the loop of Henle?',
  ];

  const handleAskQuestion = (prompt: string) => {
    if (!prompt.trim()) return;
    onNavigate('3d-ai', { prompt });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAskQuestion(questionInput);
  };

  const featuredModels = [
    {
      id: 'BIO-001',
      name: 'Human Heart',
      category: 'Organ',
      icon: <Heart className="w-4 h-4 text-rose-400" />,
      detail: '4 Chambers & Conduction'
    },
    {
      id: 'BIO-002',
      name: 'Multipolar Neuron',
      category: 'Cell',
      icon: <Zap className="w-4 h-4 text-amber-400" />,
      detail: 'Soma, Axon & Synapses'
    },
    {
      id: 'BIO-005',
      name: 'Human Brain',
      category: 'Organ',
      icon: <Brain className="w-4 h-4 text-sky-400" />,
      detail: 'Cerebrum & Brainstem'
    },
    {
      id: 'BIO-008',
      name: 'Respiratory Lungs',
      category: 'Organ',
      icon: <Activity className="w-4 h-4 text-[#20D5C2]" />,
      detail: 'Bronchial Tree & Alveoli'
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10 text-slate-100">
      {/* =========================================================================
          AREA 1: RESTRAINED WELCOME & SCIENTIFIC IDENTITY
         ========================================================================= */}
      <section className="space-y-3">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#101B2B] border border-white/[0.08] text-xs font-mono text-[#A5B4C7]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#20D5C2]" />
          <span>BioSphere AI · Scientific Learning Platform</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Explore the human body.
        </h1>

        <p className="text-base text-[#A5B4C7] max-w-2xl leading-relaxed">
          Understand the mechanisms behind life, from organs to molecules. Connect biology explanations with synchronized 3D visualization and curriculum-grounded intelligence.
        </p>
      </section>

      {/* =========================================================================
          AREA 2: PRIMARY AI QUESTION COMPOSER (FOCAL POINT)
         ========================================================================= */}
      <section className="surface-solid-secondary rounded-2xl p-5 sm:p-6 border border-white/[0.09] shadow-xl space-y-4">
        <form onSubmit={handleFormSubmit} className="relative">
          <div className="flex items-center bg-[#070B14] rounded-xl border border-white/[0.12] focus-within:border-[#20D5C2]/70 focus-within:ring-1 focus-within:ring-[#20D5C2]/40 p-1.5 transition">
            <Search className="w-4 h-4 text-[#71839A] ml-3 shrink-0" />
            <input
              type="text"
              placeholder="Ask anything about human biology..."
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              className="w-full bg-transparent px-3 py-2 text-sm text-white placeholder-[#71839A] focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#20D5C2] hover:bg-[#1bbba9] text-[#070B14] font-semibold text-xs rounded-lg flex items-center gap-1.5 transition shrink-0 cursor-pointer"
            >
              <span>Ask AI</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Suggested Biology Prompts */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-mono text-[#71839A] uppercase tracking-wider">
            Suggested:
          </span>
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleAskQuestion(q)}
              className="px-2.5 py-1 rounded-lg bg-[#101B2B] hover:bg-[#152337] text-xs text-[#A5B4C7] hover:text-white border border-white/[0.06] hover:border-white/[0.12] transition text-left cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </section>

      {/* =========================================================================
          AREA 3: THREE DISTINCT LEARNING MODES (PURPOSE-DRIVEN)
         ========================================================================= */}
      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#71839A] font-mono">
            Visualisation Workspaces
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Workspace 1: 3D + AI Integrated Workspace */}
          <div
            onClick={() => onNavigate('3d-ai')}
            className="surface-solid-secondary hover:bg-[#101B2B] rounded-2xl p-6 transition-all duration-150 cursor-pointer border border-white/[0.08] hover:border-[#20D5C2]/40 flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#101B2B] border border-white/[0.10] flex items-center justify-center text-[#20D5C2] group-hover:border-[#20D5C2]/40 transition">
                <Box className="w-5 h-5" />
              </div>

              <div>
                <span className="text-[10px] font-mono font-semibold text-[#20D5C2] uppercase tracking-wider">
                  Interactive 3D &amp; AI
                </span>
                <h3 className="text-base font-bold text-white mt-1">
                  3D + AI Workspace
                </h3>
              </div>

              <p className="text-xs text-[#A5B4C7] leading-relaxed">
                Immersive 3D anatomical visualization spanning Whole Body &rarr; Systems &rarr; Organs &rarr; Molecules, synchronized with Gemini AI.
              </p>
            </div>

            <div className="text-xs text-[#20D5C2] font-medium flex items-center gap-1 pt-4 mt-4 border-t border-white/[0.06]">
              <span>Launch 3D + AI Workspace</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </div>

          {/* Workspace 2: Dedicated 3D Anatomy Explorer */}
          <div
            onClick={() => onNavigate('3d-only')}
            className="surface-solid-secondary hover:bg-[#101B2B] rounded-2xl p-6 transition-all duration-150 cursor-pointer border border-white/[0.08] hover:border-white/[0.14] flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#101B2B] border border-white/[0.10] flex items-center justify-center text-sky-400 group-hover:border-sky-500/30 transition">
                <Dna className="w-5 h-5" />
              </div>

              <div>
                <span className="text-[10px] font-mono font-semibold text-sky-400 uppercase tracking-wider">
                  Full-Screen Atlas
                </span>
                <h3 className="text-base font-bold text-white mt-1">
                  3D Anatomy Explorer
                </h3>
              </div>

              <p className="text-xs text-[#A5B4C7] leading-relaxed">
                Explore interactive 3D human anatomical systems, inspect individual organs, and adjust skin, skeleton, and layer visibility.
              </p>
            </div>

            <div className="text-xs text-sky-400 font-medium flex items-center gap-1 pt-4 mt-4 border-t border-white/[0.06]">
              <span>Open Anatomy Explorer</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </div>

          {/* Workspace 3: 3D Model Library */}
          <div
            onClick={() => onNavigate('learning-lab')}
            className="surface-solid-secondary hover:bg-[#101B2B] rounded-2xl p-6 transition-all duration-150 cursor-pointer border border-white/[0.08] hover:border-white/[0.14] flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#101B2B] border border-white/[0.10] flex items-center justify-center text-teal-400 group-hover:border-teal-500/30 transition">
                <FlaskConical className="w-5 h-5" />
              </div>

              <div>
                <span className="text-[10px] font-mono font-semibold text-teal-400 uppercase tracking-wider">
                  Cellular &amp; Molecular Models
                </span>
                <h3 className="text-base font-bold text-white mt-1">
                  3D Model Library
                </h3>
              </div>

              <p className="text-xs text-[#A5B4C7] leading-relaxed">
                Examine verified multi-scale biological 3D models including neurons, organelles, circulatory vessels, and cellular structures.
              </p>
            </div>

            <div className="text-xs text-teal-400 font-medium flex items-center gap-1 pt-4 mt-4 border-t border-white/[0.06]">
              <span>Browse 3D Models</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          AREA 4: FEATURED 3D MODELS
         ========================================================================= */}
      <section className="grid grid-cols-1 gap-6">
        {/* Interactive 3D Model Library */}
        <div className="surface-solid-secondary rounded-2xl p-6 border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <h3 className="font-bold text-white text-sm">
                Interactive 3D Model Library
              </h3>
              <p className="text-xs text-[#71839A]">Verified high-fidelity anatomical models</p>
            </div>
            <button
              onClick={() => onNavigate('learning-lab')}
              className="text-xs text-[#20D5C2] hover:underline font-medium flex items-center gap-1"
            >
              <span>View All Models</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {featuredModels.map((m) => (
              <div
                key={m.id}
                onClick={() => onNavigate('learning-lab')}
                className="surface-solid-elevated hover:bg-[#152337] p-3.5 rounded-xl border border-white/[0.06] hover:border-white/[0.12] transition cursor-pointer flex flex-col justify-between gap-3 group"
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-lg bg-[#070B14] border border-white/[0.08]">
                    {m.icon}
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#070B14] text-[#A5B4C7] border border-white/[0.06]">
                    {m.id}
                  </span>
                </div>

                <div>
                  <h4 className="font-semibold text-white text-xs group-hover:text-[#20D5C2] transition">
                    {m.name}
                  </h4>
                  <p className="text-[11px] text-[#71839A]">{m.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
