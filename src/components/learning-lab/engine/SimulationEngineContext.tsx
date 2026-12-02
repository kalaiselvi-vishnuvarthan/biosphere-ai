import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import type {
  LearningLabModuleId,
  BiologicalLevel,
  AnatomicalStructure,
  SimulationDefinition,
  SimulationStage,
  LabAiCommand
} from '../../../data/learningLab/learningLabTypes';
import {
  getStructuresForModule,
  getStructuresForModuleAndLevel,
  getSimulationsForModule,
  findStructureById
} from '../../../data/learningLab/learningLabRegistry';

export type CameraPreset = 'front' | 'back' | 'left' | 'right' | 'top' | 'reset';

export interface BreadcrumbItem {
  level: BiologicalLevel;
  label: string;
  structureId?: string;
}

export interface SimulationEngineState {
  activeModule: LearningLabModuleId;
  activeLevel: BiologicalLevel;
  structures: AnatomicalStructure[];
  structuresForActiveLevel: AnatomicalStructure[];
  breadcrumbs: BreadcrumbItem[];
  simulations: SimulationDefinition[];
  selectedStructure: AnatomicalStructure | null;
  isolatedStructureId: string | null;
  hiddenStructureIds: Set<string>;
  transparency: number;
  systemOpacity: number;
  explodedView: boolean;
  explodedProgress: number;
  sectionView: boolean;
  activeSimulation: SimulationDefinition;
  activeStageIndex: number;
  activeStage: SimulationStage | undefined;
  isPlaying: boolean;
  playbackSpeed: number;
  timelineProgress: number; // 0 to 100
  cameraCommand: {
    position?: [number, number, number];
    target?: [number, number, number];
    preset?: CameraPreset;
    timestamp: number;
  } | null;

  // Actions
  selectModule: (moduleId: LearningLabModuleId) => void;
  setActiveLevel: (level: BiologicalLevel) => void;
  transitionToLevel: (level: BiologicalLevel, targetStructureId?: string) => void;
  selectStructure: (structure: AnatomicalStructure | null) => void;
  isolateStructure: (structureId: string | null) => void;
  toggleHideStructure: (structureId: string) => void;
  restoreAllStructures: () => void;
  setTransparency: (val: number) => void;
  setSystemOpacity: (val: number) => void;
  resetSystemOpacity: () => void;
  setExplodedProgress: (val: number) => void;
  toggleExplodedView: () => void;
  resetExplodedView: () => void;
  toggleSectionView: () => void;
  selectSimulation: (simulationId: string) => void;
  selectStage: (stageIndex: number) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  restart: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  setSpeed: (speed: number) => void;
  seekProgress: (percent: number) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  executeAiCommand: (command: LabAiCommand) => boolean;
}

const SimulationEngineContext = createContext<SimulationEngineState | undefined>(undefined);

