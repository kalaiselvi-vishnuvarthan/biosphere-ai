import type { SystemId } from '../types/anatomy';
import { ORGAN_DETAILS_DATABASE } from '../data/anatomyDetails';

export type LearningMode = 'basic' | 'exam' | 'deep';

export type BiologicalLevel = 1 | 2 | 3 | 4;

export interface VisualisationPanelConfig {
  id: string;
  title: string;
  level: BiologicalLevel;
  type: '3d-canvas' | 'diagram' | 'histology';
  systemId?: SystemId;
  organId?: string;
  organName?: string;
  viewingPreset?: string;
  diagramId?: string;
  specimenId?: string;
  reason: string;
  is3dSupported: boolean;
  technologyDescription: string;
}

export interface VisualisationPlan {
  topic: string;
  learningMode: LearningMode;
  primaryLevel: BiologicalLevel;
  panelCount: 1 | 2 | 3 | 4;
  panels: VisualisationPanelConfig[];
  targetStructure?: string;
  targetSystem?: SystemId;
  reasoning: string;
  suggestedFollowUps: string[];
}

export interface ConversationTurnContext {
  lastTopic?: string;
  lastOrganId?: string;
  lastSystemId?: SystemId;
  lastLevel?: BiologicalLevel;
  lastPanelCount?: 1 | 2 | 3 | 4;
  learningMode?: LearningMode;
}

class VisualisationCoordinatorService {
  /**
   * Evaluates query, conversation context, and active learning mode to determine
   * the appropriate biological level, panel count (1-4), and exact visual assets.
   */
  resolveVisualisation(
    query: string,
    context?: ConversationTurnContext,
    requestedMode?: LearningMode
  ): VisualisationPlan {
    const q = query.toLowerCase().trim();
    const mode: LearningMode = requestedMode || context?.learningMode || 'basic';

    // 1. Handle follow-up commands first using conversation context
    if (context?.lastOrganId || context?.lastTopic) {
      if (q.includes('next level') || q.includes('zoom in') || q.includes('go deeper')) {
        const nextLevel = Math.min(4, ((context.lastLevel || 1) + 1)) as BiologicalLevel;
        return this.buildLevelTransitionPlan(nextLevel, context, mode);
      }
      if (q.includes('previous level') || q.includes('zoom out') || q.includes('go higher')) {
        const prevLevel = Math.max(1, ((context.lastLevel || 2) - 1)) as BiologicalLevel;
        return this.buildLevelTransitionPlan(prevLevel, context, mode);
      }
      if (q.includes('whole-body') || q.includes('whole body') || q.includes('level 1')) {
        return this.buildLevelTransitionPlan(1, context, mode);
      }
      if (q.includes('organ system') || q.includes('systemic') || q.includes('level 2')) {
        return this.buildLevelTransitionPlan(2, context, mode);
      }
      if (q.includes('organ') || q.includes('level 3')) {
        return this.buildLevelTransitionPlan(3, context, mode);
      }
      if (q.includes('molecular') || q.includes('cellular') || q.includes('level 4') || q.includes('mechanism')) {
        return this.buildLevelTransitionPlan(4, context, mode);
      }
      if (q.includes('compare') || q.includes('versus') || q.includes(' vs ')) {
        return this.buildComparisonPlanFromFollowUp(query, context, mode);
      }
    }

    // 2. Insulin and Blood Glucose Regulation (Part 5 Canonical Demonstration)
    if (
      q.includes('insulin') ||
      q.includes('blood sugar') ||
      q.includes('glucose regulation') ||
      q.includes('glut4') ||
      q.includes('beta cell') ||
      q.includes('islet') ||
      q.includes('diabetes')
    ) {
      return this.buildInsulinPlan(q, mode);
    }

    // 3. Cardiac Circulation & Heart Function
    if (
      q.includes('heart') ||
      q.includes('blood circulate') ||
      q.includes('circulation') ||
      q.includes('cardiac') ||
      q.includes('myocardium') ||
      q.includes('pacemaker') ||
      q.includes('sa node')
    ) {
      return this.buildCardiovascularPlan(q, mode);
    }

    // 4. Respiratory Mechanics & Lungs
    if (
      q.includes('breathing') ||
      q.includes('respiratory') ||
      q.includes('lung') ||
      q.includes('alveol') ||
      q.includes('gas exchange') ||
      q.includes('oxygen transport')
    ) {
      return this.buildRespiratoryPlan(q, mode);
    }

    // 5. Renal Excretion & Kidneys
    if (
      q.includes('kidney') ||
      q.includes('nephron') ||
      q.includes('urine') ||
      q.includes('filtration') ||
      q.includes('glomerul') ||
      q.includes('gfr')
    ) {
      return this.buildRenalPlan(q, mode);
    }

    // 6. Digestion & GI Tract
    if (
      q.includes('digest') ||
      q.includes('stomach') ||
      q.includes('liver') ||
      q.includes('bile') ||
      q.includes('gut') ||
      q.includes('pancreatic juice')
    ) {
      return this.buildDigestivePlan(q, mode);
    }

    // 7. Nervous System & Action Potentials
    if (
      q.includes('nervous') ||
      q.includes('brain') ||
      q.includes('neuron') ||
      q.includes('action potential') ||
      q.includes('synapse') ||
      q.includes('depolarization')
    ) {
      return this.buildNervousPlan(q, mode);
    }

    // 8. Genetics & Molecular Biology (DNA replication, transcription, translation)
    if (
      q.includes('dna') ||
      q.includes('replication') ||
      q.includes('rna') ||
      q.includes('transcription') ||
      q.includes('translation') ||
      q.includes('protein synthesis') ||
      q.includes('mitosis') ||
      q.includes('meiosis')
    ) {
      return this.buildMolecularGeneticsPlan(q, mode);
    }

    // 9. Comparison queries (e.g., "Compare arteries and veins", "Compare mitosis and meiosis")
    if (
      q.includes('compare') ||
      q.includes('difference between') ||
      q.includes('versus') ||
      q.includes(' vs ')
    ) {
      return this.buildGeneralComparisonPlan(q, mode);
    }

    // 10. Single organ inspection fallback
    const matchedOrgan = this.detectOrganInQuery(q);
    if (matchedOrgan) {
      return this.buildSingleOrganPlan(matchedOrgan, mode);
    }

    // 11. Default Whole-Body Exploration Plan
    return this.buildDefaultWholeBodyPlan(mode);
  }

