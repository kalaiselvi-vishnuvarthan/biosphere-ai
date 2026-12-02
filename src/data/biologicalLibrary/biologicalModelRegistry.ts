/**
 * BioSphere AI — Expandable 3D Biological Model Registry
 * 
 * Central registry for individual, realistic biological 3D models.
 * Students independently explore individual organs, tissues, and cells.
 * 
 * Supports:
 * - Dynamic addition of new models (organs, tissues, cells, organelles, molecules)
 * - Filtering by category
 * - Text search
 * - Distinct integration status tracking (Integrated & Tested vs Awaiting Model Integration)
 */

import type { BiologicalModelEntry, BiologicalCategory } from './biologicalModelTypes';
import { BIO_001_HEART_MODEL } from './models/bio001HeartData';
import { BIO_002_NEURON_MODEL } from './models/bio002NeuronData';
import { BIO_003_RBC_MODEL } from './models/bio003RbcData';
import { BIO_004_WBC_MODEL } from './models/bio004WbcData';
import { BIO_005_BRAIN_MODEL } from './models/bio005BrainData';
import { BIO_006_SPERM_MODEL } from './models/bio006SpermData';
import { BIO_007_OVUM_MODEL } from './models/bio007OvumData';
import { BIO_008_LUNGS_MODEL } from './models/bio008LungsData';
import { BIO_009_LIVER_MODEL } from './models/bio009LiverData';
import { BIO_010_KIDNEY_MODEL } from './models/bio010KidneyData';

/**
 * Phase 1 Initial 15 Entries:
 * BIO-001 through BIO-015
 */
