import type { BiologicalModelEntry, BiologicalStructure } from '../biologicalModelTypes';

export const KIDNEY_STRUCTURES: BiologicalStructure[] = [
  {
    id: 'renal-capsule',
    name: 'Renal Fibrous Capsule',
    scientificName: 'Capsula fibrosa renalis',
    category: 'Gross Anatomy',
    description: 'A tough, smooth fibrous membrane directly investing the exterior surface of the kidney. Easily stripped from normal parenchyma, protecting against mechanical trauma and containing intrarenal infectious spread.',
    function: 'Maintains intrarenal hydrostatic pressure, provides mechanical shielding against blunt retroperitoneal trauma, and prevents rapid expansion during acute inflammation.',
    clinicalNotes: 'Perinephric abscess or acute renal swelling (e.g. acute glomerulonephritis) causes intense distension of the non-elastic capsule, producing severe, non-colicky renal angle loin pain (costovertebral angle tenderness).',
    meshName: 'renal-capsule',
    color: '#f8fafc',
    explodedOffset: [0.0, 0.0, 0.75],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'renal-cortex',
    name: 'Renal Cortex',
    scientificName: 'Cortex renalis',
    category: 'Renal Parenchyma',
    description: 'Outer, granular reddish-brown layer (~1 cm thickness) arching over the medullary pyramid bases (cortical arches) and dipping between pyramids as the renal columns of Bertin. Contains 85% of total nephrons (cortical nephrons).',
    function: 'Houses all renal corpuscles (glomeruli + Bowman’s capsules), proximal convoluted tubules (PCT), and distal convoluted tubules (DCT); site of high-pressure ultrafiltration (GFR 125 mL/min) and bulk electrolyte reabsorption.',
    clinicalNotes: 'Cortical necrosis occurs in catastrophic obstetric emergencies (abruptio placentae) or severe septic shock with DIC, causing irreversible oliguric renal failure with patchy calcification on CT.',
    meshName: 'renal-cortex',
    color: '#991b1b',
    explodedOffset: [0.0, 0.0, 0.35],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'renal-medulla',
    name: 'Renal Medulla & Pyramids (Malpighian Pyramids)',
    scientificName: 'Medulla renalis / Pyramides renales',
    category: 'Renal Parenchyma',
    description: 'Inner striated zone consisting of 8 to 18 conical renal pyramids. The pyramid bases face the outer cortex while their apices (renal papillae) project medially toward the minor calyces in the renal sinus.',
    function: 'Contains the parallel hairpin Loops of Henle and collecting ducts that generate and maintain a hypertonic medullary interstitium (up to 1,200 mOsm/kg at the papilla) via the countercurrent multiplier and exchanger mechanisms.',
    clinicalNotes: 'Renal papillary necrosis occurs in sickle cell trait/disease, diabetes mellitus, analgesic nephropathy (phenacetin/NSAIDs), and severe acute pyelonephritis (mnemonic: "POSTCARDS"). Sloughed necrotic papillae can obstruct the ureter.',
    meshName: 'renal-medulla',
    color: '#581c87',
    explodedOffset: [0.35, 0.0, -0.15],
    hierarchyLevel: 'organ',
    oxygenation: 'mixed',
    circulationLoop: 'systemic'
  },
  {
    id: 'renal-columns',
    name: 'Renal Columns of Bertin',
    scientificName: 'Columnae renales',
    category: 'Renal Parenchyma',
    description: 'Substantial bands of cortical tissue extending deeply inward between adjacent renal pyramids toward the renal sinus. Transmitted through by interlobar arteries and veins.',
    function: 'Provides structural support to the renal parenchyma and anchors the interlobar blood vessels transitioning from the renal sinus into the arcuate vessels at the corticomedullary junction.',
    clinicalNotes: 'A hypertrophied column of Bertin is a common anatomical pseudotumor on ultrasound or CT, frequently mistaken by inexperienced observers for renal cell carcinoma.',
    meshName: 'renal-columns',
    color: '#b91c1c',
    explodedOffset: [0.25, 0.15, -0.05],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'renal-papillae',
    name: 'Renal Papillae (Ducts of Bellini)',
    scientificName: 'Papillae renales',
    category: 'Collecting Duct System',
    description: 'The rounded apices of the renal pyramids projecting into the lumen of the minor calyces. Each papilla is perforated by 10–25 microscopic openings of the terminal papillary collecting ducts of Bellini (area cribrosa).',
    function: 'Drips final concentrated urine into the minor calyces, marking the final exit point where urine composition can no longer be modified by tubular transport.',
    clinicalNotes: 'Site of Randall’s plaques: subepithelial calcium phosphate deposits at the tip of renal papillae that act as the nucleating nidus for calcium oxalate kidney stones (nephrolithiasis).',
    meshName: 'renal-papillae',
    color: '#f87171',
    explodedOffset: [0.15, 0.0, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'mixed',
    circulationLoop: 'systemic'
  },
  {
    id: 'major-calyces',
    name: 'Minor & Major Calyces',
    scientificName: 'Calyces renales minores et majores',
    category: 'Urinary Tract',
    description: 'Funnel-shaped muscular tubes. 8 to 18 cup-like minor calyces enclose each renal papilla; 2 to 3 minor calyces unite to form each major calyx (superior, middle, inferior).',
    function: 'Propels freshly formed urine from the renal papillae into the renal pelvis via rhythmic peristaltic contractions of smooth muscle fibers (intrinsic pacemakers) in the calyx walls.',
    clinicalNotes: 'Staghorn calculi (struvite / magnesium ammonium phosphate stones caused by urease-producing Proteus or Klebsiella infections) cast a complete radio-opaque mold of the renal pelvis and branching calyces.',
    meshName: 'major-calyces',
    color: '#fbbf24',
    explodedOffset: [-0.15, 0.1, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'mixed',
    circulationLoop: 'systemic'
  },
  {
    id: 'renal-pelvis',
    name: 'Renal Pelvis & Ureter',
    scientificName: 'Pelvis renalis et ureter',
    category: 'Urinary Tract',
    description: 'Broad, flat funnel-shaped sac formed by the convergence of the major calyces in the renal sinus. Tapers inferomedially at the hilum into the ureter at the ureteropelvic junction (UPJ).',
    function: 'Acts as the central collecting funnel for all urine formed in the kidney; conducts urine down the retroperitoneal space into the urinary bladder via high-amplitude peristaltic waves.',
    clinicalNotes: 'Ureteropelvic junction (UPJ) obstruction is the most common cause of congenital pediatric hydronephrosis. Kidney stones commonly lodge at the UPJ, the pelvic brim crossing of iliac vessels, and the ureterovesical junction (UVJ).',
    meshName: 'renal-pelvis',
    color: '#ca8a04',
    explodedOffset: [-0.45, -0.35, -0.1],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'renal-artery',
    name: 'Renal Artery & Segmental Branches',
    scientificName: 'Arteria renalis',
    category: 'Renal Vasculature',
    description: 'Paired large arterial trunk arising from the lateral aspect of the abdominal aorta below the superior mesenteric artery at vertebral level L1/L2. Divides into 5 segmental end-arteries (apical, upper anterior, middle anterior, lower anterior, posterior).',
    function: 'Delivers 20% to 25% of total resting cardiac output (~1,200 mL/min) to the kidneys for continuous metabolic ultrafiltration and acid-base regulation.',
    clinicalNotes: 'Renal artery stenosis (caused by atherosclerosis in older men or fibromuscular dysplasia in young women) causes secondary renovascular hypertension via hyperreninemia (Goldblatt kidney mechanism).',
    meshName: 'renal-artery',
    color: '#ef4444',
    explodedOffset: [-0.65, 0.15, -0.15],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'renal-vein',
    name: 'Renal Vein',
    scientificName: 'Vena renalis',
    category: 'Renal Vasculature',
    description: 'Large venous trunk draining the renal microvasculature into the inferior vena cava. Left renal vein is three times longer than the right (~7.5 cm vs 2.5 cm), crossing the aorta beneath the SMA ("nutcracker" anatomical relation).',
    function: 'Returns filtered deoxygenated blood to systemic circulation. The left renal vein additionally receives the left gonadal (testicular/ovarian) vein, left inferior phrenic vein, and left suprarenal vein.',
    clinicalNotes: 'Nutcracker syndrome: compression of the left renal vein between the SMA and abdominal aorta, causing left flank pain, pelvic congestion, and left-sided varicocele in males with microscopic hematuria.',
    meshName: 'renal-vein',
    color: '#3b82f6',
    explodedOffset: [-0.65, 0.25, 0.25],
    hierarchyLevel: 'organ',
    oxygenation: 'deoxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'nephron-unit',
    name: 'Microscopic Nephron Unit (Juxtamedullary Nephron)',
    scientificName: 'Nephronum',
    category: 'Microscopic Functional Unit',
    description: 'The fundamental structural and functional unit of the kidney (~1 to 1.2 million per human kidney). Comprises Bowman’s capsule, glomerulus, Proximal Convoluted Tubule (PCT), Loop of Henle, Distal Convoluted Tubule (DCT), and Collecting Duct.',
    function: 'Performs glomerular filtration (GFR 125 mL/min = 180 L/day), tubular reabsorption of 99% of filtered fluid and essential solutes, and tubular secretion of hydrogen ions, potassium, ammonium, and organic acids/bases.',
    clinicalNotes: 'Chronic Kidney Disease (CKD) results from progressive nephron loss. When GFR falls below 15 mL/min/1.73m² (Stage 5 CKD / End-Stage Renal Disease), renal replacement therapy (hemodialysis or kidney transplantation) becomes life-saving.',
    meshName: 'nephron-unit',
    color: '#fb923c',
    explodedOffset: [1.25, 0.35, 0.2],
    hierarchyLevel: 'tissue',
    oxygenation: 'mixed',
    circulationLoop: 'systemic'
  }
];

export const BIO_010_KIDNEY_MODEL: BiologicalModelEntry = {
  id: 'BIO-010',
  name: 'Human Kidney',
  scientificName: 'Ren humanum',
  category: 'Organ',
  status: 'integrated',
  thumbnailUrl: '/models/learning-lab/kidney-biomedical.glb',
  assetPath: '/models/learning-lab/kidney-biomedical.glb',
  description: 'High-fidelity, medically validated 3D anatomical model of the human kidney (Ren), the central organ of the urinary system maintaining fluid, electrolyte, and acid-base homeostasis while filtering nitrogenous metabolic wastes. Features authentic bean-shaped gross anatomy with translucent renal capsule, medial hilum transmitting the renal artery, renal vein, and ureter, a detailed internal coronal cutaway revealing the outer granular renal cortex, 8 conical medullary pyramids of Malpighian with renal columns of Bertin, renal papillae, minor and major calyces, funnel-shaped renal pelvis, and an educational microscopic juxtamedullary nephron unit illustrating glomerulus, Bowman’s capsule, PCT, Loop of Henle, DCT, and collecting duct.',
  keyStructures: [
    'Renal Fibrous Capsule',
    'Renal Cortex (Outer Zone)',
    'Medullary Pyramids (Renal Medulla)',
    'Renal Columns of Bertin',
    'Minor & Major Calyces',
    'Renal Pelvis (Pyelon)',
    'Ureter (Ureteropelvic Junction)',
    'Renal Artery (Interlobar Branches)',
    'Renal Vein (Interlobar Confluence)',
    'Microscopic Functional Nephron'
  ],
  meshCount: 10,
  supportsExplodedView: true,
  supportsSystemOpacity: true,
  supportsHierarchy: true,
  structures: KIDNEY_STRUCTURES,
  attribution: {
    source: 'BioDigital Human™ Reference, NIH 3D Print Exchange & Visible Human Renal Architecture',
    creator: 'BioSphere Medical Anatomy Team / NIH 3D Exchange',
    license: 'Creative Commons Attribution 4.0 (CC BY 4.0)',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    originalUrl: 'https://human.biodigital.com/view?id=the-kidneys',
    downloadUrl: '/models/learning-lab/kidney-biomedical.glb',
    notes: 'High-fidelity anatomical 3D kidney model with coronal cutaway showing outer cortex, medullary pyramids of Malpighi, columns of Bertin, minor/major calyces, renal pelvis, hilum vasculature, and microscopic nephron.'
  },
  hierarchy: {
    organ: {
      level: 'organ',
      name: 'Human Kidney & Urinary Tract',
      scientificName: 'Ren et apparatus urinarius',
      category: 'Organ',
      summary: 'Retroperitoneal bean-shaped organs (120-170 g each) situated between T12-L3 vertebrae. Each kidney receives 20-25% of cardiac output to filter 180 liters of primary filtrate daily.',
      keyFeatures: [
        'Outer Cortex & Inner Medulla: 8 conical pyramids separated by renal columns of Bertin',
        'Pelvicalyceal System: Minor calyces coalesce into major calyces and renal pelvis, draining into the ureter',
        'Renal Hilum: Transmits renal vein (anterior), renal artery, and renal pelvis (posterior)'
      ],
      physiologicalRole: 'Regulates extracellular fluid volume, systemic arterial pressure (via RAAS), plasma osmolarity, electrolyte concentrations (Na+, K+, HCO3-), and excretes urea, uric acid, and creatinine.',
      highYieldExamNote: 'NEET/Medical Focus: Retroperitoneal location (T12-L3); Right kidney slightly lower than left due to liver; Normal GFR = 125 mL/min (180 L/day); 99% of filtrate reabsorbed; Erythropoietin and 1,25-(OH)2 vitamin D3 activation.'
    },
    tissue: {
      level: 'tissue',
      name: 'Renal Parenchyma & Nephron System',
      scientificName: 'Parenchyma renale et systema nephroni',
      category: 'Tissue',
      summary: 'Cortical and juxtamedullary nephrons (~1 million per kidney) embedded within interstitial tissue, interconnected by peritubular capillaries and vasa recta.',
      keyFeatures: [
        'Malpighian Body: Glomerular capillary tuft enclosed within Bowman’s capsule',
        'Tubular Segments: Proximal convoluted tubule (PCT), Loop of Henle (descending thin & ascending thick limbs), Distal convoluted tubule (DCT)',
        'Collecting System: Cortical and medullary collecting ducts emptying at renal papillae into minor calyces'
      ],
      physiologicalRole: 'Countercurrent multiplication in the Loop of Henle creates a hyperosmotic medullary gradient (300 to 1200 mOsm/kg), enabling ADH-dependent water reabsorption.',
      highYieldExamNote: 'NEET/Medical Focus: Cortical nephrons (85%, short loop of Henle) vs Juxtamedullary nephrons (15%, long loop dipping deep into medulla, essential for concentrating urine via vasa recta countercurrent exchanger).'
    },
    cell: {
      level: 'cell',
      name: 'Podocytes & Tubular Epithelium',
      scientificName: 'Podocytus et epitheliocytus tubuli',
      category: 'Cell',
      summary: 'Visceral epithelial podocytes forming glomerular filtration slits, alongside specialized cuboidal epithelial cells along the proximal and distal nephron tubules.',
      keyFeatures: [
        'Podocytes: Interdigitating pedicels with nephrin filtration slits (size limit ~70 kDa, repelling negatively charged albumin)',
        'PCT Epithelium: Simple cuboidal cells with dense microvillar brush border and basolateral Na+/K+-ATPase pumps',
        'Macula Densa: Specialized DCT cells sensing luminal NaCl and signaling juxtaglomerular cells to secrete renin'
      ],
      physiologicalRole: 'Maintains size- and charge-selective filtration barrier and executes transepithelial active and secondary active transport of solutes.',
      highYieldExamNote: 'NEET/Medical Focus: SGLT2 transporters in PCT reabsorb 100% of glucose below renal threshold (180 mg/dL); Podocyte effacement causes nephrotic syndrome (proteinuria); JGA regulates renin secretion.'
    }
  }
};

