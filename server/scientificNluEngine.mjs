/**
 * BioSphere AI — Scientific Natural Language Understanding (NLU) & Intent Router
 * 
 * Provides robust, typo-tolerant intent routing and scientific entity extraction:
 * 1. Intent Detection:
 *    - GREETING: 'Hi', 'Hello', 'Hey', 'Good morning', 'Namaste'
 *    - CONVERSATIONAL: 'How are you?', 'Who are you?', 'What can you do?', 'Thank you', 'Help'
 *    - GENERAL_SCIENCE_DEFINITION: 'What is biology?', 'What is physiology?', 'What is chemistry?'
 *    - SCIENTIFIC_QUESTION: 'Explain the heart', 'What is epithelial tissue?', 'How does DNA replication work?'
 *    - VISUALIZATION_REQUEST: 'Show me the lungs', 'Isolate the heart', 'View cell in 3D'
 *    - NEET_EXAM_REQUEST: 'Give me a NEET question', 'Quiz me on cells'
 * 2. Multi-disciplinary Entity Extraction (Anatomy, Physiology, Histology, Cell Bio, Genetics, Chemistry, etc.)
 * 3. Typo-tolerant normalization & word-boundary classification
 */

import { queryScientificKnowledge, getKClient } from './tursoKnowledgeClient.mjs';

// Common typo corrections dictionary
const TYPO_MAP = {
  'hlo': 'hello',
  'heyy': 'hey',
  'helo': 'hello',
  'hiii': 'hi',
  'biolgy': 'biology',
  'hart': 'heart',
  'hearth': 'heart',
  'epithilial': 'epithelial',
  'epithilum': 'epithelium',
  'mitocondria': 'mitochondria',
  'mitocondrion': 'mitochondrion',
  'chromsome': 'chromosome',
  'resperatory': 'respiratory',
  'respration': 'respiration',
  'chemestry': 'chemistry',
  'nuclues': 'nucleus',
  'protien': 'protein',
  'insuline': 'insulin',
};

/**
 * Normalize and clean input query
 */
export function normalizeQuery(query) {
  if (!query || typeof query !== 'string') return '';
  let clean = query.trim().toLowerCase();

  // Replace common typos
  const tokens = clean.split(/\s+/).map(t => {
    const stripped = t.replace(/[^\w]/g, '');
    return TYPO_MAP[stripped] || t;
  });

  return tokens.join(' ');
}

/**
 * Detect user intent
 */