  // --------------------------------------------------------------------------
  // Topic-Specific Coordinated Plan Builders
  // --------------------------------------------------------------------------

  private buildInsulinPlan(q: string, mode: LearningMode): VisualisationPlan {
    // Determine panel count based on question complexity and mode
    const isMolecularSpecific = q.includes('glut4') || q.includes('receptor') || q.includes('signaling') || q.includes('inside a cell');
    const isOrganSpecific = q.includes('which organ') || q.includes('where is the pancreas') || q.includes('pancreas produce');
    const isBroadQuestion = q.includes('how does insulin') || q.includes('regulate') || q.includes('blood sugar') || q.includes('all levels');

    if (isOrganSpecific) {
      return {
        topic: 'Pancreas & Insulin Secretion',
        learningMode: mode,
        primaryLevel: 3,
        panelCount: 1,
        targetStructure: 'Pancreas',
        targetSystem: 'endocrine',
        reasoning: 'Focused inquiry into the anatomical organ responsible for synthesizing and secreting insulin.',
        panels: [
          {
            id: 'panel-pancreas-3d',
            title: 'Level 3: Pancreas & Retroperitoneal Anatomy',
            level: 3,
            type: '3d-canvas',
            organId: 'pancreas',
            organName: 'Pancreas',
            systemId: 'endocrine',
            viewingPreset: 'endocrine',
            reason: 'Visualizes the C-loop duodenal nest of the pancreas in 3D.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Level 3 Organ View)'
          }
        ],
        suggestedFollowUps: [
          'How does insulin regulate blood sugar across the whole body?',
          'Show the cellular signaling mechanism with GLUT4.',
          'Explain the endocrine system coordinate loop.'
        ]
      };
    }

    if (isMolecularSpecific) {
      return {
        topic: 'Insulin Receptor & GLUT4 Signaling',
        learningMode: mode,
        primaryLevel: 4,
        panelCount: 1,
        targetStructure: 'GLUT4 Signaling Pathway',
        reasoning: 'Detailed cellular and molecular explanation of insulin receptor tyrosine kinase activation and GLUT4 translocation.',
        panels: [
          {
            id: 'panel-insulin-molecular',
            title: 'Level 4: Insulin Receptor Signaling & GLUT4 Translocation',
            level: 4,
            type: 'diagram',
            diagramId: 'insulin_glut4_pathway',
            reason: 'Diagrams IRS-1 phosphorylation, PI3K/Akt activation, and GLUT4 vesicle exocytosis in muscle/adipocytes.',
            is3dSupported: false,
            technologyDescription: '2D Scientific Diagram (Level 4 Molecular Mechanism — Non-3D Asset)'
          }
        ],
        suggestedFollowUps: [
          'Show the whole-body glucose regulation loop.',
          'Zoom into the pancreas in 3D.',
          'How does type 2 diabetes impair this pathway?'
        ]
      };
    }

    // In Basic mode, default to 1 or 2 panels. In Deep Learning or broad question, support 4 coordinated levels.
    if (mode === 'basic' && !isBroadQuestion) {
      return {
        topic: 'Insulin & Glucose Regulation',
        learningMode: mode,
        primaryLevel: 1,
        panelCount: 1,
        targetStructure: 'Whole Body Endocrine Network',
        reasoning: 'Clear, foundational explanation of whole-body glucose homeostasis without unnecessary multi-screen clutter.',
        panels: [
          {
            id: 'panel-glucose-whole-body',
            title: 'Level 1: Whole-Body Glucose Homeostasis',
            level: 1,
            type: '3d-canvas',
            systemId: 'endocrine',
            viewingPreset: 'endocrine',
            reason: 'Shows the endocrine network coordinating systemic blood sugar balance.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Level 1 Whole-Body View)'
          }
        ],
        suggestedFollowUps: [
          'Which organ produces insulin?',
          'How does insulin work inside muscle cells?',
          'Compare insulin and glucagon.'
        ]
      };
    }

    // Coordinated multi-level visualization (4 levels for deep understanding or exam/deep modes)
    return {
      topic: 'Multi-Level Glucose Regulation & Insulin Pathway',
      learningMode: mode,
      primaryLevel: 3,
      panelCount: 4,
      targetStructure: 'Pancreas & Endocrine Axis',
      targetSystem: 'endocrine',
      reasoning: 'Full 4-level biological hierarchy: connecting systemic homeostasis, endocrine distribution, pancreatic islets, and cellular GLUT4 translocation.',
      panels: [
        {
          id: 'panel-lvl-1-body',
          title: 'Level 1: Whole-Body Glucose Homeostasis',
          level: 1,
          type: '3d-canvas',
          viewingPreset: 'normal',
          reason: 'Systemic absorption from gut and distributed glucose uptake by skeletal muscle, liver, and brain.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Whole Body Level)'
        },
        {
          id: 'panel-lvl-2-system',
          title: 'Level 2: Endocrine & Hepatic Systemic Coordination',
          level: 2,
          type: '3d-canvas',
          systemId: 'endocrine',
          viewingPreset: 'endocrine',
          reason: 'Endocrine axis connecting pituitary, thyroid, adrenals, and portal venous circulation to the liver.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Organ System Level)'
        },
        {
          id: 'panel-lvl-3-organ',
          title: 'Level 3: Pancreas & Islets of Langerhans',
          level: 3,
          type: '3d-canvas',
          organId: 'pancreas',
          organName: 'Pancreas',
          systemId: 'endocrine',
          reason: 'Retroperitoneal pancreas containing beta cells that secrete insulin in response to elevated blood glucose.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Individual Organ Level)'
        },
        {
          id: 'panel-lvl-4-cellular',
          title: 'Level 4: Tyrosine Kinase & GLUT4 Translocation',
          level: 4,
          type: 'diagram',
          diagramId: 'insulin_glut4_pathway',
          reason: 'Insulin binding activates receptor kinase, driving IRS-1/Akt cascade and GLUT4 storage vesicle translocation.',
          is3dSupported: false,
          technologyDescription: '2D Scientific Diagram (Level 4 Molecular Mechanism — Non-3D Asset)'
        }
      ],
      suggestedFollowUps: [
        'Enlarge the cellular GLUT4 diagram.',
        'Why does liver uptake glucose without GLUT4?',
        'Explain insulin resistance in Type 2 Diabetes for NEET.'
      ]
    };
  }

