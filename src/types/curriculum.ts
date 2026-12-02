export type DisciplineCategory = 
  | 'structural'
  | 'physiological'
  | 'molecular-cellular'
  | 'genetics-genomics'
  | 'biochemical'
  | 'neuro-behavioral'
  | 'immunological-microbial'
  | 'pathological-clinical'
  | 'developmental-endocrine'
  | 'integrative-systems'
  | 'specialist';

export interface Subdiscipline {
  id: string;
  name: string;
  description: string;
  topicsCount: number;
}

export interface CrossDisciplineLink {
  sourceType: 'structure' | 'cell' | 'molecule' | 'gene' | 'hormone' | 'neuron' | 'organ' | 'nutrient' | 'process' | 'disease';
  sourceName: string;
  targetDisciplineId: string;
  targetTopicId?: string;
  targetName: string;
  relationship: string; // e.g. "synthesized by", "regulates", "causes", "innervates", "metabolized into"
  explanation: string;
}

export interface Discipline {
  id: string;
  code: string; // 'A' through 'R'
  name: string;
  shortName: string;
  category: DisciplineCategory;
  iconName: string;
  color: string;
  description: string;
  subdisciplines: Subdiscipline[];
  tutorPersona: {
    title: string;
    description: string;
    systemPrompt: string;
    sampleQueries: string[];
  };
  lessonCount: number;
  featuredTopics: string[];
}

export interface LessonSection {
  title: string;
  content: string;
  subsections?: { subtitle: string; text: string }[];
  bulletPoints?: string[];
  clinicalCorrelate?: string;
  diagramSvgType?: string;
}

export interface LessonTerminology {
  term: string;
  phonetic?: string;
  definition: string;
  etymology?: string;
  clinicalSignificance?: string;
}

export interface ComprehensiveLesson {
  id: string;
  disciplineId: string;
  subdisciplineId: string;
  title: string;
  subtitle: string;
  difficulty: 'Foundational' | 'Advanced' | 'Clinical & Research' | 'NEET Focus';
  estimatedMinutes: number;
  learningObjectives: string[];
  overview: string;
  sections: LessonSection[];
  terminology: LessonTerminology[];
  crossDisciplineLinks: CrossDisciplineLink[];
  reviewQuestions: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    cognitiveLevel: 'Recall' | 'Application' | 'Analysis';
  }[];
  sources: string[];
  isVerified: boolean;
  lastUpdated: string;
}

export interface KnowledgeEntity {
  id: string;
  name: string;
  scientificName?: string;
  entityType: 'hormone' | 'gene' | 'protein' | 'neuron' | 'organ' | 'cell' | 'pathway' | 'nutrient' | 'disease';
  primaryDisciplineId: string;
  summary: string;
  mechanisms: string[];
  connections: {
    targetId: string;
    targetName: string;
    targetType: string;
    disciplineId: string;
    relationship: string;
  }[];
  sources: string[];
  verified: boolean;
}

export type AssessmentTier = 
  | 'all'
  | 'foundational' // High School / General Undergraduate
  | 'advanced'     // Upper Undergraduate / Biomedical
  | 'clinical'     // Pathological / Research Case Studies
  | 'neet';        // Competitive Medical Entrance Standard
