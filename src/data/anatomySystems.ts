import type { SystemInfo } from '../types/anatomy';

export const ANATOMY_SYSTEMS: SystemInfo[] = [
  {
    id: 'skeletal',
    name: 'Skeletal System',
    color: '#e2d9ba',
    description: 'Bones form the rigid structural framework of the human body, protect vital organs, store calcium/phosphorus, and produce blood cells in the red marrow.',
    iconName: 'Bone',
    status: 'complete'
  },
  {
    id: 'muscular',
    name: 'Muscular System',
    color: '#a85b50',
    description: 'Skeletal muscles generate contractile force for movement, maintain posture, stabilize joints, and produce body heat through thermogenesis.',
    iconName: 'Activity',
    status: 'complete'
  },
  {
    id: 'cardiac',
    name: 'Blood Circulation (Heart & Vessels)',
    color: '#c05245',
    description: 'Complete connected cardiovascular network: four-chambered muscular heart, aorta & systemic arterial branching, pulmonary vessels, venae cavae & systemic venous network.',
    iconName: 'GitBranch',
    status: 'complete'
  },
  {
    id: 'arterial',
    name: 'Arterial System',
    color: '#c05245',
    description: 'High-pressure vascular network carrying oxygen-rich blood away from the heart to peripheral body tissues.',
    iconName: 'GitCommit',
    status: 'complete'
  },
  {
    id: 'venous',
    name: 'Venous System',
    color: '#527c9f',
    description: 'Capillary collection network returning carbon dioxide-laden blood back to the right atrium of the heart via the venae cavae.',
    iconName: 'GitBranch',
    status: 'complete'
  },
  {
    id: 'nervous',
    name: 'Nervous System',
    color: '#d8b565',
    description: 'The central (brain, spinal cord) and peripheral nervous systems conduct electrical action potentials to regulate sensory perception and motor control.',
    iconName: 'Zap',
    status: 'complete'
  },
  {
    id: 'respiratory',
    name: 'Respiratory System',
    color: '#b98991',
    description: 'Trachea, main and branching bronchi, and pulmonary lobes where gas exchange occurs between air and pulmonary capillaries.',
    iconName: 'Wind',
    status: 'complete'
  },
  {
    id: 'digestive',
    name: 'Digestive System',
    color: '#b8916b',
    description: 'Continuous alimentary tract (esophagus, stomach, small intestine, colon, rectum) and accessory organs (liver, gallbladder, pancreas).',
    iconName: 'Utensils',
    status: 'complete'
  },
  {
    id: 'urinary',
    name: 'Urinary System',
    color: '#b47961',
    description: 'Kidneys filter metabolic wastes, connected to urinary bladder via bilateral ureters, continuing into urethra.',
    iconName: 'Droplet',
    status: 'complete'
  },
  {
    id: 'endocrine',
    name: 'Endocrine System',
    color: '#c5a09a',
    description: 'Ductless endocrine glands (pituitary, pineal, thyroid, adrenal glands) secreting hormones directly into systemic circulation.',
    iconName: 'Sparkles',
    status: 'partial'
  },
  {
    id: 'lymphatic',
    name: 'Lymphatic & Immune',
    color: '#879f7c',
    description: 'Lymphatic organs (spleen, thymus, lymph nodes) that mount immune defenses and maintain fluid homeostasis.',
    iconName: 'ShieldCheck',
    status: 'partial'
  },
  {
    id: 'sensory',
    name: 'Sensory Organs',
    color: '#b0c8ce',
    description: 'Specialized sensory receptors for vision (eyes), hearing/balance (ears), olfaction (nose), and gustation (tongue).',
    iconName: 'Eye',
    status: 'complete'
  },
  {
    id: 'reproductive',
    name: 'Reproductive System',
    color: '#bda098',
    description: 'Sex-specific reproductive anatomy: female (uterus, ovaries, fallopian tubes, cervix, vagina) or male (testes, epididymis, vas deferens, prostate, penis).',
    iconName: 'User',
    status: 'complete'
  },
  {
    id: 'mammary',
    name: 'Mammary Glands & Breasts',
    color: '#e07a98',
    description: 'Mammary glands (16 authentic HuBMAP glandular lobes, lactiferous ducts, sinuses, adipose tissue, Cooper’s ligaments, areolae, and nipples).',
    iconName: 'HeartHandshake',
    status: 'complete'
  },
  {
    id: 'integumentary',
    name: 'Body Surface / Skin',
    color: '#ba9b7d',
    description: 'Complete continuous exterior body surface enclosing all internal organs and skeletal structures.',
    iconName: 'Layers',
    status: 'complete'
  },
  {
    id: 'connective',
    name: 'Connective Tissue',
    color: '#aec3bb',
    description: 'Articular cartilage, ligaments, and fascia binding bones and soft tissues together.',
    iconName: 'Grid',
    status: 'complete'
  }
];

export const SYSTEM_MAP = new Map<string, SystemInfo>(
  ANATOMY_SYSTEMS.map(sys => [sys.id, sys])
);