export const INITIAL_BIOLOGICAL_MODELS: BiologicalModelEntry[] = [
  // 1. BIO-001: Human Heart (Integrated)
  BIO_001_HEART_MODEL,

  // 2. BIO-002: Neuron (Cell) — Integrated
  BIO_002_NEURON_MODEL,

  // 3. BIO-003: Red Blood Cell (Cell) — Integrated
  BIO_003_RBC_MODEL,

  // 4. BIO-004: White Blood Cell (Cell) — Integrated
  BIO_004_WBC_MODEL,

  // 5. BIO-005: Human Brain (Organ) — Integrated
  BIO_005_BRAIN_MODEL,

  // 6. BIO-006: Human Sperm Cell (Cell) — Integrated
  BIO_006_SPERM_MODEL,

  // 7. BIO-007: Human Ovum (Cell) — Integrated
  BIO_007_OVUM_MODEL,

  // 8. BIO-008: Human Lungs (Organ) — Integrated
  BIO_008_LUNGS_MODEL,

  // 9. BIO-009: Human Liver (Organ) — Integrated
  BIO_009_LIVER_MODEL,

  // 10. BIO-010: Human Kidney (Organ) — Integrated
  BIO_010_KIDNEY_MODEL,

  // 11. BIO-011: Human Eye (Organ)
  {
    id: 'BIO-011',
    name: 'Human Eye',
    scientificName: 'Oculus',
    category: 'Organ',
    status: 'awaiting_integration',
    description: 'The specialized organ of vision featuring a multi-layered fibrous, vascular, and sensory tunic that focuses light rays onto photoreceptors in the neural retina.',
    keyStructures: [
      'Cornea',
      'Sclera',
      'Iris & Pupil',
      'Crystalline Lens',
      'Ciliary Body & Zonules',
      'Vitreous Humor',
      'Retina & Macula Lutea',
      'Optic Nerve (CN II)'
    ],
    supportsExplodedView: true,
    supportsSystemOpacity: true,
    supportsHierarchy: true,
    attribution: {
      source: 'NIH 3D & Z-Anatomy Sensory Models',
      creator: 'NIH 3D / Z-Anatomy',
      license: 'CC BY-SA 4.0 / Public Domain',
      licenseUrl: 'https://3d.nih.gov/',
      originalUrl: 'https://3d.nih.gov/',
      notes: 'Multi-part ocular bulb model distinguishing anterior chamber, lens, vitreous cavity, retina, and optic sheath.'
    }
  },

  // 12. BIO-012: Human Stomach (Organ)
  {
    id: 'BIO-012',
    name: 'Human Stomach',
    scientificName: 'Gaster / Ventriculus',
    category: 'Organ',
    status: 'awaiting_integration',
    description: 'A J-shaped muscular sac of the alimentary tract that performs mechanical maceration and enzymatic chemical digestion of ingested food into acidic chyme.',
    keyStructures: [
      'Cardia',
      'Fundus',
      'Body (Corpus)',
      'Pyloric Antrum & Canal',
      'Pyloric Sphincter',
      'Greater & Lesser Curvatures',
      'Gastric Rugae (Mucosal Folds)'
    ],
    supportsExplodedView: true,
    supportsSystemOpacity: true,
    supportsHierarchy: true,
    attribution: {
      source: 'NIH 3D Print Exchange & Z-Anatomy',
      creator: 'Z-Anatomy Community / NIH 3D',
      license: 'CC BY-SA 4.0 / Public Domain',
      licenseUrl: 'https://3d.nih.gov/',
      originalUrl: 'https://3d.nih.gov/',
      notes: 'Complete gastric anatomy with 3-layered muscular wall (longitudinal, circular, oblique) and pyloric junction.'
    }
  },

  // 13. BIO-013: Human Pancreas (Organ)
  {
    id: 'BIO-013',
    name: 'Human Pancreas',
    scientificName: 'Pancreas',
    category: 'Organ',
    status: 'awaiting_integration',
    description: 'A dual retroperitoneal gland with exocrine acinar clusters producing digestive enzymes and endocrine Islets of Langerhans regulating blood glucose homeostasis.',
    keyStructures: [
      'Head & Uncinate Process',
      'Neck & Body',
      'Tail',
      'Main Pancreatic Duct (of Wirsung)',
      'Accessory Duct (of Santorini)',
      'Hepatopancreatic Ampulla (of Vater)',
      'Endocrine Islets of Langerhans'
    ],
    supportsExplodedView: true,
    supportsSystemOpacity: true,
    supportsHierarchy: true,
    attribution: {
      source: 'NIH 3D Model Catalog / Abdominal Viscera',
      creator: 'National Institutes of Health (NIH)',
      license: 'Public Domain / Open Scientific Education',
      licenseUrl: 'https://3d.nih.gov/',
      originalUrl: 'https://3d.nih.gov/',
      notes: 'High-detail model showcasing lobular parenchyma, pancreatic ducts, and duodenal C-loop interface.'
    }
  },

  // 14. BIO-014: Skeletal Muscle (Tissue)
  {
    id: 'BIO-014',
    name: 'Skeletal Muscle',
    scientificName: 'Textus muscularis striatus skeletalis',
    category: 'Tissue',
    status: 'awaiting_integration',
    description: 'Voluntary striated muscle tissue demonstrating the full hierarchical organization: epimysium, muscle fascicles with perimysium, individual muscle fibers, myofibrils, and repeating sarcomeres.',
    keyStructures: [
      'Epimysium & Tendon Junction',
      'Muscle Fascicle & Perimysium',
      'Muscle Fiber (Myocyte) & Endomysium',
      'Sarcolemma & Sarcoplasm',
      'Myofibril',
      'Sarcomere (Z-disc, I-band, A-band, H-zone, M-line)'
    ],
    supportsExplodedView: true,
    supportsSystemOpacity: true,
    supportsHierarchy: true,
    attribution: {
      source: 'NIH 3D Model Catalog / Musculoskeletal Anatomy',
      creator: 'National Institutes of Health (NIH)',
      license: 'Public Domain / Open Scientific Education',
      licenseUrl: 'https://3d.nih.gov/',
      originalUrl: 'https://3d.nih.gov/',
      notes: 'Nested hierarchical model demonstrating structural transitions from macroscopic belly to microscopic sarcomere.'
    }
  },

  // 15. BIO-015: Human Skin (Organ)
  {
    id: 'BIO-015',
    name: 'Human Skin',
    scientificName: 'Integumentum commune / Cutis',
    category: 'Organ',
    status: 'awaiting_integration',
    description: 'The body\'s largest organ (~1.5–2.0 m² surface area), acting as an impermeable physical, immunological, and thermoregulatory barrier with three primary strata.',
    keyStructures: [
      'Epidermis (5 Strata: Corneum, Lucidum, Granulosum, Spinosum, Basale)',
      'Dermal-Epidermal Junction & Dermal Papillae',
      'Dermis (Papillary & Reticular layers)',
      'Hypodermis (Subcutaneous Adipose Tissue)',
      'Hair Follicle & Arrector Pili Muscle',
      'Eccrine Sweat Glands',
      'Sebaceous Glands',
      'Meissner & Pacinian Corpuscles'
    ],
    supportsExplodedView: true,
    supportsSystemOpacity: true,
    supportsHierarchy: true,
    attribution: {
      source: 'NIH 3D Model Catalog / Integumentary Cross-Section',
      creator: 'National Institutes of Health (NIH) & Z-Anatomy',
      license: 'Public Domain / CC BY-SA 4.0',
      licenseUrl: 'https://3d.nih.gov/',
      originalUrl: 'https://3d.nih.gov/',
      notes: 'Multi-layer histological block model clearly distinguishing epidermis, papillary/reticular dermis, and adnexa.'
    }
  }
];

