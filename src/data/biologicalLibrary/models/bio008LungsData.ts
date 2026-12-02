import type { BiologicalModelEntry, BiologicalStructure } from '../biologicalModelTypes';

export const LUNGS_STRUCTURES: BiologicalStructure[] = [
  {
    id: 'right-superior-lobe',
    name: 'Right Superior Lobe',
    scientificName: 'Lobus superior pulmonis dextri',
    category: 'Pulmonary Lobe',
    description: 'The apical lobe of the right lung, extending above the clavicle into the root of the neck. Bounded inferiorly by the horizontal fissure anteriorly and the oblique fissure posteriorly.',
    function: 'Facilitates alveolar gas exchange for apical bronchopulmonary segments (apical, posterior, anterior segments). Ventilated by the right superior lobar (eparterial) bronchus.',
    clinicalNotes: 'Common site for secondary reactivation tuberculosis due to high ventilation-perfusion ratio (V/Q) and high local alveolar oxygen tension (PO2). Pancoast tumors arise at the extreme apex, compressing the sympathetic trunk (Horner syndrome).',
    meshName: 'right-superior-lobe',
    color: '#f472b6', // pink
    explodedOffset: [-0.85, 0.55, 0.25],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'right-middle-lobe',
    name: 'Right Middle Lobe',
    scientificName: 'Lobus medius pulmonis dextri',
    category: 'Pulmonary Lobe',
    description: 'A wedge-shaped anterior lobe present exclusively in the right lung. Bounded superiorly by the horizontal fissure (at level of 4th costal cartilage) and inferiorly by the oblique fissure.',
    function: 'Subdivided into lateral and medial bronchopulmonary segments, ventilated by the right middle lobar bronchus; undergoes dynamic tidal expansion during diaphragmatic respiration.',
    clinicalNotes: 'Right Middle Lobe Syndrome: recurrent atelectasis and chronic bronchiectasis caused by extrinsic compression of the long, narrow middle lobar bronchus by surrounding peribronchial lymph nodes.',
    meshName: 'right-middle-lobe',
    color: '#fb7185', // rose
    explodedOffset: [-1.15, 0.10, 0.65],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'right-inferior-lobe',
    name: 'Right Inferior Lobe',
    scientificName: 'Lobus inferior pulmonis dextri',
    category: 'Pulmonary Lobe',
    description: 'The largest and most posterior lobe of the right lung, resting directly upon the convex dome of the right hemidiaphragm. Separated from superior and middle lobes by the oblique fissure.',
    function: 'Accommodates the greatest respiratory excursion during diaphragmatic descent; contains 5 basal segments (superior, medial basal, anterior basal, lateral basal, posterior basal).',
    clinicalNotes: 'Aspiration pneumonia preferentially affects the superior segment of the right lower lobe in supine patients, due to the straight posterior takeoff of its segmental bronchus.',
    meshName: 'right-inferior-lobe',
    color: '#f43f5e', // deep rose
    explodedOffset: [-0.85, -0.65, -0.45],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'left-superior-lobe',
    name: 'Left Superior Lobe (with Lingula)',
    scientificName: 'Lobus superior pulmonis sinistri',
    category: 'Pulmonary Lobe',
    description: 'The upper lobe of the left lung, featuring the prominent anterior Cardiac Notch accommodating the apex of the pericardium and heart, and the inferior tongue-like Lingula.',
    function: 'Comprises apicoposterior, anterior, superior lingular, and inferior lingular bronchopulmonary segments; lingula represents the embryological homologue of the right middle lobe.',
    clinicalNotes: 'The cardiac notch produces a direct area of superficial cardiac dullness on thoracic percussion. Lingular consolidation clinically mimics right middle lobe pathology.',
    meshName: 'left-superior-lobe',
    color: '#ec4899', // pink-magenta
    explodedOffset: [0.85, 0.55, 0.25],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'left-inferior-lobe',
    name: 'Left Inferior Lobe',
    scientificName: 'Lobus inferior pulmonis sinistri',
    category: 'Pulmonary Lobe',
    description: 'The posteroinferior lobe of the left lung, extending from the level of the 4th thoracic spinous process down to the diaphragmatic surface; separated from the upper lobe by the steep left oblique fissure.',
    function: 'Provides major pulmonary reserve capacity; comprises superior, anteromedial basal, lateral basal, and posterior basal segments ventilated by the left inferior lobar bronchus.',
    clinicalNotes: 'Dependent basal segments are primary sites for gravitationally induced pulmonary atelectasis following upper abdominal surgery or prolonged bed rest.',
    meshName: 'left-inferior-lobe',
    color: '#db2777', // magenta
    explodedOffset: [0.85, -0.65, -0.45],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'trachea',
    name: 'Trachea (Windpipe)',
    scientificName: 'Trachea',
    category: 'Conducting Airway',
    description: 'A 10–12 cm fibrocartilaginous tubular conduit reinforced by 16–20 C-shaped hyaline cartilage rings, extending from the cricoid cartilage (C6) to the carina at the sternal angle of Louis (T4/T5).',
    function: 'Conducts, humidifies, and warms inhaled atmospheric air; lined with pseudostratified ciliated columnar respiratory epithelium with goblet cells driving the mucociliary escalator.',
    clinicalNotes: 'Tracheostomy is routinely performed between the 2nd and 3rd tracheal rings. Tracheomalacia causes dynamic inspiratory airway collapse from weakened cartilaginous support.',
    meshName: 'trachea',
    color: '#e2e8f0', // pearl white cartilage
    explodedOffset: [0.0, 0.75, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'carina',
    name: 'Carina of Trachea',
    scientificName: 'Carina tracheae',
    category: 'Conducting Airway',
    description: 'A sharp, internal sagittal ridge of cartilage located at the bifurcation of the trachea into the right and left primary bronchi, precisely at the level of the sternal angle (T4/T5).',
    function: 'The most sensitive tactile cough reflex receptor zone in the entire respiratory tract, densely innervated by sensory vagal fibers (CN X) to trigger immediate protective airway clearing.',
    clinicalNotes: 'Distortion, blunting, or splaying of the sharp carinal angle seen during bronchoscopy strongly indicates metastatic subcarinal lymphadenopathy (commonly from bronchogenic carcinoma).',
    meshName: 'carina',
    color: '#cbd5e1',
    explodedOffset: [0.0, 0.45, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'right-main-bronchus',
    name: 'Right Main Bronchus',
    scientificName: 'Bronchus principalis dexter',
    category: 'Conducting Airway',
    description: 'The right primary bronchus branching from the carina. Shorter (~2.5 cm), wider in luminal diameter (~14 mm), and runs more vertically (~25° from tracheal axis) than the left.',
    function: 'Channels total inspiratory ventilation into the right lung arborization, dividing early into the eparterial lobar bronchus (above pulmonary artery) and hyparterial stem.',
    clinicalNotes: 'Clinical axiom: aspirated foreign bodies (peanuts, dental hardware) preferentially lodge in the right main bronchus due to its wider diameter and more vertical alignment.',
    meshName: 'right-main-bronchus',
    color: '#06b6d4', // cyan airway
    explodedOffset: [-0.45, 0.35, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'left-main-bronchus',
    name: 'Left Main Bronchus',
    scientificName: 'Bronchus principalis sinister',
    category: 'Conducting Airway',
    description: 'The left primary bronchus branching from the carina. Longer (~5 cm), narrower (~10 mm), and courses more horizontally (~45° angle) passing inferior to the aortic arch and anterior to the esophagus.',
    function: 'Transports tidal airflow to the two lobes of the left lung, bifurcating at the pulmonary hilum into left superior and inferior lobar bronchi.',
    clinicalNotes: 'Enlargement of the subcarinal lymph nodes or left atrial dilation (in mitral stenosis) can compress the left main bronchus or elevate its course on chest radiography.',
    meshName: 'left-main-bronchus',
    color: '#06b6d4', // cyan airway
    explodedOffset: [0.45, 0.35, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'right-bronchial-tree',
    name: 'Right Bronchial Arborization',
    scientificName: 'Arbor bronchialis dexter',
    category: 'Conducting Airway',
    description: 'Intrapulmonary branching tree of lobar and segmental (tertiary) bronchi distributing ventilation across all 10 bronchopulmonary segments of the right lung.',
    function: 'Distributes tidal air smoothly to apical, anterior, posterior, lateral, medial, and basal segmental bronchi; reinforced with helical cartilaginous plates.',
    clinicalNotes: 'Chronic bronchitis causes goblet cell hyperplasia, excessive mucus secretion, and luminal narrowing throughout segmental and subsegmental bronchi.',
    meshName: 'right-bronchial-tree',
    color: '#38bdf8',
    explodedOffset: [0.25, 0.15, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'left-bronchial-tree',
    name: 'Left Bronchial Arborization',
    scientificName: 'Arbor bronchialis sinister',
    category: 'Conducting Airway',
    description: 'Intrapulmonary branching tree of lobar and segmental bronchi distributing ventilation across the 8 to 10 bronchopulmonary segments of the left lung including the lingular division.',
    function: 'Channels airflow into superior and inferior division bronchi; conducts tidal volumes into gas-exchanging acini.',
    clinicalNotes: 'Bronchiectasis displays irreversible bronchial dilatation and bronchial wall thickening, visible as "tram-track" signs or "signet ring" appearances on high-resolution chest CT.',
    meshName: 'left-bronchial-tree',
    color: '#38bdf8',
    explodedOffset: [-0.25, 0.15, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'pulmonary-arteries',
    name: 'Pulmonary Arteries (Deoxygenated)',
    scientificName: 'Arteriae pulmonales',
    category: 'Pulmonary Vasculature',
    description: 'Originating from the pulmonary trunk of the right ventricle, branching into Right and Left Pulmonary Arteries carrying deoxygenated venous blood into the capillary beds of the lungs.',
    function: 'Delivers full right ventricular cardiac output (5 L/min at rest) under low pressure (~25/10 mmHg) to alveolar capillary networks for gas re-oxygenation and CO2 unloading.',
    clinicalNotes: 'Pulmonary Embolism (PE): thromboemboli originating from deep vein thrombosis (DVT) lodge in the pulmonary arterial tree, triggering acute right heart strain and ventilation-perfusion mismatch.',
    meshName: 'pulmonary-arteries',
    color: '#3b82f6', // blue
    explodedOffset: [0.0, 0.25, 0.55],
    hierarchyLevel: 'organ',
    oxygenation: 'deoxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'pulmonary-veins',
    name: 'Pulmonary Veins (Oxygenated)',
    scientificName: 'Venae pulmonales',
    category: 'Pulmonary Vasculature',
    description: 'Four pulmonary veins (right superior, right inferior, left superior, left inferior) originating from intersegmental venules, emerging at the hilum to enter the left atrium.',
    function: 'Returns freshly oxygenated arterial blood (PO2 ~100 mmHg, SaO2 ~98%) directly into the systemic circulation pump (left atrium and left ventricle).',
    clinicalNotes: 'Ectopic electrical foci around the myocardial sleeves of the pulmonary vein ostia in the left atrium are the primary trigger for Atrial Fibrillation (targeted by catheter ablation).',
    meshName: 'pulmonary-veins',
    color: '#ef4444', // red
    explodedOffset: [0.0, -0.15, 0.55],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'alveolar-sac-cluster',
    name: 'Alveoli & Respiratory Acinus (Microscopic)',
    scientificName: 'Alveoli pulmonis',
    category: 'Microscopic Functional Unit',
    description: 'The functional respiratory units of the lung comprising ~300 million micro-sacs (diameter 200–300 µm) providing an immense total surface area of ~70–100 m² for gas diffusion.',
    function: 'Sites of respiratory gas exchange across the ultra-thin 0.2–0.5 µm blood-air barrier. Lined by Type I pneumocytes (gas diffusion) and Type II pneumocytes (dipalmitoylphosphatidylcholine surfactant).',
    clinicalNotes: 'Infant Respiratory Distress Syndrome (IRDS): deficiency of pulmonary surfactant in premature neonates causes high alveolar surface tension, leading to diffuse micro-atelectasis and hyaline membrane formation.',
    meshName: 'alveolar-sac-cluster',
    color: '#fed7aa', // warm alveolar peach
    explodedOffset: [0.0, -0.95, 0.0],
    hierarchyLevel: 'cell',
    oxygenation: 'oxygenated',
    circulationLoop: 'pulmonary'
  }
];

export const BIO_008_LUNGS_MODEL: BiologicalModelEntry = {
  id: 'BIO-008',
  name: 'Human Lungs',
  scientificName: 'Pulmones',
  category: 'Organ',
  status: 'integrated',
  description: 'The master paired respiratory organs of the human body, situated within the pleural cavities of the thorax. Features asymmetric lobar anatomy (3 right lobes vs 2 left lobes with cardiac notch), the branching tracheobronchial tree, pulmonary arterial and venous hilum vasculature, and microscopic alveolar acinar gas-exchange units.',
  keyStructures: [
    'Right Superior, Middle & Inferior Lobes (3 Lobes)',
    'Left Superior & Inferior Lobes (2 Lobes with Cardiac Notch & Lingula)',
    'Trachea with Cartilaginous C-Rings & Carina (T4/T5)',
    'Right Main Bronchus (25° angle) vs Left Main Bronchus (45° angle)',
    'Lobar & Segmental Bronchi (Tracheobronchial Arborization)',
    'Pulmonary Arteries (Deoxygenated) & 4 Pulmonary Veins (Oxygenated)',
    'Alveolar Sac Cluster with Capillary Meshwork (Gas Exchange Unit)'
  ],
  thumbnailUrl: '/models/learning-lab/lungs-preview.png',
  assetPath: '/models/learning-lab/lungs-biomedical.glb',
  fileFormat: 'glb',
  meshCount: 57,
  supportsExplodedView: true,
  supportsSystemOpacity: true,
  supportsHierarchy: true,
  structures: LUNGS_STRUCTURES,
  attribution: {
    source: 'BioDigital Human™ Reference, NIH 3D Print Exchange (3DPX-013408), & Visible Human Respiratory Architecture',
    creator: 'National Institutes of Health (NIH) / National Library of Medicine (NLM)',
    license: 'Public Domain / Creative Commons Attribution (CC BY 4.0)',
    licenseUrl: 'https://3d.nih.gov/entries/3DPX-013408',
    originalUrl: 'https://human.biodigital.com/view?id=the-lungs',
    downloadUrl: '/models/learning-lab/lungs-biomedical.glb',
    notes: 'Medical-grade 3D pulmonary organ model featuring authentic right-left lobar asymmetry (3 right vs 2 left lobes with cardiac notch and lingula), complete tracheobronchial arborization from trachea to segmental bronchi, pulmonary hilum vasculature, and microscopic alveolar capillary acinar cluster.'
  },
  hierarchy: {
    organ: {
      level: 'organ',
      name: 'Human Lungs & Respiratory Tract',
      scientificName: 'Apparatus respiratorius',
      category: 'Organ',
      summary: 'Paired spongy conical respiratory organs occupying the lateral hemithoraces on either side of the mediastinum. Total lung capacity (TLC) averages 6 liters in adult males and 4.2 liters in adult females.',
      keyFeatures: [
        'Right Lung: 3 lobes (Superior, Middle, Inferior) separated by horizontal and oblique fissures; ~10% larger than left',
        'Left Lung: 2 lobes (Superior, Inferior) separated by oblique fissure; features Cardiac Notch and Lingula',
        'Hilum: Medial root transmitting main bronchus, pulmonary artery, two pulmonary veins, bronchial vessels, lymphatics, and autonomic plexus'
      ],
      physiologicalRole: 'Enables external respiration by bringing atmospheric air into close proximity with pulmonary capillary blood across the 0.5 µm blood-air barrier, ensuring arterial blood oxygenation and CO2 elimination.',
      highYieldExamNote: 'NEET/Medical Exam Focus: Tracheal bifurcation at T4/T5 (sternal angle of Louis); Right vs Left main bronchus angle/diameter; Anatomical vs Physiological dead space (150 mL); Bohr vs Haldane effect.'
    },
    tissue: {
      level: 'tissue',
      name: 'Bronchial Tree & Respiratory Parenchyma',
      scientificName: 'Arbor bronchialis et parenchyma pulmonis',
      category: 'Tissue',
      summary: 'Progressive branching from conducting zone (generations 0–16: trachea down to terminal bronchioles) into respiratory zone (generations 17–23: respiratory bronchioles down to alveolar sacs).',
      keyFeatures: [
        'Conducting Zone: Cartilage support transitions from C-rings to irregular plates, disappearing at bronchioles (<1 mm diameter)',
        'Respiratory Mucosa: Pseudostratified ciliated columnar epithelium transitions to simple cuboidal in bronchioles',
        'Bronchial Smooth Muscle: Regulated by beta-2 adrenergic receptors (bronchodilation) and muscarinic M3 receptors (bronchoconstriction)'
      ],
      physiologicalRole: 'Warms, humidifies, and filters inhaled air via the mucociliary escalator; regulates airway resistance and distributes tidal ventilation uniformly to alveolar acini.',
      highYieldExamNote: 'Asthma pathology: reversible bronchospasm, goblet cell hyperplasia, and basement membrane thickening in medium/small bronchioles.'
    },
    cell: {
      level: 'cell',
      name: 'Alveolus, Pneumocytes & Capillary Barrier',
      scientificName: 'Alveoli pulmonis et pneumocyti',
      category: 'Cell',
      summary: 'Microscopic functional gas-exchange unit (acinus) containing ~300 million individual alveoli enveloped in a dense basket-like meshwork of pulmonary capillaries.',
      keyFeatures: [
        'Type I Pneumocytes: Simple squamous epithelial cells covering ~95% of alveolar surface; extremely thin (0.1–0.2 µm) for Fickian diffusion',
        'Type II Pneumocytes: Cuboidal cells covering ~5% of surface; synthesize and secrete dipalmitoylphosphatidylcholine (DPPC) surfactant via lamellar bodies',
        'Alveolar Macrophages (Dust Cells): Mononuclear phagocytes roaming alveolar spaces to engulf inhaled particulates and pathogens'
      ],
      physiologicalRole: 'Surfactant lowers surface tension exponentially as alveolar radius decreases, preventing alveolar collapse at end-expiration (Law of Laplace: P = 2T/r) and stabilizing acinar compliance.',
      highYieldExamNote: 'Neonatal Respiratory Distress Syndrome (NRDS): Type II pneumocyte immaturity in preterm infants before 34 weeks gestation treated with antenatal corticosteroids and exogenous intratracheal surfactant.'
    }
  }
};