export const SimulationEngineProvider: React.FC<{
  initialModule?: LearningLabModuleId;
  children: React.ReactNode;
}> = ({ initialModule = 'cardiovascular', children }) => {
  const [activeModule, setActiveModule] = useState<LearningLabModuleId>(initialModule);
  const [activeLevel, setActiveLevelState] = useState<BiologicalLevel>('organ');

  const structures = getStructuresForModule(activeModule);
  const simulations = getSimulationsForModule(activeModule);

  const [selectedStructure, setSelectedStructure] = useState<AnatomicalStructure | null>(null);
  const [isolatedStructureId, setIsolatedStructureId] = useState<string | null>(null);
  const [hiddenStructureIds, setHiddenStructureIds] = useState<Set<string>>(new Set());
  const [transparency, setTransparencyState] = useState<number>(1.0);
  const [systemOpacity, setSystemOpacityState] = useState<number>(1.0);
  const [explodedView, setExplodedViewState] = useState<boolean>(false);
  const [explodedProgress, setExplodedProgressState] = useState<number>(0.0);
  const [sectionView, setSectionView] = useState<boolean>(false);

  const [activeSimulationId, setActiveSimulationId] = useState<string>(() => simulations[0]?.id || 'double_circulation');
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [timelineProgress, setTimelineProgress] = useState<number>(0);

  const [cameraCommand, setCameraCommand] = useState<{
    position?: [number, number, number];
    target?: [number, number, number];
    preset?: CameraPreset;
    timestamp: number;
  } | null>(null);

  // Active structures filtered for current biological level
  const structuresForActiveLevel = structures.filter(
    s => (s.biologicalLevel || 'organ') === activeLevel
  );

  // Breadcrumbs indicating current hierarchical location
  const breadcrumbs: BreadcrumbItem[] = React.useMemo(() => {
    const items: BreadcrumbItem[] = [
      {
        level: 'organ',
        label: activeModule === 'cardiovascular' ? 'Cardiovascular (Organ)' : 'Nervous System (Organ)',
        structureId: activeModule === 'cardiovascular' ? 'human_heart' : 'complete_brain'
      }
    ];

    if (activeLevel === 'tissue' || activeLevel === 'cell' || activeLevel === 'organelle') {
      const currentTissue =
        selectedStructure?.biologicalLevel === 'tissue'
          ? selectedStructure
          : structures.find(s => s.biologicalLevel === 'tissue');
      items.push({
        level: 'tissue',
        label: currentTissue ? currentTissue.name : 'Tissue Architecture',
        structureId: currentTissue?.id
      });
    }

    if (activeLevel === 'cell' || activeLevel === 'organelle') {
      const currentCell =
        selectedStructure?.biologicalLevel === 'cell'
          ? selectedStructure
          : structures.find(s => s.biologicalLevel === 'cell');
      items.push({
        level: 'cell',
        label: currentCell ? currentCell.name : 'Cellular Level',
        structureId: currentCell?.id
      });
    }

    if (activeLevel === 'organelle') {
      items.push({
        level: 'organelle',
        label: 'Intracellular Organelles',
        structureId: 'animal_cell_organelles'
      });
    }

    return items;
  }, [activeModule, activeLevel, selectedStructure, structures]);

  // Active simulation object
  const activeSimulation =
    simulations.find(s => s.id === activeSimulationId) || simulations[0];
  const activeStage = activeSimulation?.stages[activeStageIndex];

  // Keep stage duration timer
  const stageStartTimeRef = useRef<number>(Date.now());
  const elapsedInStageRef = useRef<number>(0);

  // Sync module switch
  const selectModule = useCallback((modId: LearningLabModuleId) => {
    setActiveModule(modId);
    setActiveLevelState('organ');
    const modSims = getSimulationsForModule(modId);
    const firstSim = modSims[0];
    if (firstSim) {
      setActiveSimulationId(firstSim.id);
      setActiveStageIndex(0);
      setTimelineProgress(0);
      setIsPlaying(true);
      stageStartTimeRef.current = Date.now();
      elapsedInStageRef.current = 0;
    }
    setSelectedStructure(null);
    setIsolatedStructureId(null);
    setHiddenStructureIds(new Set());
    setCameraCommand({ preset: 'reset', timestamp: Date.now() });
  }, []);

  const setActiveLevel = useCallback((lvl: BiologicalLevel) => {
    setActiveLevelState(lvl);
    setSelectedStructure(null);
    setIsolatedStructureId(null);
    setCameraCommand({ preset: 'reset', timestamp: Date.now() });
  }, []);

  const transitionToLevel = useCallback(
    (lvl: BiologicalLevel, targetStructureId?: string) => {
      setActiveLevelState(lvl);
      setIsolatedStructureId(null);

      if (targetStructureId) {
        const target = findStructureById(targetStructureId);
        if (target) {
          setSelectedStructure(target);
          setCameraCommand({
            position: target.cameraPosition,
            target: target.cameraTarget,
            timestamp: Date.now()
          });
          return;
        }
      }

      // Default selection for the level if no specific target
      const levelStructures = getStructuresForModuleAndLevel(activeModule, lvl);
      const defaultStructure = levelStructures[0];
      if (defaultStructure) {
        setSelectedStructure(defaultStructure);
        setCameraCommand({
          position: defaultStructure.cameraPosition,
          target: defaultStructure.cameraTarget,
          timestamp: Date.now()
        });
      } else {
        setSelectedStructure(null);
        setCameraCommand({ preset: 'reset', timestamp: Date.now() });
      }
    },
    [activeModule]
  );

  // Sync simulation selection
  const selectSimulation = useCallback((simId: string) => {
    setActiveSimulationId(simId);
    setActiveStageIndex(0);
    setTimelineProgress(0);
    setIsPlaying(true);
    stageStartTimeRef.current = Date.now();
    elapsedInStageRef.current = 0;
  }, []);

  const selectStage = useCallback((index: number) => {
    if (!activeSimulation) return;
    const bounded = Math.max(0, Math.min(index, activeSimulation.stages.length - 1));
    setActiveStageIndex(bounded);
    const pct = activeSimulation.stages.length > 1 ? (bounded / (activeSimulation.stages.length - 1)) * 100 : 0;
    setTimelineProgress(pct);
    stageStartTimeRef.current = Date.now();
    elapsedInStageRef.current = 0;

    const st = activeSimulation.stages[bounded];
    if (st?.cameraPosition && st?.cameraFocus) {
      setCameraCommand({
        position: st.cameraPosition,
        target: st.cameraFocus,
        timestamp: Date.now()
      });
    }
  }, [activeSimulation]);

  const play = useCallback(() => {
    setIsPlaying(true);
    stageStartTimeRef.current = Date.now() - elapsedInStageRef.current;
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
    elapsedInStageRef.current = Date.now() - stageStartTimeRef.current;
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying(prev => {
      if (prev) {
        elapsedInStageRef.current = Date.now() - stageStartTimeRef.current;
        return false;
      } else {
        stageStartTimeRef.current = Date.now() - elapsedInStageRef.current;
        return true;
      }
    });
  }, []);

  const restart = useCallback(() => {
    selectStage(0);
    setIsPlaying(true);
  }, [selectStage]);

  const stepForward = useCallback(() => {
    if (!activeSimulation) return;
    const nextIdx = (activeStageIndex + 1) % activeSimulation.stages.length;
    selectStage(nextIdx);
  }, [activeSimulation, activeStageIndex, selectStage]);

  const stepBackward = useCallback(() => {
    if (!activeSimulation) return;
    const prevIdx = (activeStageIndex - 1 + activeSimulation.stages.length) % activeSimulation.stages.length;
    selectStage(prevIdx);
  }, [activeSimulation, activeStageIndex, selectStage]);

  const setSpeed = useCallback((speed: number) => {
    setPlaybackSpeed(speed);
  }, []);

  const seekProgress = useCallback((percent: number) => {
    if (!activeSimulation || activeSimulation.stages.length === 0) return;
    const total = activeSimulation.stages.length;
    const targetIdx = Math.min(Math.floor((percent / 100) * total), total - 1);
    selectStage(targetIdx);
  }, [activeSimulation, selectStage]);

  // Simulation tick loop
  useEffect(() => {
    if (!isPlaying || !activeStage) return;

    const duration = activeStage.durationMs / playbackSpeed;
    const intervalMs = 50;

    const timer = setInterval(() => {
      const now = Date.now();
      const elapsed = now - stageStartTimeRef.current;
      const progressInStage = Math.min(elapsed / duration, 1.0);

      const totalStages = activeSimulation.stages.length;
      if (totalStages > 1) {
        const stageSpan = 100 / totalStages;
        const currentPct = activeStageIndex * stageSpan + progressInStage * stageSpan;
        setTimelineProgress(Math.min(currentPct, 100));
      }

      if (elapsed >= duration) {
        // Advance to next stage or loop
        if (activeStageIndex < totalStages - 1) {
          selectStage(activeStageIndex + 1);
        } else if (activeSimulation.loop) {
          selectStage(0);
        } else {
          setIsPlaying(false);
        }
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, activeStage, activeStageIndex, activeSimulation, playbackSpeed, selectStage]);

  const selectStructure = useCallback((structure: AnatomicalStructure | null) => {
    setSelectedStructure(structure);
    if (structure) {
      if (structure.biologicalLevel && structure.biologicalLevel !== activeLevel) {
        setActiveLevelState(structure.biologicalLevel);
      }
      setCameraCommand({
        position: structure.cameraPosition,
        target: structure.cameraTarget,
        timestamp: Date.now()
      });
    }
  }, [activeLevel]);

  const isolateStructure = useCallback((structureId: string | null) => {
    setIsolatedStructureId(prev => (prev === structureId ? null : structureId));
    if (structureId) {
      const s = findStructureById(structureId);
      if (s) {
        setSelectedStructure(s);
        if (s.biologicalLevel && s.biologicalLevel !== activeLevel) {
          setActiveLevelState(s.biologicalLevel);
        }
        setCameraCommand({
          position: s.cameraPosition,
          target: s.cameraTarget,
          timestamp: Date.now()
        });
      }
    }
  }, [activeLevel]);

  const toggleHideStructure = useCallback((structureId: string) => {
    setHiddenStructureIds(prev => {
      const next = new Set(prev);
      if (next.has(structureId)) {
        next.delete(structureId);
      } else {
        next.add(structureId);
      }
      return next;
    });
  }, []);

  const restoreAllStructures = useCallback(() => {
    setIsolatedStructureId(null);
    setHiddenStructureIds(new Set());
    setTransparencyState(1.0);
    setSystemOpacityState(1.0);
    setExplodedViewState(false);
    setExplodedProgressState(0.0);
    setSectionView(false);
  }, []);

  const setTransparency = useCallback((val: number) => {
    setTransparencyState(Math.max(0.1, Math.min(val, 1.0)));
  }, []);

  const setSystemOpacity = useCallback((val: number) => {
    setSystemOpacityState(Math.max(0.0, Math.min(val, 1.0)));
  }, []);

  const resetSystemOpacity = useCallback(() => {
    setSystemOpacityState(1.0);
  }, []);

  const setExplodedProgress = useCallback((val: number) => {
    const clamped = Math.max(0.0, Math.min(val, 1.0));
    setExplodedProgressState(clamped);
    setExplodedViewState(clamped > 0.02);
  }, []);

  const toggleExplodedView = useCallback(() => {
    setExplodedViewState(prev => {
      const next = !prev;
      setExplodedProgressState(next ? 1.0 : 0.0);
      return next;
    });
  }, []);

  const resetExplodedView = useCallback(() => {
    setExplodedViewState(false);
    setExplodedProgressState(0.0);
  }, []);

  const toggleSectionView = useCallback(() => {
    setSectionView(prev => !prev);
  }, []);

  const setCameraPreset = useCallback((preset: CameraPreset) => {
    setCameraCommand({ preset, timestamp: Date.now() });
  }, []);

  // AI Command Execution Validator & Dispatcher
  const executeAiCommand = useCallback((cmd: LabAiCommand): boolean => {
    if (!cmd || !cmd.action) return false;

    switch (cmd.action) {
      case 'SELECT_LEVEL':
        if (cmd.targetLevel) {
          transitionToLevel(cmd.targetLevel, cmd.targetId);
          return true;
        }
        return false;

      case 'SELECT_STRUCTURE':
        if (cmd.targetId) {
          const s = findStructureById(cmd.targetId);
          if (s) {
            selectStructure(s);
            return true;
          }
        }
        return false;

      case 'ISOLATE_STRUCTURE':
        if (cmd.targetId) {
          isolateStructure(cmd.targetId);
          return true;
        }
        return false;

      case 'FOCUS_CAMERA':
        if (cmd.position && cmd.target) {
          setCameraCommand({
            position: cmd.position,
            target: cmd.target,
            timestamp: Date.now()
          });
          return true;
        }
        return false;

      case 'HIDE_STRUCTURE':
        if (cmd.targetId) {
          toggleHideStructure(cmd.targetId);
          return true;
        }
        return false;

      case 'SHOW_STRUCTURE':
        if (cmd.targetId) {
          setHiddenStructureIds(prev => {
            const next = new Set(prev);
            next.delete(cmd.targetId!);
            return next;
          });
          return true;
        }
        return false;

      case 'START_SIMULATION':
        play();
        return true;

      case 'PAUSE_SIMULATION':
        pause();
        return true;

      case 'RESTART_SIMULATION':
        restart();
        return true;

      case 'SELECT_SIMULATION_STAGE':
        if (typeof cmd.stageIndex === 'number') {
          selectStage(cmd.stageIndex);
          return true;
        }
        return false;

      default:
        return false;
    }
  }, [selectStructure, isolateStructure, toggleHideStructure, play, pause, restart, selectStage, transitionToLevel]);

  return (
    <SimulationEngineContext.Provider
      value={{
        activeModule,
        activeLevel,
        structures,
        structuresForActiveLevel,
        breadcrumbs,
        simulations,
        selectedStructure,
        isolatedStructureId,
        hiddenStructureIds,
        transparency,
        systemOpacity,
        explodedView,
        explodedProgress,
        sectionView,
        activeSimulation,
        activeStageIndex,
        activeStage,
        isPlaying,
        playbackSpeed,
        timelineProgress,
        cameraCommand,
        selectModule,
        setActiveLevel,
        transitionToLevel,
        selectStructure,
        isolateStructure,
        toggleHideStructure,
        restoreAllStructures,
        setTransparency,
        setSystemOpacity,
        resetSystemOpacity,
        setExplodedProgress,
        toggleExplodedView,
        resetExplodedView,
        toggleSectionView,
        selectSimulation,
        selectStage,
        play,
        pause,
        togglePlay,
        restart,
        stepForward,
        stepBackward,
        setSpeed,
        seekProgress,
        setCameraPreset,
        executeAiCommand
      }}
    >
      {children}
    </SimulationEngineContext.Provider>
  );
};

export const useSimulationEngine = (): SimulationEngineState => {
  const context = useContext(SimulationEngineContext);
  if (!context) {
    throw new Error('useSimulationEngine must be used within a SimulationEngineProvider');
  }
  return context;
};