/**
 * Expandable Registry Store
 * Allows adding new entries at runtime or through extension packages.
 */
class BiologicalModelRegistry {
  private models: Map<string, BiologicalModelEntry> = new Map();

  constructor(initialModels: BiologicalModelEntry[] = INITIAL_BIOLOGICAL_MODELS) {
    for (const m of initialModels) {
      this.models.set(m.id, m);
    }
  }

  /**
   * Get all registered models
   */
  getAllModels(): BiologicalModelEntry[] {
    return Array.from(this.models.values());
  }

  /**
   * Get model by unique ID (e.g. "BIO-001")
   */
  getModelById(id: string): BiologicalModelEntry | undefined {
    return this.models.get(id);
  }

  /**
   * Filter models by category (Organ, Tissue, Cell, etc.)
   */
  getModelsByCategory(category: BiologicalCategory | 'All'): BiologicalModelEntry[] {
    const list = this.getAllModels();
    if (category === 'All') return list;
    return list.filter(m => m.category === category);
  }

  /**
   * Search models by name, scientific name, or key structure
   */
  searchModels(query: string, categoryFilter: BiologicalCategory | 'All' = 'All'): BiologicalModelEntry[] {
    const clean = query.trim().toLowerCase();
    return this.getAllModels().filter(m => {
      const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;
      if (!matchesCategory) return false;

      if (!clean) return true;

      const nameMatch = m.name.toLowerCase().includes(clean);
      const sciMatch = m.scientificName.toLowerCase().includes(clean);
      const idMatch = m.id.toLowerCase().includes(clean);
      const descMatch = m.description.toLowerCase().includes(clean);
      const structureMatch = m.keyStructures.some(s => s.toLowerCase().includes(clean));

      return nameMatch || sciMatch || idMatch || descMatch || structureMatch;
    });
  }

  /**
   * Register a new biological model (supports endless library expansion)
   */
  registerModel(model: BiologicalModelEntry): void {
    if (!model.id) throw new Error('Model ID is required to register a 3D biological model.');
    this.models.set(model.id, model);
  }

  /**
   * Count total registered models
   */
  getCount(): number {
    return this.models.size;
  }
}

export const biologicalModelRegistry = new BiologicalModelRegistry();

// updated at 1793617253314