export function detectIntent(rawQuery) {
  const q = normalizeQuery(rawQuery);
  const trimmed = q.replace(/[?!.,;:]/g, '').trim();

  // 1. Strict Greetings
  const greetingExact = ['hi', 'hello', 'hey', 'greetings', 'namaste', 'howdy', 'hola', 'good morning', 'good afternoon', 'good evening'];
  if (greetingExact.includes(trimmed)) {
    return {
      intent: 'GREETING',
      confidence: 1.0,
      subject: null,
      entity: null,
      requiresRetrieval: false,
      requiresVisualization: false,
    };
  }

  // Greetings with trailing punctuation or conversational filler
  const greetingRegex = /^(hi|hello|hey|greetings|namaste|good\s+(morning|afternoon|evening))\b/i;
  const isJustGreeting = /^(hi|hello|hey|namaste|greetings)\s*(there|tutor|biosphere|ai)?$/i.test(trimmed);
  if (isJustGreeting) {
    return {
      intent: 'GREETING',
      confidence: 0.98,
      subject: null,
      entity: null,
      requiresRetrieval: false,
      requiresVisualization: false,
    };
  }

  // 2. Conversational & Polite Chit-Chat
  const conversationalPatterns = [
    { regex: /^(how\s+are\s+you|how\s+are\s+things|hows\s+it\s+going)/i, type: 'how_are_you' },
    { regex: /^(who\s+are\s+you|what\s+is\s+your\s+name|what\s+are\s+you)/i, type: 'who_are_you' },
    { regex: /^(what\s+can\s+you\s+do|how\s+can\s+you\s+help|what\s+are\s+your\s+features)/i, type: 'capabilities' },
    { regex: /^(thank\s+you|thanks|thx|thank\s+u)/i, type: 'gratitude' },
    { regex: /^(help|help\s+me|i\s+need\s+help|guide\s+me)/i, type: 'help' },
  ];

  for (const p of conversationalPatterns) {
    if (p.regex.test(trimmed)) {
      return {
        intent: 'CONVERSATIONAL',
        subType: p.type,
        confidence: 0.95,
        subject: null,
        entity: null,
        requiresRetrieval: false,
        requiresVisualization: false,
      };
    }
  }

  // 3. NEET Exam & Assessment Requests
  if (
    trimmed.includes('neet question') ||
    trimmed.includes('exam practice') ||
    trimmed.includes('quiz me') ||
    trimmed.includes('neet mcq') ||
    trimmed.startsWith('give me a question') ||
    trimmed.startsWith('ask me a question')
  ) {
    return {
      intent: 'NEET_EXAM_REQUEST',
      confidence: 0.95,
      subject: 'neet',
      entity: null,
      requiresRetrieval: true,
      requiresVisualization: false,
    };
  }

  // 4. Question Style Detection
  let questionStyle = 'general';
  if (/difference\s+between|compare|comparison|\bvs\b|versus|how\s+do\s+.*differ/i.test(q)) {
    questionStyle = 'comparison';
  } else if (/step\s+by\s+step|pathway|how\s+are\s+.*(synthesized|produced|formed)|mechanism\s+of\s+action|cascade|phases|cycle/i.test(q)) {
    questionStyle = 'step_by_step';
  } else if (/analogy|analogies|simple\s+analogy|simple\s+terms|like\s+a\s+child|in\s+layman/i.test(q)) {
    questionStyle = 'analogy';
  } else if (/advanced|in-depth|rigorous|more\s+advanced|quantum|thermodynamic|molecular\s+basis/i.test(q)) {
    questionStyle = 'advanced';
  } else if (/diagram|diagrams|using\s+a\s+diagram|schematic|visual\s+representation|visualize/i.test(q)) {
    questionStyle = 'diagram';
  } else if (/^(what\s+is|what\s+are|define|definition\s+of)\b/i.test(q)) {
    questionStyle = 'definition';
  } else if (/^(how\s+do|how\s+does|how\s+can|mechanism|why\s+does)\b/i.test(q)) {
    questionStyle = 'mechanism';
  } else if (/\b(it|this|that|these|they|that\s+concept|the\s+same\s+concept)\b/i.test(q) && q.split(/\s+/).length < 8) {
    questionStyle = 'follow_up';
  }

  // 5. Explicit Visualization Requests
  const isVisRequest = /^(show|display|visualize|isolate|view|zoom\s+in\s+on)\s+(me\s+)?(the\s+)?/i.test(trimmed);

  // 6. Scientific Entities & Subject Detection
  const entityMatches = extractScientificEntities(q);

  if (isVisRequest && entityMatches.length > 0) {
    return {
      intent: 'VISUALIZATION_REQUEST',
      questionStyle: 'diagram',
      confidence: 0.95,
      subject: entityMatches[0].subject,
      entity: entityMatches[0].name,
      entityDetails: entityMatches[0],
      requiresRetrieval: true,
      requiresVisualization: true,
    };
  }

  return {
    intent: 'SCIENTIFIC_QUESTION',
    questionStyle,
    confidence: entityMatches.length > 0 ? 0.95 : 0.85,
    subject: entityMatches.length > 0 ? entityMatches[0].subject : 'biochemistry_molecular',
    entity: entityMatches.length > 0 ? entityMatches[0].name : null,
    entityDetails: entityMatches.length > 0 ? entityMatches[0] : null,
    allEntities: entityMatches,
    requiresRetrieval: true,
    requiresVisualization: questionStyle === 'diagram' || entityMatches.length > 0,
  };
}

/**
 * Extract scientific entities from query across all domains
 */