  private buildCardiovascularPlan(q: string, mode: LearningMode): VisualisationPlan {
    const isSingleOrgan = q.includes('where is the heart') || q.includes('heart valves') || q.includes('structure of heart');
    const isCirculation = q.includes('how does blood circulate') || q.includes('double circulation') || q.includes('pulmonary');

    if (isSingleOrgan) {
      return {
        topic: 'Human Heart Anatomy',
        learningMode: mode,
        primaryLevel: 3,
        panelCount: 1,
        targetStructure: 'Heart',
        targetSystem: 'cardiac',
        reasoning: 'Focused 3D anatomical examination of the four cardiac chambers, valves, and great vessels.',
        panels: [
          {
            id: 'panel-heart-3d',
            title: 'Level 3: Cardiac Myocardium & Great Vessels',
            level: 3,
            type: '3d-canvas',
            organId: 'heart',
            organName: 'Human Heart',
            systemId: 'cardiac',
            viewingPreset: 'heart',
            reason: 'Shows the heart inside the middle mediastinum with ascending aorta and pulmonary trunk.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Level 3 Organ View)'
          }
        ],
        suggestedFollowUps: [
          'How does double circulation work across the body?',
          'Show cardiac myocyte histology and intercalated discs.',
          'Compare systemic arteries and veins.'
        ]
      };
    }

    if (mode === 'deep' || q.includes('all levels') || q.includes('cycle') || isCirculation) {
      return {
        topic: 'Cardiac Hemodynamics & Myocyte Electrophysiology',
        learningMode: mode,
        primaryLevel: 3,
        panelCount: 3,
        targetStructure: 'Cardiovascular System',
        targetSystem: 'cardiac',
        reasoning: 'Three coordinated views: systemic circulation loop, individual 3D heart, and cellular intercalated disc biophysics.',
        panels: [
          {
            id: 'panel-cardio-system-3d',
            title: 'Level 2: Systemic & Pulmonary Vasculature',
            level: 2,
            type: '3d-canvas',
            systemId: 'cardiac',
            viewingPreset: 'heart',
            reason: 'Cardiovascular vascular distribution throughout the thorax, abdomen, and limbs.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Organ System Level)'
          },
          {
            id: 'panel-heart-organ-3d',
            title: 'Level 3: Heart Chambers & Valves',
            level: 3,
            type: '3d-canvas',
            organId: 'heart',
            organName: 'Heart',
            systemId: 'cardiac',
            reason: 'Atria, ventricles, and coronary vessels in 3D.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Individual Organ Level)'
          },
          {
            id: 'panel-myocardium-histology',
            title: 'Level 4: Cardiomyocytes & Intercalated Discs',
            level: 4,
            type: 'histology',
            specimenId: 'heart-myocardium',
            reason: 'Gap junctions (connexin 43) enabling functional syncytium and calcium-induced calcium release.',
            is3dSupported: false,
            technologyDescription: 'Histological Specimen & Diagram (Level 4 Cellular/Tissue View)'
          }
        ],
        suggestedFollowUps: [
          'Explain the SA node action potential for NEET.',
          'Zoom into the mitral valve.',
          'Return to whole-body view.'
        ]
      };
    }

    // Default 2-panel comparison or coordinated view
    return {
      topic: 'Cardiovascular Circulation Loop',
      learningMode: mode,
      primaryLevel: 2,
      panelCount: 2,
      targetStructure: 'Cardiovascular Network',
      targetSystem: 'cardiac',
      reasoning: 'Two complementary panels connecting whole-organ 3D cardiac anatomy with systemic arterial-venous distribution.',
      panels: [
        {
          id: 'panel-cardio-overview',
          title: 'Level 2: Cardiovascular Vascular Network',
          level: 2,
          type: '3d-canvas',
          systemId: 'cardiac',
          viewingPreset: 'heart',
          reason: 'Arterial and venous conduits delivering oxygenated blood.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Organ System Level)'
        },
        {
          id: 'panel-heart-detail',
          title: 'Level 3: Cardiac Pumping Organ',
          level: 3,
          type: '3d-canvas',
          organId: 'heart',
          organName: 'Heart',
          systemId: 'cardiac',
          reason: 'Central double-pump maintaining pulmonary and systemic circulation.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Individual Organ Level)'
        }
      ],
      suggestedFollowUps: [
        'Show cellular intercalated discs.',
        'Compare arteries with veins.',
        'Explain the 0.8s cardiac cycle.'
      ]
    };
  }

