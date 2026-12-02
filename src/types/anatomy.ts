export type SystemId = 
  | 'skeletal'
  | 'muscular'
  | 'cardiac'
  | 'sensory'
  | 'arterial'
  | 'venous'
  | 'nervous'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'lymphatic'
  | 'endocrine'
  | 'reproductive'
  | 'reproductive_male'
  | 'reproductive_female'
  | 'integumentary'
  | 'connective'
  | 'mammary';

export interface SystemInfo {
  id: SystemId;
  name: string;
  color: string;
  description: string;
  iconName: string;
  status?: 'complete' | 'partial';
}

export interface Part {
  id: string;
  name: string;
  conceptId: string;
  system: SystemId;
  /** Male binary-chunk offset fields (absent in female GLB model) */
  chunk?: number;
  positions?: number;
  normals?: number;
  indices?: number;
  vertexCount: number;
  indexCount: number;
  bounds: [[number, number, number], [number, number, number]];
  /** Female GLB node/mesh index fields */
  nodeIndex?: number;
  meshIndex?: number;
  nodeName?: string;
  sourceFile?: string;
  latinName?: string;
  description?: string;
  referenceUrl?: string;
  color?: string;
}

export interface Concept {
  id: string;
  name: string;
  elements: string[];
}

export interface AtlasChunk {
  url: string;
  bytes: number;
  gzip?: string;
  gzipBytes?: number;
}

export interface AtlasData {
  version: string;
  sex?: 'male' | 'female';
  source?: string;
  scope?: string;
  license?: string;
  attribution?: string;
  modelFile?: string;
  modelUrl?: string;
  modelUrls?: string[];
  skinModelUrl?: string;
  yOffset?: number;
  parts: Part[];
  concepts?: Concept[];
  chunks?: AtlasChunk[];
  triangles?: number;
}

export type CameraView = 'perspective' | 'front' | 'back' | 'side-left' | 'side-right' | 'top' | 'iso';

export type SkinOption = 'normal' | 'removed' | 'transparent';

export interface SceneState {
  explode: number; // 0 to 1
  opacity: number; // 0.0 to 1.0 (Skin Opacity)
  skinOption?: SkinOption; // 'normal' | 'removed' | 'transparent'
  visibleSystems: SystemId[];
  hiddenPartIds: Set<string>;
  selectedPartId: string | null;
  isolatedPartId: string | null;
  cameraView: CameraView;
  autoRotate: boolean;
  wireframe: boolean;
  reproductiveSex: 'male' | 'female';
  showFitDiagnostics?: boolean;
  cameraResetTrigger?: number; // Reactive counter to trigger full-body reframing
}

export interface ExtendedOrganInfo {
  id: string;
  scientificName: string;
  commonName: string;
  system: SystemId;
  location: string;
  primaryFunction: string;
  detailedDescription: string;
  clinicalNotes: string;
  neetKeyPoints: string[];
  relatedTopics: string[];
  attribution: string;
}