export function extractScientificEntities(normalizedQuery) {
  const q = ` ${normalizedQuery} `;
  const entities = [];

  const ENTITY_DICTIONARY = [
    // Human Anatomy (K-1)
    { name: 'Heart', subject: 'anatomy', db: 'K-1', regex: /\b(heart|cardiac|myocardium|ventricle|atrium)\b/i, level: 3, assetId: 'heart_3d', preset: 'cardiac' },
    { name: 'Lungs', subject: 'anatomy', db: 'K-1', regex: /\b(lung|lungs|pulmonary|trachea|bronch|alveol)\b/i, level: 3, assetId: 'lungs_3d', preset: 'respiratory' },
    { name: 'Kidney', subject: 'anatomy', db: 'K-1', regex: /\b(kidney|kidneys|renal|nephron)\b/i, level: 3, assetId: 'kidney_3d', preset: 'urinary' },
    { name: 'Brain', subject: 'anatomy', db: 'K-1', regex: /\b(brain|cerebrum|cerebellum|brainstem)\b/i, level: 3, assetId: 'brain_3d', preset: 'nervous' },
    { name: 'Stomach', subject: 'anatomy', db: 'K-1', regex: /\b(stomach|gastric)\b/i, level: 3, assetId: 'stomach_3d', preset: 'digestive' },
    { name: 'Liver', subject: 'anatomy', db: 'K-1', regex: /\b(liver|hepatic)\b/i, level: 3, assetId: 'liver_3d', preset: 'digestive' },
    { name: 'Pancreas', subject: 'anatomy', db: 'K-1', regex: /\b(pancreas|pancreatic|islets\s+of\s+langerhans)\b/i, level: 3, assetId: 'pancreas_3d', preset: 'endocrine' },
    { name: 'Skeleton', subject: 'anatomy', db: 'K-1', regex: /\b(skeleton|bones|skeletal\s+system|femur|ribs)\b/i, level: 2, assetId: 'skeleton_3d', preset: 'skeletal' },

    // Physiology (K-2)
    { name: 'Cardiac Cycle', subject: 'physiology', db: 'K-2', regex: /\b(cardiac\s+cycle|systole|diastole|pump\s+blood|how\s+the\s+heart\s+pumps)\b/i, level: 3, assetId: 'heart_3d', preset: 'cardiac' },
    { name: 'Blood Pressure', subject: 'physiology', db: 'K-2', regex: /\b(blood\s+pressure|hemodynamics|circulation)\b/i, level: 2, assetId: 'cardiovascular_system', preset: 'cardiac' },

    // Histology (K-3)
    { name: 'Epithelial Tissue', subject: 'histology', db: 'K-3', regex: /\b(epithelial\s+tissue|epithelial|epithelium|simple\s+squamous|stratified\s+squamous)\b/i, level: 4, assetId: 'epithelial_tissue_diagram', preset: 'histology' },
    { name: 'Connective Tissue', subject: 'histology', db: 'K-3', regex: /\b(connective\s+tissue|collagen|fibroblast)\b/i, level: 4, assetId: 'connective_tissue_diagram', preset: 'histology' },

    // Cell Biology (K-4)
    { name: 'Cell', subject: 'cell_biology', db: 'K-4', regex: /\b(cell|cells|cell\s+biology|what\s+is\s+a\s+cell)\b/i, level: 4, assetId: 'cell_3d_model', preset: 'cell_3d' },
    { name: 'Mitochondrion', subject: 'cell_biology', db: 'K-4', regex: /\b(mitochondria|mitochondrion|atp\s+production|powerhouse)\b/i, level: 4, assetId: 'cell_3d_model', preset: 'cell_3d' },

    // Molecular Biology & Genetics (K-5)
    { name: 'DNA Replication', subject: 'molecular_biology', db: 'K-5', regex: /\b(dna\s+replication|replication\s+fork|dna\s+polymerase|helicase|okazaki)\b/i, level: 4, assetId: 'dna_replication_fork', preset: 'diagram' },
    { name: 'DNA', subject: 'molecular_biology', db: 'K-5', regex: /\b(dna|double\s+helix|nucleic\s+acid)\b/i, level: 4, assetId: 'dna_replication_fork', preset: 'diagram' },

    // Biochemistry (K-6)
    { name: 'Glycolysis', subject: 'biochemistry', db: 'K-6', regex: /\b(glycolysis|emp\s+pathway|glucose\s+breakdown)\b/i, level: 4, assetId: 'glycolysis_pathway', preset: 'diagram' },
    { name: 'Biomolecules', subject: 'biochemistry', db: 'K-6', regex: /\b(biomolecules|proteins|carbohydrates|lipids|enzymes)\b/i, level: 4, assetId: 'biomolecules_diagram', preset: 'diagram' },

    // Chemistry (K-7)
    { name: 'Chemical Bonding', subject: 'chemistry', db: 'K-7', regex: /\b(chemical\s+bonding|chemical\s+bond|covalent\s+bond|ionic\s+bond|metallic\s+bond)\b/i, level: 4, assetId: 'bonding_3d_model', preset: 'bonding_3d' },
    { name: 'Atom', subject: 'chemistry', db: 'K-7', regex: /\b(atom|atoms|atomic\s+structure|structure\s+of\s+an\s+atom|nucleus|protons|electrons|orbitals)\b/i, level: 4, assetId: 'atom_3d_model', preset: 'atom_3d' },

    // Neuroscience (K-8)
    { name: 'Neuron', subject: 'neuroscience', db: 'K-8', regex: /\b(neuron|neurons|action\s+potential|synapse|synaptic|dendrite|axon)\b/i, level: 4, assetId: 'action_potential_biophysics', preset: 'diagram' },

    // Endocrinology (K-9)
    { name: 'Insulin', subject: 'endocrinology', db: 'K-9', regex: /\b(insulin|blood\s+sugar|glucose\s+regulation|glut4)\b/i, level: 4, assetId: 'insulin_glut4_pathway', preset: 'diagram' },
  ];

  for (const item of ENTITY_DICTIONARY) {
    if (item.regex.test(q)) {
      entities.push(item);
    }
  }

  return entities;
}