  private buildRespiratoryPlan(q: string, mode: LearningMode): VisualisationPlan {
    const isAlveoliOrMicroscopic = q.includes('alveol') || q.includes('surfactant') || q.includes('respiratory membrane');

    if (isAlveoliOrMicroscopic) {
      return {
        topic: 'Alveolo-Capillary Gas Exchange Unit',
        learningMode: mode,
        primaryLevel: 4,
        panelCount: 2,
        targetStructure: 'Alveoli',
        targetSystem: 'respiratory',
        reasoning: 'Connects the gross 3D lung tree with the ultra-thin microscopic alveolar-capillary diffusion membrane.',
        panels: [
          {
            id: 'panel-lungs-3d',
            title: 'Level 3: Pulmonary Lobes & Bronchial Tree',
            level: 3,
            type: '3d-canvas',
            organId: 'lungs',
            organName: 'Lungs',
            systemId: 'respiratory',
            viewingPreset: 'respiratory',
            reason: 'Visualizes 3-lobed right and 2-lobed left lung in 3D.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Individual Organ Level)'
          },
          {
            id: 'panel-alveolus-histology',
            title: 'Level 4: Alveolar-Capillary Diffusion Barrier',
            level: 4,
            type: 'histology',
            specimenId: 'lung-alveolus',
            reason: 'Type I and Type II pneumocytes, surfactant monolayer, and 0.5 µm gas diffusion barrier.',
            is3dSupported: false,
            technologyDescription: 'Histological Specimen & Diagram (Level 4 Cellular/Microscopic View)'
          }
        ],
        suggestedFollowUps: [
          'How does diaphragm contraction drive inhalation?',
          'Why does CO2 diffuse faster than O2?',
          'Explain Bohr effect and oxygen dissociation curve for NEET.'
        ]
      };
    }

    return {
      topic: 'Respiratory System & Mechanics of Breathing',
      learningMode: mode,
      primaryLevel: 2,
      panelCount: 1,
      targetStructure: 'Lungs & Thoracic Cage',
      targetSystem: 'respiratory',
      reasoning: 'Displays respiratory airways, lungs, and ribcage mechanics in 3D.',
      panels: [
        {
          id: 'panel-respiratory-3d',
          title: 'Level 2: Respiratory Tract & Pulmonary Lungs',
          level: 2,
          type: '3d-canvas',
          systemId: 'respiratory',
          viewingPreset: 'respiratory',
          reason: 'Thoracic placement of trachea, bronchi, and lungs.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Organ System Level)'
        }
      ],
      suggestedFollowUps: [
        'Zoom into microscopic alveoli and surfactant.',
        'Explain inhalation vs exhalation mechanics.',
        'Show respiratory exam high-yield points.'
      ]
    };
  }

  private buildRenalPlan(q: string, mode: LearningMode): VisualisationPlan {
    const isNephron = q.includes('nephron') || q.includes('glomerul') || q.includes('podocyte') || q.includes('filtration slit');

    if (isNephron || mode === 'deep') {
      return {
        topic: 'Renal Architecture & Glomerular Ultrafiltration',
        learningMode: mode,
        primaryLevel: 3,
        panelCount: 2,
        targetStructure: 'Kidneys & Nephrons',
        targetSystem: 'urinary',
        reasoning: 'Side-by-side connection of gross 3D retroperitoneal kidneys and the microscopic podocyte slit diaphragm.',
        panels: [
          {
            id: 'panel-kidneys-3d',
            title: 'Level 3: Kidneys & Retroperitoneal Vessels',
            level: 3,
            type: '3d-canvas',
            organId: 'kidneys',
            organName: 'Kidneys',
            systemId: 'urinary',
            viewingPreset: 'urinary',
            reason: 'Bilateral kidneys at T12-L3 with renal arteries and ureters.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Individual Organ Level)'
          },
          {
            id: 'panel-nephron-histology',
            title: 'Level 4: Glomerular Filtration Barrier & Podocytes',
            level: 4,
            type: 'histology',
            specimenId: 'kidney-nephron',
            reason: 'Fenestrated endothelium, heparan sulfate basement membrane, and podocyte nephrin slit diaphragms.',
            is3dSupported: false,
            technologyDescription: 'Histological Specimen & Diagram (Level 4 Cellular/Molecular View)'
          }
        ],
        suggestedFollowUps: [
          'How does the countercurrent multiplier create concentrated urine?',
          'Explain JGA and the RAAS cascade for NEET.',
          'Show whole-body osmoregulation.'
        ]
      };
    }

    return {
      topic: 'Urinary System & Renal Excretion',
      learningMode: mode,
      primaryLevel: 2,
      panelCount: 1,
      targetStructure: 'Urinary Tract',
      targetSystem: 'urinary',
      reasoning: 'Displays kidneys, ureters, and urinary bladder in 3D.',
      panels: [
        {
          id: 'panel-urinary-3d',
          title: 'Level 2: Urinary Excretory Tract',
          level: 2,
          type: '3d-canvas',
          systemId: 'urinary',
          viewingPreset: 'urinary',
          reason: 'Full urinary system from kidneys to bladder.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Organ System Level)'
        }
      ],
      suggestedFollowUps: [
        'Zoom into the nephron filtration barrier.',
        'How does ADH regulate water reabsorption?',
        'Compare cortical and juxtamedullary nephrons.'
      ]
    };
  }

