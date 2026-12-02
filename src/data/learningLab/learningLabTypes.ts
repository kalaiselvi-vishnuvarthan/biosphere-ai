export type LearningLabModuleId = 'cardiovascular' | 'nervous';

export type BiologicalLevel = 'organ' | 'tissue' | 'cell' | 'organelle';

export interface LevelTransition {
  targetLevel: BiologicalLevel;
  targetStructureId: string;
  label: string;
  description?: string;
}

export interface ModelMetadata {
  modelName: string;
  biologicalLevel: BiologicalLevel;
  parentStructure?: string;
  childStructures?: string[];
  scientificDescription?: string;
  sourceUrl?: string;
  creator?: string;
  license?: string;
  attribution?: string;
  fileFormat?: string;
  modelFileLocation?: string;
}

export interface AnatomicalStructure {
  id: string;
  name: string;
  scientificName: string;
  category: string;
  system: LearningLabModuleId;
  biologicalLevel?: BiologicalLevel; // Defaults to 'organ' if undefined
  parentStructureId?: string;
  childStructureIds?: string[];
  levelTransitions?: LevelTransition[];
  modelMetadata?: ModelMetadata;
  location: string;
  description: string;
  anatomy: string;
  functionDescription: string;
  connections: string[];
  circulationRole?: string;
  neuralRole?: string;
  oxygenRich?: boolean;
  color: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  meshType: string;
  tags: string[];
}

export interface SimulationStage {
  id: string;
  title: string;
  description: string;
  durationMs: number;
  activeStructureIds: string[];
  cameraFocus?: [number, number, number];
  cameraPosition?: [number, number, number];
  bloodOxygenated?: boolean;
  electricalActive?: boolean;
  physiologicalMetrics?: {
    label: string;
    value: string;
    unit?: string;
  }[];
}

export interface SimulationDefinition {
  id: string;
  moduleId: LearningLabModuleId;
  title: string;
  shortDescription: string;
  fullDescription: string;
  stages: SimulationStage[];
  loop: boolean;
  defaultSpeed: number;
  educationalNotes: string[];
}

export interface LabAiCommand {
  action:
    | 'SELECT_STRUCTURE'
    | 'ISOLATE_STRUCTURE'
    | 'FOCUS_CAMERA'
    | 'SHOW_STRUCTURE'
    | 'HIDE_STRUCTURE'
    | 'START_SIMULATION'
    | 'PAUSE_SIMULATION'
    | 'RESTART_SIMULATION'
    | 'SELECT_SIMULATION_STAGE'
    | 'SELECT_LEVEL';
  targetId?: string;
  targetLevel?: BiologicalLevel;
  stageIndex?: number;
  position?: [number, number, number];
  target?: [number, number, number];
  reason?: string;
}

export interface LabProgressRecord {
  moduleId: LearningLabModuleId;
  completedSimulationIds: string[];
  exploredStructureIds: string[];
  bookmarkedStructureIds: string[];
  lastVisitedTimestamp: number;
}

