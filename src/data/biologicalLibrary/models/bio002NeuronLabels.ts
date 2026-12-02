export interface Neuron3DLabel {
  id: string;
  structureId: string; // References one of the 9 structures in bio002NeuronData
  text: string;
  scientificName?: string;
  anchorPosition: [number, number, number];
  labelOffset: [number, number, number];
  visible: boolean;
  isDefault: boolean;
  createdAt: number;
}

export const DEFAULT_NEURON_LABELS: Neuron3DLabel[] = [
  {
    id: 'lbl-dendrites',
    structureId: 'dendrites',
    text: 'Dendrites',
    scientificName: 'Dendritae',
    anchorPosition: [-2.4, 0.9, 0.15],
    labelOffset: [-0.6, 0.9, 0.2],
    visible: true,
    isDefault: true,
    createdAt: 1000,
  },
  {
    id: 'lbl-soma',
    structureId: 'soma',
    text: 'Soma (Cell Body)',
    scientificName: 'Perikaryon',
    anchorPosition: [0.0, 0.65, 0.35],
    labelOffset: [0.0, 1.2, 0.3],
    visible: true,
    isDefault: true,
    createdAt: 1001,
  },
  {
    id: 'lbl-nucleus',
    structureId: 'nucleus',
    text: 'Nucleus',
    scientificName: 'Nucleus neuronalis',
    anchorPosition: [0.0, -0.05, 0.3],
    labelOffset: [-0.6, -0.9, 0.3],
    visible: true,
    isDefault: true,
    createdAt: 1002,
  },
  {
    id: 'lbl-axon-hillock',
    structureId: 'axon-hillock',
    text: 'Axon Hillock',
    scientificName: 'Colliculus axonis',
    anchorPosition: [0.85, 0.0, 0.25],
    labelOffset: [0.2, 1.0, 0.3],
    visible: true,
    isDefault: true,
    createdAt: 1003,
  },
  {
    id: 'lbl-axon',
    structureId: 'axon',
    text: 'Axon',
    scientificName: 'Neurites',
    anchorPosition: [2.7, -0.15, 0.2],
    labelOffset: [0.0, -1.0, 0.3],
    visible: true,
    isDefault: true,
    createdAt: 1004,
  },
  {
    id: 'lbl-myelin-sheath',
    structureId: 'myelin-sheath',
    text: 'Myelin Sheath',
    scientificName: 'Vagina myelini',
    anchorPosition: [2.0, 0.32, 0.2],
    labelOffset: [0.0, 1.0, 0.3],
    visible: true,
    isDefault: true,
    createdAt: 1005,
  },
  {
    id: 'lbl-nodes-of-ranvier',
    structureId: 'nodes-of-ranvier',
    text: 'Nodes of Ranvier',
    scientificName: 'Nodi Ranvieri',
    anchorPosition: [2.35, 0.0, 0.2],
    labelOffset: [0.0, -0.85, 0.3],
    visible: true,
    isDefault: true,
    createdAt: 1006,
  },
  {
    id: 'lbl-axon-terminals',
    structureId: 'axon-terminals',
    text: 'Axon Terminals',
    scientificName: 'Terminationes axonum',
    anchorPosition: [5.1, 0.4, 0.2],
    labelOffset: [0.2, 0.95, 0.3],
    visible: true,
    isDefault: true,
    createdAt: 1007,
  },
  {
    id: 'lbl-synaptic-boutons',
    structureId: 'synaptic-boutons',
    text: 'Synaptic Terminals',
    scientificName: 'Boutons synaptiques',
    anchorPosition: [5.7, 0.5, 0.2],
    labelOffset: [0.5, 0.65, 0.3],
    visible: true,
    isDefault: true,
    createdAt: 1008,
  },
];

const STORAGE_KEY = 'biosphere_bio002_labels_v1';

/**
 * Load labels from localStorage or fallback to default scientific labels
 */
export function loadNeuronLabels(): Neuron3DLabel[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_NEURON_LABELS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.warn('[NeuronLabels] Failed to read labels from storage:', err);
  }
  return DEFAULT_NEURON_LABELS;
}

/**
 * Save labels to localStorage
 */
export function saveNeuronLabels(labels: Neuron3DLabel[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(labels));
  } catch (err) {
    console.warn('[NeuronLabels] Failed to persist labels:', err);
  }
}

/**
 * Reset labels to default scientific labels and clear localStorage
 */
export function resetNeuronLabels(): Neuron3DLabel[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('[NeuronLabels] Failed to reset labels:', err);
  }
  return DEFAULT_NEURON_LABELS;
}