  private buildDigestivePlan(q: string, mode: LearningMode): VisualisationPlan {
    const isEndToEnd = q.includes('beginning to end') || q.includes('entire digestive') || q.includes('alimentary canal');

    if (isEndToEnd || mode === 'deep') {
      return {
        topic: 'Alimentary Canal & Hepato-Pancreato-Biliary Axis',
        learningMode: mode,
        primaryLevel: 2,
        panelCount: 3,
        targetStructure: 'Digestive Tract',
        targetSystem: 'digestive',
        reasoning: 'Three coordinated stages: complete alimentary tract, gastric stomach churning, and liver/pancreas digestive juice secretion.',
        panels: [
          {
            id: 'panel-digestive-system-3d',
            title: 'Level 2: Alimentary Canal Overview',
            level: 2,
            type: '3d-canvas',
            systemId: 'digestive',
            viewingPreset: 'visceral',
            reason: 'Continuous tract from oral cavity and esophagus to small and large intestine.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Organ System Level)'
          },
          {
            id: 'panel-stomach-3d',
            title: 'Level 3A: Stomach & Acid Churning',
            level: 3,
            type: '3d-canvas',
            organId: 'stomach',
            organName: 'Stomach',
            systemId: 'digestive',
            reason: 'J-shaped gastric pouch with parietal cells producing HCl (pH 1.8) and chief cells secreting pepsinogen.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Individual Organ Level)'
          },
          {
            id: 'panel-liver-3d',
            title: 'Level 3B: Liver & Biliary System',
            level: 3,
            type: '3d-canvas',
            organId: 'liver',
            organName: 'Liver',
            systemId: 'digestive',
            reason: 'Bile synthesis, lipid emulsification, and hepatic portal vein nutrient processing.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Individual Organ Level)'
          }
        ],
        suggestedFollowUps: [
          'How are fats absorbed into lacteals?',
          'What is the function of bile salts in digestion?',
          'Explain stomach parietal cells and pernicious anemia.'
        ]
      };
    }

    return {
      topic: 'Digestive System Anatomy',
      learningMode: mode,
      primaryLevel: 2,
      panelCount: 1,
      targetStructure: 'Digestive Tract',
      targetSystem: 'digestive',
      reasoning: 'Visualizes the digestive organs in 3D.',
      panels: [
        {
          id: 'panel-digestive-overview',
          title: 'Level 2: Digestive Visceral Anatomy',
          level: 2,
          type: '3d-canvas',
          systemId: 'digestive',
          viewingPreset: 'visceral',
          reason: 'Visceral arrangement of stomach, intestines, liver, and pancreas.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Organ System Level)'
        }
      ],
      suggestedFollowUps: [
        'Zoom into the liver and gallbladder.',
        'Zoom into the stomach gastric glands.',
        'Trace digestion from beginning to end.'
      ]
    };
  }

  private buildNervousPlan(q: string, mode: LearningMode): VisualisationPlan {
    const isActionPotential = q.includes('action potential') || q.includes('synapse') || q.includes('depolarization') || q.includes('ion');

    if (isActionPotential) {
      return {
        topic: 'Action Potential & Synaptic Electrophysiology',
        learningMode: mode,
        primaryLevel: 4,
        panelCount: 2,
        targetStructure: 'Brain & Neuronal Membrane',
        targetSystem: 'nervous',
        reasoning: 'Connects the gross cranial nervous system with the molecular ion-channel biophysics of action potential generation.',
        panels: [
          {
            id: 'panel-brain-3d',
            title: 'Level 3: Cranial Brain & Cerebrum',
            level: 3,
            type: '3d-canvas',
            organId: 'brain',
            organName: 'Brain',
            systemId: 'nervous',
            viewingPreset: 'nervous',
            reason: 'Cerebral hemispheres, brainstem, and cerebellum inside the cranium.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Individual Organ Level)'
          },
          {
            id: 'panel-action-potential-diagram',
            title: 'Level 4: Voltage-Gated Na+/K+ Channels & Action Potential',
            level: 4,
            type: 'diagram',
            diagramId: 'action_potential_biophysics',
            reason: 'Resting potential (-70 mV), Nav activation, absolute refractory period, and Kv repolarization.',
            is3dSupported: false,
            technologyDescription: '2D Scientific Diagram (Level 4 Molecular Biophysics — Non-3D Asset)'
          }
        ],
        suggestedFollowUps: [
          'How does saltatory conduction work along myelin sheaths?',
          'Explain neurotransmitter release via calcium channels.',
          'Show central vs peripheral nervous system.'
        ]
      };
    }

    return {
      topic: 'Human Nervous System',
      learningMode: mode,
      primaryLevel: 2,
      panelCount: 1,
      targetStructure: 'Central Nervous System',
      targetSystem: 'nervous',
      reasoning: 'Displays the brain and spinal cord within the skeletal framework.',
      panels: [
        {
          id: 'panel-nervous-3d',
          title: 'Level 2: Central & Peripheral Nervous Network',
          level: 2,
          type: '3d-canvas',
          systemId: 'nervous',
          viewingPreset: 'nervous',
          reason: 'Cranial brain, spinal cord, and peripheral nerve distribution.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Organ System Level)'
        }
      ],
      suggestedFollowUps: [
        'Zoom into the brain structures (cerebrum, cerebellum, medulla).',
        'Show cellular action potential and ion channels.',
        'Explain the reflex arc.'
      ]
    };
  }

