import type { BiologicalModelEntry, BiologicalStructure } from '../biologicalModelTypes';

export const HEART_STRUCTURES: BiologicalStructure[] = [
  {
    id: 'right-atrium',
    name: 'Right Atrium',
    scientificName: 'Atrium dextrum',
    category: 'Heart Chamber',
    description: 'The right superior cardiac chamber that receives deoxygenated systemic venous return from the superior and inferior vena cavae, as well as coronary sinus blood.',
    function: 'Collects systemic deoxygenated blood and propels it through the tricuspid valve into the right ventricle during atrial systole.',
    clinicalNotes: 'Site of the sinoatrial (SA) node (cardiac pacemaker) at the junction of the superior vena cava and crista terminalis. Susceptible to atrial fibrillation and atrial septal defects (ASD).',
    meshName: 'right-atrium',
    color: '#3b82f6', // deoxygenated blue
    explodedOffset: [-0.95, -0.1, 0.45],
    hierarchyLevel: 'organ',
    oxygenation: 'deoxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'left-atrium',
    name: 'Left Atrium',
    scientificName: 'Atrium sinistrum',
    category: 'Heart Chamber',
    description: 'The left posterior-superior cardiac chamber that receives freshly oxygenated blood from the four pulmonary veins (two left, two right).',
    function: 'Receives oxygen-rich blood from pulmonary circulation and pumps it through the bicuspid (mitral) valve into the high-pressure left ventricle.',
    clinicalNotes: 'Forms the major anatomical base of the heart. The left atrial appendage is the most frequent source of thromboemboli in non-valvular atrial fibrillation.',
    meshName: 'left-atrium',
    color: '#ef4444', // oxygenated red
    explodedOffset: [0.85, -0.1, -0.75],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'right-ventricle',
    name: 'Right Ventricle',
    scientificName: 'Ventriculus dexter',
    category: 'Heart Chamber',
    description: 'The crescentic, thin-walled anterior cardiac chamber that pumps blood against the relatively low vascular resistance of pulmonary circulation.',
    function: 'Ejects deoxygenated blood through the pulmonary semilunar valve into the pulmonary trunk at systolic pressures of ~25 mmHg.',
    clinicalNotes: 'Contains the moderator band (septomarginal trabecula) which carries the right bundle branch of the cardiac conduction system. Hypertrophy occurs in pulmonary arterial hypertension and Tetralogy of Fallot.',
    meshName: 'right-ventricle',
    color: '#2563eb', // deoxygenated dark blue
    explodedOffset: [-0.75, -0.85, 0.8],
    hierarchyLevel: 'organ',
    oxygenation: 'deoxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'left-ventricle',
    name: 'Left Ventricle',
    scientificName: 'Ventriculus sinister',
    category: 'Heart Chamber',
    description: 'The thickest, conical muscular chamber of the heart. Its muscular walls are approximately three times thicker than those of the right ventricle.',
    function: 'Generates high systolic pressure (~120 mmHg) to overcome systemic vascular resistance and pump oxygenated blood through the aortic valve into the systemic arterial tree.',
    clinicalNotes: 'Forms the cardiac apex. Essential for maintaining stroke volume (typical SV = 70 mL, ejection fraction 55–70%). Prime site of myocardial infarction caused by occlusion of the left anterior descending artery.',
    meshName: 'left-ventricle',
    color: '#dc2626', // oxygenated vivid crimson
    explodedOffset: [0.85, -0.85, 0.55],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'ventricular-wall',
    name: 'Ventricular Wall (Myocardium)',
    scientificName: 'Myocardium ventriculorum',
    category: 'Heart Wall',
    description: 'The thick contractile muscular tissue layer of the heart composed of specialized, involuntary, branched cardiac muscle fibers connected by intercalated discs.',
    function: 'Executes synchronized mechanical contraction (systole) and relaxation (diastole) driven by rhythmic ion shifts across sarcolemmal membranes.',
    clinicalNotes: 'Myocardial ischemia results when coronary arterial blood supply fails to meet metabolic oxygen demand. Irreversible necrosis occurs within 20–30 minutes of severe ischemia.',
    meshName: 'ventricular-wall',
    color: '#be123c', // deep cardiac red-pink
    explodedOffset: [0.0, -0.45, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'mixed',
    circulationLoop: 'general'
  },
  {
    id: 'ascending-aorta',
    name: 'Ascending Aorta',
    scientificName: 'Aorta ascendens',
    category: 'Great Vessel',
    description: 'The initial portion of the aorta, beginning at the aortic root above the aortic semilunar valve and extending upward to the aortic arch.',
    function: 'Transports the entire stroke volume ejected by the left ventricle and dampens systolic pulsation via elastic recoil (Windkessel effect).',
    clinicalNotes: 'Gives rise to the left and right coronary arteries from the aortic sinuses of Valsalva just distal to the aortic valve leaflets.',
    meshName: 'ascending-aorta',
    color: '#f87171', // light arterial red
    explodedOffset: [-0.25, 0.75, 0.25],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'aortic-arch',
    name: 'Aortic Arch',
    scientificName: 'Arcus aortae',
    category: 'Great Vessel',
    description: 'The curved segment of the systemic trunk that arches over the pulmonary bifurcation and left main bronchus.',
    function: 'Distributes blood to the head, neck, upper extremities, and trunk via the brachiocephalic trunk, left common carotid, and left subclavian arteries.',
    clinicalNotes: 'Houses essential baroreceptors in the aortic wall (innervated by the vagus nerve, CN X) that regulate arterial blood pressure. Susceptible to coarctation and dissecting aneurysms.',
    meshName: 'aortic-arch',
    color: '#ef4444', // arterial crimson
    explodedOffset: [-0.15, 1.35, -0.45],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'pulmonary-trunk',
    name: 'Pulmonary Trunk',
    scientificName: 'Truncus pulmonalis',
    category: 'Great Vessel',
    description: 'The major arterial vessel arising from the right ventricular outflow tract (conus arteriosus), bifurcating into left and right pulmonary arteries.',
    function: 'Carries deoxygenated blood from the right ventricle to the pulmonary alveolar capillary beds for gas exchange.',
    clinicalNotes: 'In the fetus, the ductus arteriosus connects the pulmonary trunk to the aortic arch, shunting blood away from non-ventilated lungs. It closes postnatally to become the ligamentum arteriosum.',
    meshName: 'pulmonary-trunk',
    color: '#60a5fa', // pulmonary blue
    explodedOffset: [0.35, 1.05, 0.85],
    hierarchyLevel: 'organ',
    oxygenation: 'deoxygenated',
    circulationLoop: 'pulmonary'
  },
  {
    id: 'superior-vena-cava',
    name: 'Superior Vena Cava',
    scientificName: 'Vena cava superior',
    category: 'Great Vessel',
    description: 'A large, valveless venous trunk formed by the confluence of the left and right brachiocephalic veins behind the first right costal cartilage.',
    function: 'Drains all deoxygenated venous return from the head, neck, upper extremities, and thorax directly into the postero-superior aspect of the right atrium.',
    clinicalNotes: 'Superior Vena Cava (SVC) Syndrome occurs when mediastinal neoplasms (e.g. bronchogenic carcinoma or lymphoma) obstruct blood flow, resulting in facial edema and jugular vein distension.',
    meshName: 'superior-vena-cava',
    color: '#1d4ed8', // deep venous blue
    explodedOffset: [-1.05, 1.15, 0.15],
    hierarchyLevel: 'organ',
    oxygenation: 'deoxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'left-coronary',
    name: 'Left Coronary Artery System',
    scientificName: 'Arteria coronaria sinistra',
    category: 'Coronary Vessel',
    description: 'Arises from the left aortic sinus and quickly bifurcates into the Left Anterior Descending (LAD) and Left Circumflex (LCx) arteries.',
    function: 'Perfuses the anterior and lateral myocardium, left ventricle, cardiac apex, anterior two-thirds of the interventricular septum, and bundle branches.',
    clinicalNotes: 'The LAD artery is nicknamed the "widowmaker" because occlusion halts perfusion to the vast majority of left ventricular muscle, precipitating massive cardiogenic shock or sudden cardiac death.',
    meshName: 'left-coronary',
    color: '#b91c1c', // deep arterial crimson
    explodedOffset: [1.1, -0.5, 0.85],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'coronary'
  },
  {
    id: 'right-coronary',
    name: 'Right Coronary Artery System',
    scientificName: 'Arteria coronaria dextra',
    category: 'Coronary Vessel',
    description: 'Arises from the right aortic sinus and courses through the right atrioventricular sulcus toward the crux of the heart.',
    function: 'Perfuses the right atrium, right ventricle, Sinoatrial (SA) node in 60% of individuals, and Atrioventricular (AV) node in 90% (right-dominant circulation).',
    clinicalNotes: 'Right Coronary Artery (RCA) infarction typically manifests as an inferior wall myocardial infarction (leads II, III, aVF) and is frequently complicated by sinus bradycardia and high-degree AV block.',
    meshName: 'right-coronary',
    color: '#b91c1c', // deep arterial crimson
    explodedOffset: [-0.95, -0.65, 0.85],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'coronary'
  }
];

export const BIO_001_HEART_MODEL: BiologicalModelEntry = {
  id: 'BIO-001',
  name: 'Human Heart',
  scientificName: 'Cor humanum',
  category: 'Organ',
  status: 'integrated',
  description: 'A four-chambered, fibromuscular pump that maintains systemic and pulmonary blood flow. Features independently selectable atria, ventricles, myocardium, aorta, pulmonary trunk, vena cava, and coronary vascular trees with authentic multi-part exploded view.',
  keyStructures: [
    'Right Atrium',
    'Left Atrium',
    'Right Ventricle',
    'Left Ventricle',
    'Myocardium (Ventricular Wall)',
    'Ascending Aorta',
    'Aortic Arch',
    'Pulmonary Trunk',
    'Superior Vena Cava',
    'Left Coronary Artery',
    'Right Coronary Artery'
  ],
  thumbnailUrl: '/models/learning-lab/heart-preview.png',
  assetPath: '/models/learning-lab/heart-organui.glb',
  fileFormat: 'glb',
  meshCount: 11,
  supportsExplodedView: true,
  supportsSystemOpacity: true,
  supportsHierarchy: true,
  attribution: {
    source: 'OrganUI Heart 3D / BodyParts3D (DBCLS)',
    creator: 'Database Center for Life Science (DBCLS) & OrganUI Community',
    license: 'Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    originalUrl: 'https://github.com/organui/heart-3d',
    downloadUrl: '/models/learning-lab/heart-organui.glb',
    notes: 'Anatomically accurate segmented polygon meshes derived from BodyParts3D medical image segmentation. Separated into 11 distinct, independently selectable and explodable anatomical parts.'
  },
  hierarchy: {
    organ: {
      level: 'organ',
      name: 'Human Heart',
      scientificName: 'Cor humanum',
      category: 'Organ',
      summary: 'Central organ of the cardiovascular system. Weighs 250–350g, generates ~100,000 beats/day, pumping ~7,200 liters of blood through dual systemic and pulmonary circuits.',
      keyFeatures: [
        '4 Chambers: Dual receiving atria and dual muscular pumping ventricles',
        '4 Valves: Tricuspid, Mitral/Bicuspid, Aortic semilunar, Pulmonary semilunar',
        'Dual systemic-pulmonary pressure separation (120 mmHg systemic vs 25 mmHg pulmonary)'
      ],
      physiologicalRole: 'Sustains arterial pressure gradients to deliver oxygen, hormones, glucose, and immune cells to all body tissues while removing metabolic carbon dioxide and lactic wastes.',
      highYieldExamNote: 'NEET/Medical Focus: Origin of SA node in right atrium, cardiac cycle stages (atrial systole 0.1s, ventricular systole 0.3s, complete cardiac diastole 0.4s; total 0.8s).'
    },
    tissue: {
      level: 'tissue',
      name: 'Cardiac Muscle Tissue',
      scientificName: 'Textus muscularis striatus cardiacus',
      category: 'Tissue',
      summary: 'Involuntary, striated muscle tissue comprising the myocardium. Arranged in helical, spiral bundles around ventricles to maximize ejection fraction during systole.',
      keyFeatures: [
        'Intercalated Discs: Transverse junctions uniting adjacent cardiomyocytes',
        'Desmosomes (Maculae adherentes): Prevent separation during vigorous contraction',
        'Gap Junctions (Nexuses): Low-resistance ionic channels for functional syncytium'
      ],
      physiologicalRole: 'Permits rapid electrical conduction from the AV bundle across the entire ventricular myocardium, producing coordinated, all-or-none contraction without tetany.',
      highYieldExamNote: 'NEET/Medical Focus: Long absolute refractory period (250 ms) due to plateau phase (L-type Ca2+ influx), which prevents muscle tetanus and ensures rhythmic ventricular filling.'
    },
    cell: {
      level: 'cell',
      name: 'Cardiomyocyte',
      scientificName: 'Myocytus cardiacus',
      category: 'Cell',
      summary: 'Specialized cardiac muscle cell (10–20 μm diameter, 50–100 μm length) with branched morphology, single central nucleus, high glycogen stores, and rich mitochondrial volume (~40%).',
      keyFeatures: [
        'Single oval central nucleus (unlike multinucleated peripheral skeletal muscle)',
        'Extensive T-tubules located at Z-discs forming diadic couplings with sarcoplasmic reticulum',
        'Mitochondria occupy 40% of cytoplasmic volume reflecting obligate aerobic metabolism'
      ],
      physiologicalRole: 'Transduces electrical action potentials into mechanical sliding of actin-myosin cross-bridges via Calcium-Induced Calcium Release (CICR) through Ryanodine receptors.',
      highYieldExamNote: 'NEET/Medical Focus: Cardiac troponin I and T (cTnI, cTnT) released during cardiomyocyte necrosis are the gold standard diagnostic biomarkers for acute myocardial infarction.'
    }
  },
  structures: HEART_STRUCTURES
};
