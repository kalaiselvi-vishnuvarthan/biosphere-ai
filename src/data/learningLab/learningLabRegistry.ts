import type { LearningLabModuleId, AnatomicalStructure, SimulationDefinition } from './learningLabTypes';
import { CARDIOVASCULAR_STRUCTURES, CARDIOVASCULAR_SIMULATIONS } from './cardiovascularData';
import { NERVOUS_SYSTEM_STRUCTURES, NERVOUS_SYSTEM_SIMULATIONS } from './nervousSystemData';

export interface LearningLabModuleMetadata {
  id: LearningLabModuleId;
  title: string;
  subtitle: string;
  badge: string;
  accentColor: string;
  glowColor: string;
  iconName: string;
  description: string;
  structureCount: number;
  simulationCount: number;
  keyCategories: string[];
  scientificAttribution: {
    source: string;
    organization: string;
    license: string;
    url: string;
    notes: string;
  }[];
}

export const LEARNING_LAB_MODULES: Record<LearningLabModuleId, LearningLabModuleMetadata> = {
  cardiovascular: {
    id: 'cardiovascular',
    title: 'Blood Circulation System',
    subtitle: 'Cardiovascular Electromechanics & Hemodynamics',
    badge: '3D Simulation Lab',
    accentColor: '#f43f5e',
    glowColor: 'rgba(244, 63, 94, 0.4)',
    iconName: 'HeartPulse',
    description: 'Explore the 4 cardiac chambers, 4 heart valves, the aorta, systemic arterial tree, vena cava, venous network, capillary beds, and blood cells. Experience continuous animated double circulation with synchronized heartbeats and oxygen shifts.',
    structureCount: CARDIOVASCULAR_STRUCTURES.length,
    simulationCount: CARDIOVASCULAR_SIMULATIONS.length,
    keyCategories: [
      'Heart Chambers',
      'Heart Wall',
      'Cardiac Valves',
      'Major Arteries',
      'Major Veins',
      'Microcirculation',
      'Cardiac Tissues',
      'Vascular Tissues',
      'Blood Cells',
      'Circulation-Related Cells'
    ],
    scientificAttribution: [
      {
        source: 'NIH 3D Heart & Cardiovascular Anatomical Library',
        organization: 'National Institutes of Health (NIH)',
        license: 'Public Domain / Open Scientific Education (U.S. Government Work)',
        url: 'https://3d.nih.gov/',
        notes: 'Anatomical references for heart chamber geometry, ventricular myocardium proportions, and aortic outflow tracts.'
      },
      {
        source: 'OrganUI Heart 3D Interactive Open Architecture',
        organization: 'OrganUI Community / SNUC CognitionLab',
        license: 'MIT / CC-BY 4.0',
        url: 'https://github.com/organui/heart-3d',
        notes: 'Open structural morphology for atrioventricular valve dynamics and myocardial surface coordinates.'
      },
      {
        source: 'Guyton and Hall Textbook of Medical Physiology (14th Ed.)',
        organization: 'Elsevier Health Sciences',
        license: 'Curricular Reference Standard',
        url: 'https://www.elsevier.com/',
        notes: 'Cardiovascular cycle timing (0.8s), ventricular pressures (120/80 vs 25/8 mmHg), and Starling capillary forces.'
      }
    ]
  },
  nervous: {
    id: 'nervous',
    title: 'Nervous System & Neural Circuits',
    subtitle: 'Neuroanatomy, Action Potentials & Synaptic Transmission',
    badge: '3D Simulation Lab',
    accentColor: '#06b6d4',
    glowColor: 'rgba(6, 182, 212, 0.4)',
    iconName: 'Zap',
    description: 'Investigate the cerebrum, 4 lobes, cerebellum, brainstem, spinal cord regions with cross-sectional grey/white matter, cranial/spinal nerves, and an enlarged multipolar neuron with real-time saltatory conduction and synaptic exocytosis.',
    structureCount: NERVOUS_SYSTEM_STRUCTURES.length,
    simulationCount: NERVOUS_SYSTEM_SIMULATIONS.length,
    keyCategories: [
      'Brain Regions',
      'Deep Brain & Limbic',
      'Spinal Cord',
      'Peripheral Nerves',
      'Neural Tissues',
      'Neurons',
      'Neuroglia',
      'Neuron Anatomy',
      'Cellular Organelles'
    ],
    scientificAttribution: [
      {
        source: 'Z-Anatomy Open Source Human Anatomy Atlas',
        organization: 'Z-Anatomy Community',
        license: 'Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)',
        url: 'https://z-anatomy-community.github.io/',
        notes: 'Morphological coordinates for cerebral gyri, lobes, brainstem divisions, and spinal root branches.'
      },
      {
        source: 'Open Anatomy Atlas & SNUC Neural Mapping Project',
        organization: 'CognitionLab SNUC',
        license: 'Creative Commons Attribution 4.0 (CC BY 4.0)',
        url: 'https://github.com/CognitionLabSNUC/open-anatomy-atlas',
        notes: 'Reference pathways for corticospinal tract, spinal reflex arcs, and autonomic sympathetic chains.'
      },
      {
        source: 'Kandel Principles of Neural Science (6th Ed.)',
        organization: 'McGraw-Hill Education',
        license: 'Curricular Reference Standard',
        url: 'https://www.mheducation.com/',
        notes: 'Electrophysiological parameters for resting potential (-70 mV), threshold (-55 mV), saltatory velocity (120 m/s), and synaptic vesicle fusion.'
      }
    ]
  }
};

export function getStructuresForModule(moduleId: LearningLabModuleId): AnatomicalStructure[] {
  return moduleId === 'cardiovascular' ? CARDIOVASCULAR_STRUCTURES : NERVOUS_SYSTEM_STRUCTURES;
}

export function getStructuresForModuleAndLevel(
  moduleId: LearningLabModuleId,
  level: import('./learningLabTypes').BiologicalLevel
): AnatomicalStructure[] {
  const all = getStructuresForModule(moduleId);
  return all.filter(s => (s.biologicalLevel || 'organ') === level);
}

export function getSimulationsForModule(moduleId: LearningLabModuleId): SimulationDefinition[] {
  return moduleId === 'cardiovascular' ? CARDIOVASCULAR_SIMULATIONS : NERVOUS_SYSTEM_SIMULATIONS;
}

export function findStructureById(structureId: string): AnatomicalStructure | undefined {
  return (
    CARDIOVASCULAR_STRUCTURES.find(s => s.id === structureId) ||
    NERVOUS_SYSTEM_STRUCTURES.find(s => s.id === structureId)
  );
}

export function findSimulationById(simulationId: string): SimulationDefinition | undefined {
  return (
    CARDIOVASCULAR_SIMULATIONS.find(s => s.id === simulationId) ||
    NERVOUS_SYSTEM_SIMULATIONS.find(s => s.id === simulationId)
  );
}