  private buildMolecularGeneticsPlan(q: string, mode: LearningMode): VisualisationPlan {
    const isDnaReplication = q.includes('replication') || q.includes('dna');
    return {
      topic: isDnaReplication ? 'DNA Replication Fork & Molecular Machinery' : 'Cellular Division & Chromatin Architecture',
      learningMode: mode,
      primaryLevel: 4,
      panelCount: 1,
      targetStructure: 'Molecular DNA Machinery',
      reasoning: 'Molecular biochemical mechanism. BioSphere AI honestly provides a high-resolution verified scientific diagram for molecular structures.',
      panels: [
        {
          id: 'panel-dna-diagram',
          title: 'Level 4: DNA Replication Fork & Leading/Lagging Synthesis',
          level: 4,
          type: 'diagram',
          diagramId: 'dna_replication_fork',
          reason: 'Diagrams DNA helicase, single-stranded binding proteins, RNA primase, DNA Pol III, and Okazaki fragments.',
          is3dSupported: false,
          technologyDescription: '2D Scientific Diagram (Level 4 Molecular Mechanism — Non-3D Asset)'
        }
      ],
      suggestedFollowUps: [
        'Explain Okazaki fragment ligation for NEET.',
        'Compare DNA polymerase I vs III.',
        'How does chromatin packaging protect DNA?'
      ]
    };
  }

  private buildGeneralComparisonPlan(q: string, mode: LearningMode): VisualisationPlan {
    // Check specific comparison: Artery vs Vein
    if (q.includes('arter') && q.includes('vein')) {
      return {
        topic: 'Artery vs. Vein Structural Comparison',
        learningMode: mode,
        primaryLevel: 2,
        panelCount: 2,
        targetStructure: 'Arterial & Venous Vasculature',
        reasoning: 'Two-panel structural comparison demonstrating tunica media thickness, lumen compliance, and unidirectional valves.',
        panels: [
          {
            id: 'panel-artery-view',
            title: 'Panel A: High-Pressure Systemic Arteries',
            level: 2,
            type: '3d-canvas',
            systemId: 'cardiac',
            viewingPreset: 'heart',
            reason: 'Visualizes high-pressure arterial tree with thick elastic and smooth muscular walls.',
            is3dSupported: true,
            technologyDescription: 'Interactive 3D Anatomy Model (Arterial System View)'
          },
          {
            id: 'panel-vein-diagram',
            title: 'Panel B: Low-Pressure Veins & Venous Valves',
            level: 4,
            type: 'diagram',
            diagramId: 'artery_vs_vein_comparison',
            reason: 'Cross-sectional comparison of tunica intima, media, adventitia, and endothelial pocket valves.',
            is3dSupported: false,
            technologyDescription: '2D Scientific Comparison Diagram (Structural Histology)'
          }
        ],
        suggestedFollowUps: [
          'Why do veins require pocket valves while arteries do not?',
          'How does skeletal muscle pump assist venous return?',
          'Compare pulmonary artery with pulmonary vein.'
        ]
      };
    }

    // Default comparison: 2 panels
    return {
      topic: 'Comparative Biology Analysis',
      learningMode: mode,
      primaryLevel: 2,
      panelCount: 2,
      reasoning: 'Dual-panel comparative arrangement designed to clearly evaluate contrasting biological structures.',
      panels: [
        {
          id: 'panel-comp-a',
          title: 'Panel A: Whole-Body Reference',
          level: 1,
          type: '3d-canvas',
          viewingPreset: 'normal',
          reason: 'Exterior anatomical orientation.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Level 1)'
        },
        {
          id: 'panel-comp-b',
          title: 'Panel B: Internal Visceral Systems',
          level: 2,
          type: '3d-canvas',
          viewingPreset: 'skin-removed',
          reason: 'Internal musculoskeletal and visceral relationship.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Level 2)'
        }
      ],
      suggestedFollowUps: [
        'Focus on a specific organ comparison.',
        'Explain the exam high-yield differences.',
        'Return to single view.'
      ]
    };
  }

