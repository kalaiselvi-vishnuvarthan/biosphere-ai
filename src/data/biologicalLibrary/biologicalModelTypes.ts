/**
 * BioSphere AI — 3D Biological Model Library Types
 * 
 * Defines the expandable data contracts for:
 * - 3D Biological Models (Organs, Tissues, Cells, Organelles, Molecules)
 * - Anatomical & Cytological Structures
 * - Exploded View Displacement Vectors
 * - System Opacity State
 * - Organ -> Tissue -> Cell Biological Hierarchy
 */

export type BiologicalCategory = 'Organ' | 'Tissue' | 'Cell' | 'Organelle' | 'Molecule';

export type ModelIntegrationStatus = 'integrated' | 'awaiting_integration';

export type BiologicalHierarchyLevel = 'organ' | 'tissue' | 'cell';

export interface HierarchyLevelInfo {
  level: BiologicalHierarchyLevel;
  name: string;
  scientificName: string;
  category: BiologicalCategory;
  summary: string;
  keyFeatures: string[];
  physiologicalRole: string;
  highYieldExamNote?: string;
}

export interface BiologicalStructure {
  id: string;
  name: string;
  scientificName: string;
  category: string;
  description: string;
  function: string;
  clinicalNotes: string;
  meshName: string;
  color: string;
  defaultPosition?: [number, number, number];
  explodedOffset: [number, number, number];
  hierarchyLevel: BiologicalHierarchyLevel;
  oxygenation?: 'oxygenated' | 'deoxygenated' | 'mixed' | 'not_applicable';
  circulationLoop?: 'pulmonary' | 'systemic' | 'coronary' | 'general';
}

export interface ModelAttribution {
  source: string;
  creator: string;
  license: string;
  licenseUrl: string;
  originalUrl: string;
  downloadUrl?: string;
  notes: string;
}

export interface BiologicalModelEntry {
  id: string; // e.g. BIO-001, BIO-002, etc.
  name: string;
  scientificName: string;
  category: BiologicalCategory;
  status: ModelIntegrationStatus;
  description: string;
  keyStructures: string[];
  thumbnailUrl?: string;
  assetPath?: string;
  fileFormat?: 'glb' | 'gltf';
  meshCount?: number;
  supportsExplodedView: boolean;
  supportsSystemOpacity: boolean;
  supportsHierarchy: boolean;
  attribution: ModelAttribution;
  hierarchy?: {
    organ?: HierarchyLevelInfo;
    tissue?: HierarchyLevelInfo;
    cell?: HierarchyLevelInfo;
  };
  structures?: BiologicalStructure[];
}