/**
 * Generate friendly conversational and educational responses for non-retrieval intents
 */
export function generateConversationalResponse(intentResult) {
  if (intentResult.intent === 'GREETING') {
    return {
      text: `Hello! 👋 Welcome to **BioSphere AI**, your interactive scientific learning companion.

I can help you explore:
- 🫀 **Human Anatomy & 3D Organ Models** (Heart, Lungs, Kidneys, Brain, Digestive & Skeletal systems)
- ⚡ **Human Physiology** (Cardiac cycle, hemodynamics, renal filtration, respiratory gas exchange)
- 🔬 **Histology & Tissue Biology** (Epithelial, connective, muscular, and nervous tissues)
- 🧬 **Cell Biology & Molecular Genetics** (Organelles, mitochondria, DNA replication, protein synthesis)
- ⚛️ **Chemistry & Biochemistry** (Atoms, electron orbitals, chemical bonding, metabolic pathways)
- 🎯 **NEET Medical Entrance Practice** (High-yield questions with detailed NCERT explanations)

What topic or biological structure would you like to learn about today?`,
      citations: [],
      visualisationPlan: null,
      isConversational: true,
    };
  }

  if (intentResult.intent === 'CONVERSATIONAL') {
    if (intentResult.subType === 'how_are_you') {
      return {
        text: `I'm doing great and fully ready to assist your scientific studies! 🔬

We have ten dedicated knowledge databases active, covering human anatomy, physiology, histology, cellular mechanisms, genetics, chemistry, and NEET preparation.

What scientific concept would you like to explore together?`,
        citations: [],
        visualisationPlan: null,
        isConversational: true,
      };
    }

    if (intentResult.subType === 'who_are_you') {
      return {
        text: `I am **BioSphere AI**, an educational platform designed to help students master human anatomy, physiology, molecular biology, and chemistry through rigorous scientific explanations and synchronized 3D visualizations.

I support student learning and competitive examination preparation such as **NEET** by breaking down complex concepts across whole-body, organ-system, individual organ, and molecular levels.`,
        citations: [],
        visualisationPlan: null,
        isConversational: true,
      };
    }

    if (intentResult.subType === 'gratitude') {
      return {
        text: `You're very welcome! 😊 Always here to help you understand the wonders of human biology and science. Feel free to ask another question whenever you're ready!`,
        citations: [],
        visualisationPlan: null,
        isConversational: true,
      };
    }

    return {
      text: `I am here to guide your biology and scientific studies! You can ask questions such as:
- *"Explain the heart and cardiovascular circulation"*
- *"What is epithelial tissue?"*
- *"How does DNA replication work?"*
- *"What is a covalent bond?"*
- *"Explain the structure of an atom"*
- *"Show me the lungs"*

What concept would you like to explore?`,
      citations: [],
      visualisationPlan: null,
      isConversational: true,
    };
  }

  if (intentResult.intent === 'GENERAL_SCIENCE_DEFINITION') {
    const definitions = {
      biology: {
        title: 'What is Biology?',
        body: `**Biology** (from Greek *bios* = life, *logos* = study) is the natural science dedicated to the study of life and living organisms.

It encompasses:
1. **Structure & Morphology:** Anatomy, histology, and cellular ultrastructure.
2. **Function & Mechanisms:** Physiology, bioenergetics, and homeostasis.
3. **Growth & Development:** Embryology and cell cycle division.
4. **Heredity & Molecular Basis:** Genetics, DNA transcription, and protein synthesis.
5. **Evolution & Ecology:** Origin of species, natural selection, and ecosystems.

In BioSphere AI, you can explore human biology through integrated 3D models and multi-scale cellular and molecular diagrams.`,
        citations: ['Campbell Biology 12th Ed', 'NCERT Class 11 Biology'],
      },
      chemistry: {
        title: 'What is Chemistry?',
        body: `**Chemistry** is the central science that studies the composition, structure, properties, and changes of matter.

Key foundational concepts include:
1. **Atoms & Elements:** Protons, neutrons, electron configurations, and periodic trends.
2. **Chemical Bonding:** Covalent, ionic, and metallic bonds formed by valence electrons.
3. **Chemical Reactions:** Conservation of mass and energy, stoichiometry, kinetics, and thermodynamics.
4. **Biochemistry:** How chemical interactions govern living systems through enzymes, nucleic acids, and metabolic pathways.`,
        citations: ['OpenStax Chemistry 2e', 'NCERT Class 11 Chemistry'],
      },
      physiology: {
        title: 'What is Human Physiology?',
        body: `**Human Physiology** is the biological discipline that investigates the physical, mechanical, and biochemical functions of living human organs and tissues.

It focuses on **homeostasis**—the dynamic maintenance of stable internal conditions (temperature, blood pH, fluid osmolarity, blood pressure) via negative feedback loops mediated by the nervous and endocrine systems.`,
        citations: ['Guyton & Hall Textbook of Medical Physiology', 'NCERT Class 11 Physiology'],
      },
      histology: {
        title: 'What is Histology?',
        body: `**Histology** (microscopic anatomy) is the scientific study of the microscopic structure of biological tissues and cells.

All human organs are constructed from four primary tissue types:
1. **Epithelial Tissue:** Continuous sheets lining surfaces and cavities for protection, absorption, and secretion.
2. **Connective Tissue:** Cells embedded in extracellular matrix (collagen, elastin) providing support and structural integrity.
3. **Muscle Tissue:** Skeletal, cardiac, and smooth muscle specialized for contractile tension.
4. **Nervous Tissue:** Neurons and neuroglial cells specialized for electrical signal transmission.`,
        citations: ["Junqueira's Basic Histology 16th Ed", 'NCERT Class 11 Structural Organisation in Animals'],
      },
    };

    const def = definitions[intentResult.subject] || definitions.biology;
    return {
      text: `### 🔬 ${def.title}\n\n${def.body}`,
      citations: def.citations,
      visualisationPlan: null,
      isConversational: false,
    };
  }

  return null;
}
