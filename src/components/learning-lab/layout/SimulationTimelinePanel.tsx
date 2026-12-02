import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Activity,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useSimulationEngine } from '../engine/SimulationEngineContext';

interface SimulationTimelinePanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const SimulationTimelinePanel: React.FC<SimulationTimelinePanelProps> = ({
  isOpen,
  onToggle
}) => {
  const {
    activeSimulation,
    activeStageIndex,
    activeStage,
    isPlaying,
    playbackSpeed,
    togglePlay,
    restart,
    stepForward,
    stepBackward,
    setSpeed,
    selectStage
  } = useSimulationEngine();

  const totalStages = activeSimulation?.stages.length || 1;

  if (!isOpen) {
    return (
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20">
        <button
          onClick={onToggle}
          className="px-4 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-cyan-900/50 text-cyan-300 text-xs font-bold shadow-2xl backdrop-blur-md transition flex items-center gap-2"
        >
          <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>Timeline: {activeStage?.title || 'Biological Simulation'}</span>
          <ChevronUp className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    );
  }

  return (
    <div className="h-32 sm:h-36 bg-[#070b16]/95 border-t border-cyan-950/70 p-2.5 sm:p-3 flex flex-col justify-between z-20 backdrop-blur-md shrink-0 shadow-2xl">
      {/* Top row: Stage Title & Collapse Button */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 truncate">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 font-bold shrink-0">
            Stage {activeStageIndex + 1} of {totalStages}
          </span>
          <h4 className="text-xs sm:text-sm font-extrabold text-white truncate">
            {activeStage?.title}
          </h4>
        </div>

        {/* Live Physiological Metrics Chips */}
        <div className="hidden md:flex items-center gap-2">
          {activeStage?.physiologicalMetrics?.map((metric, idx) => (
            <div
              key={idx}
              className="px-2 py-0.5 rounded-md bg-slate-900/80 border border-slate-800 text-[10px] font-mono flex items-center gap-1"
            >
              <span className="text-slate-400">{metric.label}:</span>
              <span className="text-cyan-300 font-bold">
                {metric.value} {metric.unit || ''}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={onToggle}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition shrink-0"
          title="Minimize Timeline"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Stage Biological Explanation Description */}
      <p className="text-[11px] sm:text-xs text-slate-300 line-clamp-1 sm:line-clamp-2 leading-relaxed px-1">
        {activeStage?.description}
      </p>

      {/* Scrubbable Stage Segments Bar */}
      <div className="grid gap-1.5 w-full" style={{ gridTemplateColumns: `repeat(${totalStages}, minmax(0, 1fr))` }}>
        {activeSimulation?.stages.map((st, idx) => {
          const isCurrent = idx === activeStageIndex;
          const isPassed = idx < activeStageIndex;

          return (
            <button
              key={st.id}
              onClick={() => selectStage(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                isCurrent
                  ? 'bg-gradient-to-r from-cyan-400 to-teal-300 shadow-md shadow-cyan-400/50 scale-y-125'
                  : isPassed
                  ? 'bg-cyan-700/60 hover:bg-cyan-600/80'
                  : 'bg-slate-800 hover:bg-slate-700'
              }`}
              title={st.title}
            />
          );
        })}
      </div>

      {/* Playback Controls Toolbar */}
      <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-800/60">
        {/* Play / Pause / Step Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={restart}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition"
            title="Restart Simulation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={stepBackward}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition"
            title="Previous Stage"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={togglePlay}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 font-bold hover:shadow-lg hover:shadow-cyan-500/25 transition flex items-center gap-1.5 text-xs"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            onClick={stepForward}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition"
            title="Next Stage"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono uppercase text-slate-400 hidden sm:inline">
            Speed:
          </span>
          <div className="flex items-center bg-slate-950/80 rounded-lg border border-slate-800 p-0.5 text-[10px] font-mono">
            {[0.25, 0.5, 1.0, 1.5, 2.0].map(s => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-1.5 sm:px-2 py-0.5 rounded transition ${
                  playbackSpeed === s
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
