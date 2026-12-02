export interface TerminologyItem {
  term: string;
  definition: string;
  etymology?: string;
  example?: string;
}

export interface ConceptItem {
  title: string;
  summary: string;
  content: string;
  bullets: string[];
}

export interface DiagramItem {
  id: string;
  title: string;
  caption: string;
  svgType: 'cell' | 'dna' | 'photosynthesis' | 'heart' | 'nephron' | 'ecosystem' | 'neuron' | 'mitosis';
}

export interface LibraryTopic {
  id: string;
  title: string;
  category: string;
  iconName: string;
  shortDescription: string;
  overview: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'NEET Focus';
  readTimeMinutes: number;
  keyConcepts: ConceptItem[];
  terminology: TerminologyItem[];
  diagrams: DiagramItem[];
  related3DSystems?: string[];
  relatedTopicIds: string[];
  neetImportance: 'High' | 'Very High' | 'Critical';
}