  private buildSingleOrganPlan(organKey: string, mode: LearningMode): VisualisationPlan {
    const organInfo = ORGAN_DETAILS_DATABASE[organKey];
    const organName = organInfo?.commonName || organKey.charAt(0).toUpperCase() + organKey.slice(1);
    const systemId = (organInfo?.system as SystemId) || 'skeletal';

    return {
      topic: `${organName} Anatomical Examination`,
      learningMode: mode,
      primaryLevel: 3,
      panelCount: 1,
      targetStructure: organName,
      targetSystem: systemId,
      reasoning: `Focused anatomical view of the ${organName} in its natural anatomical orientation.`,
      panels: [
        {
          id: `panel-${organKey}-3d`,
          title: `Level 3: ${organName} Anatomy`,
          level: 3,
          type: '3d-canvas',
          organId: organKey,
          organName: organName,
          systemId: systemId,
          viewingPreset: this.getPresetForSystem(systemId),
          reason: `Shows the ${organName} and its immediate structural relationships.`,
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Individual Organ Level)'
        }
      ],
      suggestedFollowUps: [
        `What is the primary function of the ${organName}?`,
        `Show the complete ${systemId} system.`,
        `Explain the high-yield NEET exam points for the ${organName}.`
      ]
    };
  }

  private buildDefaultWholeBodyPlan(mode: LearningMode): VisualisationPlan {
    return {
      topic: 'Whole-Body Human Biology',
      learningMode: mode,
      primaryLevel: 1,
      panelCount: 1,
      reasoning: 'Interactive full-body anatomical model displaying exterior contours and skeletal framework.',
      panels: [
        {
          id: 'panel-default-whole-body',
          title: 'Level 1: Whole-Body Human Anatomy',
          level: 1,
          type: '3d-canvas',
          viewingPreset: 'normal',
          reason: 'Orientation across all major body regions.',
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Level 1 Whole-Body View)'
        }
      ],
      suggestedFollowUps: [
        'Explain how insulin regulates blood sugar across the whole body.',
        'Where is the heart and how does blood circulate?',
        'Show the microscopic filtration barrier of the kidney.'
      ]
    };
  }

  private buildLevelTransitionPlan(
    targetLevel: BiologicalLevel,
    context: ConversationTurnContext,
    mode: LearningMode
  ): VisualisationPlan {
    const organId = context.lastOrganId || 'heart';
    const organInfo = ORGAN_DETAILS_DATABASE[organId];
    const organName = organInfo?.commonName || 'Organ';
    const systemId = (context.lastSystemId || organInfo?.system || 'cardiac') as SystemId;

    switch (targetLevel) {
      case 1:
        return {
          topic: `${organName} — Level 1: Whole-Body Functioning`,
          learningMode: mode,
          primaryLevel: 1,
          panelCount: 1,
          targetStructure: 'Whole Body',
          reasoning: 'Zoomed out to Level 1 to display how this process impacts whole-body physiology and homeostasis.',
          panels: [
            {
              id: 'panel-trans-lvl1',
              title: `Level 1: Whole-Body Functioning (${organName})`,
              level: 1,
              type: '3d-canvas',
              viewingPreset: 'normal',
              reason: 'Systemic context and interaction with the exterior human body.',
              is3dSupported: true,
              technologyDescription: 'Interactive 3D Anatomy Model (Level 1 Whole-Body View)'
            }
          ],
          suggestedFollowUps: [
            'Show Level 2: The organ system.',
            'Show Level 3: Individual organ.',
            'Show Level 4: Molecular mechanism.'
          ]
        };

      case 2:
        return {
          topic: `${organName} — Level 2: Organ-System Functioning`,
          learningMode: mode,
          primaryLevel: 2,
          panelCount: 1,
          targetStructure: `${systemId} system`,
          targetSystem: systemId,
          reasoning: `Displaying Level 2 organ-system network (${systemId}) coordinating this biological function.`,
          panels: [
            {
              id: 'panel-trans-lvl2',
              title: `Level 2: ${systemId.toUpperCase()} System Coordination`,
              level: 2,
              type: '3d-canvas',
              systemId,
              viewingPreset: this.getPresetForSystem(systemId),
              reason: `Visualizes all interconnected structures of the ${systemId} system.`,
              is3dSupported: true,
              technologyDescription: 'Interactive 3D Anatomy Model (Level 2 Organ-System Level)'
            }
          ],
          suggestedFollowUps: [
            `Zoom into Level 3: ${organName} organ view.`,
            'Show Level 4: Molecular mechanism.',
            'Return to whole-body view.'
          ]
        };

      case 3:
        return {
          topic: `${organName} — Level 3: Individual Organ Functioning`,
          learningMode: mode,
          primaryLevel: 3,
          panelCount: 1,
          targetStructure: organName,
          targetSystem: systemId,
          reasoning: `Focused on Level 3 individual organ view for the ${organName}.`,
          panels: [
            {
              id: 'panel-trans-lvl3',
              title: `Level 3: ${organName} Organ Functioning`,
              level: 3,
              type: '3d-canvas',
              organId,
              organName,
              systemId,
              viewingPreset: this.getPresetForSystem(systemId),
              reason: `3D structural exploration of ${organName}.`,
              is3dSupported: true,
              technologyDescription: 'Interactive 3D Anatomy Model (Level 3 Individual Organ View)'
            }
          ],
          suggestedFollowUps: [
            'Show Level 4: Cellular & molecular mechanisms.',
            'Show Level 2: Full organ system.',
            'Explain this organ for NEET examination.'
          ]
        };

      case 4:
      default:
        // Level 4: Check if there's an associated diagram or histology specimen
        const specimen = this.findSpecimenForOrgan(organId);
        const diagramId = this.findDiagramForOrgan(organId);

        return {
          topic: `${organName} — Level 4: Cellular & Molecular Mechanisms`,
          learningMode: mode,
          primaryLevel: 4,
          panelCount: 1,
          targetStructure: `${organName} Cellular Architecture`,
          reasoning: `Zoomed in to Level 4: Exploring fine-scale cellular histology and molecular mechanisms of the ${organName}.`,
          panels: [
            specimen
              ? {
                  id: 'panel-trans-lvl4-histology',
                  title: `Level 4: ${specimen.name}`,
                  level: 4,
                  type: 'histology',
                  specimenId: specimen.id,
                  reason: specimen.description,
                  is3dSupported: false,
                  technologyDescription: 'Histological Specimen & Cellular Analysis (Level 4 Microscopic View)'
                }
              : {
                  id: 'panel-trans-lvl4-diagram',
                  title: `Level 4: ${organName} Molecular Signaling Mechanism`,
                  level: 4,
                  type: 'diagram',
                  diagramId: diagramId || 'insulin_glut4_pathway',
                  reason: `Biochemical and signaling pathway associated with ${organName}.`,
                  is3dSupported: false,
                  technologyDescription: '2D Scientific Diagram (Level 4 Molecular Mechanism — Non-3D Asset)'
                }
          ],
          suggestedFollowUps: [
            'Zoom out to Level 3 organ view.',
            'Show Level 1 whole-body view.',
            'Explain clinical and pathology aspects.'
          ]
        };
    }
  }

  private buildComparisonPlanFromFollowUp(
    query: string,
    context: ConversationTurnContext,
    mode: LearningMode
  ): VisualisationPlan {
    const organA = context.lastOrganId || 'heart';
    const organB = this.detectOrganInQuery(query) || 'liver';

    const infoA = ORGAN_DETAILS_DATABASE[organA];
    const infoB = ORGAN_DETAILS_DATABASE[organB];

    const nameA = infoA?.commonName || organA;
    const nameB = infoB?.commonName || organB;

    return {
      topic: `Comparison: ${nameA} vs. ${nameB}`,
      learningMode: mode,
      primaryLevel: 3,
      panelCount: 2,
      targetStructure: `${nameA} & ${nameB}`,
      reasoning: `Dual-panel comparison directly contrasting ${nameA} and ${nameB}.`,
      panels: [
        {
          id: `panel-comp-${organA}`,
          title: `Panel A: ${nameA}`,
          level: 3,
          type: '3d-canvas',
          organId: organA,
          organName: nameA,
          systemId: infoA?.system as SystemId,
          reason: `Structure and function of the ${nameA}.`,
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Organ View)'
        },
        {
          id: `panel-comp-${organB}`,
          title: `Panel B: ${nameB}`,
          level: 3,
          type: '3d-canvas',
          organId: organB,
          organName: nameB,
          systemId: infoB?.system as SystemId,
          reason: `Structure and function of the ${nameB}.`,
          is3dSupported: true,
          technologyDescription: 'Interactive 3D Anatomy Model (Organ View)'
        }
      ],
      suggestedFollowUps: [
        `How do the ${nameA} and ${nameB} coordinate physiologically?`,
        'Return to single-panel view.',
        'Compare their roles in exam high-yield questions.'
      ]
    };
  }

  // --------------------------------------------------------------------------
  // Helper Detectors
  // --------------------------------------------------------------------------

  private detectOrganInQuery(q: string): string | null {
    const keys = Object.keys(ORGAN_DETAILS_DATABASE);
    for (const k of keys) {
      if (q.includes(k)) return k;
      const organ = ORGAN_DETAILS_DATABASE[k];
      if (organ.commonName && q.includes(organ.commonName.toLowerCase())) return k;
      if (organ.scientificName && q.includes(organ.scientificName.toLowerCase())) return k;
    }
    return null;
  }

  private getPresetForSystem(systemId?: SystemId): string {
    switch (systemId) {
      case 'cardiac':
      case 'arterial':
      case 'venous':
        return 'heart';
      case 'respiratory':
        return 'respiratory';
      case 'digestive':
        return 'visceral';
      case 'urinary':
        return 'urinary';
      case 'endocrine':
        return 'endocrine';
      case 'nervous':
      case 'sensory':
        return 'nervous';
      case 'skeletal':
        return 'skeleton';
      case 'muscular':
        return 'muscles';
      default:
        return 'skin-removed';
    }
  }

  private findSpecimenForOrgan(organId: string): { id: string; name: string; description: string } | null {
    if (organId.includes('heart')) {
      return {
        id: 'heart-myocardium',
        name: 'Cardiomyocytes & Intercalated Discs',
        description: 'Striated cardiac fibers connected end-to-end by stepped intercalated discs with gap junctions.'
      };
    }
    if (organId.includes('kidney')) {
      return {
        id: 'kidney-nephron',
        name: 'Glomerular Filtration Barrier & Podocytes',
        description: 'Fenestrated capillaries, basement membrane, and podocyte slit diaphragms.'
      };
    }
    if (organId.includes('lung')) {
      return {
        id: 'lung-alveolus',
        name: 'Alveolo-Capillary Gas Exchange Membrane',
        description: 'Type I and Type II pneumocytes with surfactant monolayer and 0.5 µm diffusion distance.'
      };
    }
    if (organId.includes('ovary')) {
      return {
        id: 'ovary-follicle',
        name: 'Mature Graafian Follicle & Secondary Oocyte',
        description: 'Pre-ovulatory follicle with secondary oocyte, zona pellucida, and follicular antrum.'
      };
    }
    if (organId.includes('uterus')) {
      return {
        id: 'uterus-endometrium',
        name: 'Endometrium & Myometrium Micro-Architecture',
        description: 'Stratum functionalis, spiral arteries, and responsive myometrial smooth muscle.'
      };
    }
    if (organId.includes('mammary')) {
      return {
        id: 'mammary-alveolus',
        name: 'Lactiferous Alveolus & Secretory Lobule',
        description: 'Lactocytes, contractile myoepithelial cells, and lactiferous ductules.'
      };
    }
    return null;
  }

  private findDiagramForOrgan(organId: string): string | null {
    if (organId.includes('pancreas')) return 'insulin_glut4_pathway';
    if (organId.includes('brain')) return 'action_potential_biophysics';
    if (organId.includes('heart')) return 'cardiac_wiggers_diagram';
    if (organId.includes('liver')) return 'hepatic_urea_cycle';
    return null;
  }
}

export const visualisationCoordinator = new VisualisationCoordinatorService();
