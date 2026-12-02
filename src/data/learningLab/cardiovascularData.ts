import type { AnatomicalStructure, SimulationDefinition } from './learningLabTypes';

export const CARDIOVASCULAR_STRUCTURES: AnatomicalStructure[] = [
  // ==========================================
  // 1. ORGAN LEVEL - COMPLETE HEART & CHAMBERS
  // ==========================================
  {
    id: 'human_heart',
    name: 'Complete Human Heart',
    scientificName: 'Cor humanum',
    category: 'Heart Chambers',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    childStructureIds: ['right_atrium', 'left_atrium', 'right_ventricle', 'left_ventricle', 'septum', 'myocardium'],
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'cardiac_muscle_tissue',
        label: 'Examine Cardiac Muscle Tissue',
        description: 'Explore the microscopic branching muscle fibers, striations, and intercalated discs forming the heart wall.'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'cardiomyocyte_cell',
        label: 'Examine Cardiomyocyte Cells',
        description: 'Explore individual contractile cardiac muscle cells, central nucleus, myofibrils, and sarcomeres.'
      }
    ],
    modelMetadata: {
      modelName: 'Human Heart 3D Model',
      biologicalLevel: 'organ',
      sourceUrl: 'https://3d.nih.gov/entries/download/22787/2',
      creator: 'NIH 3D Anatomical Repository',
      license: 'Public Domain (US Government Work)',
      attribution: 'National Institutes of Health (NIH) 3D Exchange Model Collection',
      fileFormat: 'glTF 2.0 Binary (.glb)',
      modelFileLocation: '/models/learning-lab/heart-nih3d.glb'
    },
    location: 'Middle mediastinum of the thoracic cavity, posterior to the sternum, tilted toward the left.',
    description: 'Four-chambered muscular organ operating as a synchronized electromechanical double pump for the pulmonary and systemic circulations.',
    anatomy: 'Composed of 4 chambers (right and left atria, right and left ventricles), 4 one-way valves, thick muscular myocardium, interatrial and interventricular septa, enveloped by pericardium.',
    functionDescription: 'Beats ~100,000 times daily, propelling ~7,500 liters of blood per day to oxygenate lungs and continuously nourish all bodily tissues.',
    connections: ['aorta', 'superior_vena_cava', 'inferior_vena_cava', 'pulmonary_arteries', 'pulmonary_veins', 'coronary_arteries'],
    circulationRole: 'Central muscular motor and hemodynamic driving force of the human cardiovascular system.',
    oxygenRich: true,
    color: '#e11d48',
    cameraPosition: [0.0, 0.4, 4.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'organ_complete_heart',
    tags: ['organ', 'heart', 'pump', 'cardiovascular', 'organ_level']
  },
  {
    id: 'right_atrium',
    name: 'Right Atrium',
    scientificName: 'Atrium dextrum',
    category: 'Heart Chambers',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'cardiac_muscle_tissue',
        label: 'Explore Atrial Myocardium Tissue'
      }
    ],
    location: 'Right upper quadrant of the heart, forming the right cardiac border.',
    description: 'Thin-walled receiving chamber that collects deoxygenated systemic venous return.',
    anatomy: 'Contains sinus venarum, pectinate muscles in the auricle, crista terminalis, fossa ovalis, and openings for SVC, IVC, and coronary sinus.',
    functionDescription: 'Receives deoxygenated blood from systemic circulation; contracts during atrial systole to pump blood across tricuspid valve into right ventricle.',
    connections: ['superior_vena_cava', 'inferior_vena_cava', 'tricuspid_valve', 'coronary_arteries'],
    circulationRole: 'Gateway for systemic deoxygenated venous return entering the pulmonary circuit.',
    oxygenRich: false,
    color: '#3b82f6',
    cameraPosition: [1.8, 1.2, 3.2],
    cameraTarget: [0.6, 0.4, 0.1],
    meshType: 'chamber_ra',
    tags: ['heart', 'chamber', 'deoxygenated', 'atrium', 'systemic_return']
  },
  {
    id: 'right_ventricle',
    name: 'Right Ventricle',
    scientificName: 'Ventriculus dexter',
    category: 'Heart Chambers',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'cardiac_muscle_tissue',
        label: 'Explore Ventricular Myocardium'
      }
    ],
    location: 'Anterior and inferior aspect of the heart, directly behind the sternum.',
    description: 'Crescent-shaped muscular chamber responsible for low-resistance pulmonary perfusion.',
    anatomy: 'Possesses trabeculae carneae, three papillary muscles anchored via chordae tendineae to tricuspid valve, moderator band, and infundibulum leading to pulmonary valve.',
    functionDescription: 'Ejects deoxygenated blood under low pressure (~25/8 mmHg) through the pulmonary valve into the pulmonary trunk toward the lungs.',
    connections: ['tricuspid_valve', 'pulmonary_valve', 'septum', 'myocardium'],
    circulationRole: 'Primary pump of the pulmonary circulation loop.',
    oxygenRich: false,
    color: '#2563eb',
    cameraPosition: [1.6, -0.4, 3.4],
    cameraTarget: [0.4, -0.3, 0.2],
    meshType: 'chamber_rv',
    tags: ['heart', 'chamber', 'ventricle', 'pulmonary_pump']
  },
  {
    id: 'left_atrium',
    name: 'Left Atrium',
    scientificName: 'Atrium sinistrum',
    category: 'Heart Chambers',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'cardiac_muscle_tissue',
        label: 'Explore Left Atrial Wall'
      }
    ],
    location: 'Posterior base of the heart, anterior to esophagus and descending aorta.',
    description: 'Smooth-walled receiving chamber collecting fresh oxygenated blood from all four pulmonary veins.',
    anatomy: 'Smooth-walled due to embryonic pulmonary vein incorporation; auricle contains pectinate muscles. Separated from right atrium by interatrial septum.',
    functionDescription: 'Collects fully oxygenated blood from pulmonary veins; during ventricular diastole and atrial systole, propels blood across mitral valve into left ventricle.',
    connections: ['pulmonary_veins', 'mitral_valve'],
    circulationRole: 'Receiver of oxygenated blood returning from the alveolar-capillary network.',
    oxygenRich: true,
    color: '#ef4444',
    cameraPosition: [-1.8, 1.4, 3.0],
    cameraTarget: [-0.5, 0.5, -0.1],
    meshType: 'chamber_la',
    tags: ['heart', 'chamber', 'oxygenated', 'atrium', 'pulmonary_return']
  },
  {
    id: 'left_ventricle',
    name: 'Left Ventricle',
    scientificName: 'Ventriculus sinister',
    category: 'Heart Chambers',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'cardiac_muscle_tissue',
        label: 'Explore Thick Left Ventricular Myocardium'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'cardiomyocyte_cell',
        label: 'Explore Left Ventricular Cardiomyocytes'
      }
    ],
    location: 'Left inferolateral aspect of the heart, forming the apex cordis.',
    description: 'Thick, conical high-pressure chamber generating systemic systolic arterial pressure.',
    anatomy: 'Myocardial wall is 3 times thicker (8-12 mm) than right ventricle to overcome systemic vascular resistance. Houses two robust papillary muscles securing mitral valve.',
    functionDescription: 'Generates peak systolic ejection pressures (~120 mmHg) forcing oxygenated blood past the aortic valve into ascending aorta and entire body.',
    connections: ['mitral_valve', 'aortic_valve', 'septum', 'myocardium'],
    circulationRole: 'Chief systemic pump supplying all metabolic tissue beds of the body.',
    oxygenRich: true,
    color: '#dc2626',
    cameraPosition: [-1.6, -0.6, 3.6],
    cameraTarget: [-0.4, -0.5, 0.1],
    meshType: 'chamber_lv',
    tags: ['heart', 'chamber', 'ventricle', 'systemic_pump', 'high_pressure']
  },
  {
    id: 'septum',
    name: 'Interventricular Septum',
    scientificName: 'Septum interventriculare',
    category: 'Heart Chambers',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    location: 'Central muscular and membranous dividing wall between right and left ventricles.',
    description: 'Stout partition maintaining strict physical separation between deoxygenated and oxygenated ventricular cavities.',
    anatomy: 'Thick muscular portion inferiorly and thin membranous portion superiorly. Traversed by the bundle of His and bundle branches.',
    functionDescription: 'Prevents mixing of desaturated venous blood and saturated arterial blood; contributes to left ventricular torsional twisting during systole.',
    connections: ['right_ventricle', 'left_ventricle', 'myocardium'],
    circulationRole: 'Essential partition ensuring high-efficiency double circulation.',
    oxygenRich: true,
    color: '#b91c1c',
    cameraPosition: [0.0, -0.2, 3.0],
    cameraTarget: [0.0, -0.2, 0.0],
    meshType: 'septum',
    tags: ['heart', 'partition', 'septum', 'conduction']
  },
  {
    id: 'myocardium',
    name: 'Myocardium',
    scientificName: 'Myocardium',
    category: 'Heart Wall',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'cardiac_muscle_tissue',
        label: 'Explore Microscopic Cardiac Muscle Tissue',
        description: 'View branching muscle fibers, striations, and intercalated discs.'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'cardiomyocyte_cell',
        label: 'Explore Cardiomyocyte Cells',
        description: 'View the individual contractile cells with myofibrils and sarcomeres.'
      }
    ],
    location: 'Middle and thickest structural layer of the heart wall.',
    description: 'Specialized involuntary striated cardiac muscle tissue with intercalated discs.',
    anatomy: 'Formed of branching cardiomyocytes interconnected via gap junctions and desmosomes forming a functional syncytium in helical spiraling bundles.',
    functionDescription: 'Generates forceful, coordinated rhythmic contractile twitches (systole) and relaxation (diastole) driven by cardiac pacemaker potentials.',
    connections: ['endocardium', 'pericardium', 'coronary_arteries'],
    circulationRole: 'Contractile motor driving the entire cardiovascular circulatory engine.',
    oxygenRich: true,
    color: '#991b1b',
    cameraPosition: [0.0, 0.0, 3.5],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'myocardium',
    tags: ['heart', 'wall', 'muscle', 'cardiomyocyte', 'contractile']
  },
  {
    id: 'endocardium',
    name: 'Endocardium',
    scientificName: 'Endocardium',
    category: 'Heart Wall',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'endothelium',
        label: 'Explore Endothelial Lining'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'endothelial_cell',
        label: 'Explore Endothelial Cells'
      }
    ],
    location: 'Innermost endothelial lining covering internal surfaces of all cardiac chambers and valves.',
    description: 'Smooth, non-thrombogenic single layer of squamous endothelial cells and subendothelial connective tissue.',
    anatomy: 'Continuous with vascular endothelium of great vessels; covers papillary muscles, chordae tendineae, and cardiac valves. Rich in Purkinje fibers.',
    functionDescription: 'Minimizes friction for intracardiac blood flow, prevents platelet activation/clotting, and regulates myocardial contractility.',
    connections: ['myocardium', 'tricuspid_valve', 'mitral_valve', 'aortic_valve', 'pulmonary_valve'],
    circulationRole: 'Protective hemodynamic lining guaranteeing laminar, clot-free intraventricular flow.',
    oxygenRich: true,
    color: '#f87171',
    cameraPosition: [0.2, -0.1, 2.8],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'endocardium',
    tags: ['heart', 'wall', 'endothelium', 'lining']
  },
  {
    id: 'pericardium',
    name: 'Pericardium',
    scientificName: 'Pericardium',
    category: 'Heart Wall',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    location: 'External fibroserous sac encasing the entire heart and roots of great vessels.',
    description: 'Tough outer fibrous pericardium lined by two-layered serous pericardium (parietal and visceral/epicardium).',
    anatomy: 'Contains pericardial cavity with 15-50 mL of lubricating serous fluid. Anchored to central tendon of diaphragm and sternum.',
    functionDescription: 'Prevents acute cardiac overdistension, anchors heart in mediastinum, and shields against mechanical friction during continuous beating.',
    connections: ['myocardium', 'aorta', 'superior_vena_cava'],
    circulationRole: 'Mechanical protective containment optimizing diastolic filling mechanics.',
    oxygenRich: false,
    color: '#cbd5e1',
    cameraPosition: [0.0, 0.0, 4.2],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'pericardium',
    tags: ['heart', 'protective', 'sac', 'serous']
  },
  {
    id: 'coronary_arteries',
    name: 'Coronary Arteries',
    scientificName: 'Arteriae coronariae (dextra et sinistra)',
    category: 'Heart Vasculature',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    location: 'Epicardial surface of the heart, originating from aortic sinuses of Valsalva above aortic valve.',
    description: 'Arterial vascular network dedicated to perfusing the high-metabolic-demand myocardium.',
    anatomy: 'Left Coronary Artery (LAD and Circumflex) and Right Coronary Artery (Marginal and PDA).',
    functionDescription: 'Delivers oxygen-rich and nutrient-dense blood to cardiomyocytes, primarily during ventricular diastole.',
    connections: ['aorta', 'myocardium'],
    circulationRole: 'Nutrient and oxygen lifeline for the myocardium.',
    oxygenRich: true,
    color: '#f43f5e',
    cameraPosition: [-0.6, 0.3, 2.5],
    cameraTarget: [-0.1, 0.1, 0.2],
    meshType: 'coronary_vessels',
    tags: ['heart', 'artery', 'myocardial_perfusion', 'oxygenated']
  },

  // ==========================================
  // 1. ORGAN LEVEL - CARDIAC VALVES
  // ==========================================
  {
    id: 'tricuspid_valve',
    name: 'Tricuspid Valve',
    scientificName: 'Valva atrioventricularis dextra',
    category: 'Cardiac Valves',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    location: 'Right atrioventricular orifice between right atrium and right ventricle.',
    description: 'Three-cusped atrioventricular valve (anterior, posterior, and septal cusps).',
    anatomy: 'Cusps tethered to ventricular papillary muscles via tough fibrous chordae tendineae preventing systolic prolapse into right atrium.',
    functionDescription: 'Opens during ventricular diastole to permit right atrial blood flow into right ventricle; snaps shut during ventricular systole (producing S1 heart sound).',
    connections: ['right_atrium', 'right_ventricle'],
    circulationRole: 'Enforces strictly unidirectional flow from right atrium to right ventricle.',
    oxygenRich: false,
    color: '#60a5fa',
    cameraPosition: [1.2, 0.3, 2.2],
    cameraTarget: [0.4, 0.1, 0.1],
    meshType: 'valve_tricuspid',
    tags: ['valve', 'atrioventricular', 'heart', 'systole', 'deoxygenated']
  },
  {
    id: 'pulmonary_valve',
    name: 'Pulmonary Valve',
    scientificName: 'Valva trunci pulmonalis',
    category: 'Cardiac Valves',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    location: 'Orifice between right ventricular infundibulum and pulmonary trunk.',
    description: 'Tri-leaflet semilunar valve (anterior, left, right semilunar cusps).',
    anatomy: 'Pocket-like crescent cusps with central nodules and lunules that coapt precisely under backpressure without chordae tendineae.',
    functionDescription: 'Forces open when right ventricular pressure exceeds pulmonary arterial pressure (~15 mmHg); snaps shut when ventricle relaxes, preventing regurgitation (S2 sound).',
    connections: ['right_ventricle', 'pulmonary_arteries'],
    circulationRole: 'Regulates unidirectional outflow from right ventricle into pulmonary circulation.',
    oxygenRich: false,
    color: '#38bdf8',
    cameraPosition: [0.6, 1.4, 2.4],
    cameraTarget: [0.2, 0.8, 0.2],
    meshType: 'valve_pulmonary',
    tags: ['valve', 'semilunar', 'heart', 'pulmonary']
  },
  {
    id: 'mitral_valve',
    name: 'Mitral Valve (Bicuspid Valve)',
    scientificName: 'Valva atrioventricularis sinistra / Valva bicuspidalis',
    category: 'Cardiac Valves',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    location: 'Left atrioventricular orifice between left atrium and left ventricle.',
    description: 'High-strength dual-leaflet valve (anterior and posterior cusps) shaped like a bishop’s miter.',
    anatomy: 'Attached to collagenous fibrous annulus fibrosus and anchored to two left ventricular papillary muscles by strong chordae tendineae.',
    functionDescription: 'Opens during diastole to fill left ventricle; withstands intense peak systolic ventricular pressures (~120 mmHg) without regurgitation.',
    connections: ['left_atrium', 'left_ventricle'],
    circulationRole: 'Maintains unidirectional flow under high systemic pressure gradient.',
    oxygenRich: true,
    color: '#fb7185',
    cameraPosition: [-1.2, 0.4, 2.2],
    cameraTarget: [-0.3, 0.1, 0.0],
    meshType: 'valve_mitral',
    tags: ['valve', 'atrioventricular', 'heart', 'high_pressure', 'oxygenated']
  },
  {
    id: 'aortic_valve',
    name: 'Aortic Valve',
    scientificName: 'Valva aortae',
    category: 'Cardiac Valves',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'human_heart',
    location: 'Junction between left ventricular outflow tract and ascending aorta.',
    description: 'Heavy-duty tri-leaflet semilunar valve (right coronary, left coronary, and non-coronary cusps).',
    anatomy: 'Three pocket cusps facing upward into aortic root; each cusp backs a dilated pocket called an aortic sinus of Valsalva.',
    functionDescription: 'Opens widely when left ventricular pressure surges above diastolic aortic pressure (~80 mmHg); snaps shut at end-systole (closing click creates S2 aortic component).',
    connections: ['left_ventricle', 'aorta', 'ascending_aorta'],
    circulationRole: 'Primary gatekeeper for the entire systemic arterial circulation.',
    oxygenRich: true,
    color: '#f87171',
    cameraPosition: [-0.4, 0.9, 2.3],
    cameraTarget: [-0.1, 0.5, 0.1],
    meshType: 'valve_aortic',
    tags: ['valve', 'semilunar', 'heart', 'systemic_gatekeeper', 'oxygenated']
  },

  // ==========================================
  // 1. ORGAN LEVEL - MAJOR ARTERIES & LUNGS
  // ==========================================
  {
    id: 'aorta',
    name: 'Aorta',
    scientificName: 'Aorta',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'arterial_wall_layers',
        label: 'Examine Arterial Wall Layers',
        description: 'Explore the Tunica Intima, Tunica Media, and Tunica Adventitia concentric tissue layers.'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'endothelial_cell',
        label: 'Examine Endothelial & Smooth Muscle Cells'
      }
    ],
    location: 'Originates at the base of the left ventricle and arches through superior and posterior mediastinum into abdomen.',
    description: 'Largest elastic artery in the human body, functioning as an elastic pressure reservoir (Windkessel effect).',
    anatomy: 'Broad lumen (~2.5 cm diameter) with thick tunica media filled with concentric fenestrated elastic lamellae. Divided into ascending aorta, aortic arch, descending thoracic, and abdominal aorta.',
    functionDescription: 'Expands during systole to absorb pressure surge and recoils elastically during diastole to sustain continuous downstream capillary perfusion.',
    connections: ['aortic_valve', 'ascending_aorta', 'aortic_arch', 'descending_aorta'],
    circulationRole: 'Master trunk distributing oxygen-rich blood to every organ system.',
    oxygenRich: true,
    color: '#e11d48',
    cameraPosition: [-0.2, 1.8, 3.8],
    cameraTarget: [0.0, 0.8, 0.0],
    meshType: 'vessel_aorta_trunk',
    tags: ['artery', 'aorta', 'elastic', 'windkessel', 'oxygenated']
  },
  {
    id: 'ascending_aorta',
    name: 'Ascending Aorta',
    scientificName: 'Pars ascendens aortae',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'aorta',
    location: 'Arises from aortic orifice of left ventricle to level of sternal angle (T4).',
    description: 'Initial vertical segment of the aorta contained within pericardial sheath.',
    anatomy: 'About 5 cm long; begins with bulbous aortic root featuring aortic sinuses giving rise to coronary arteries.',
    functionDescription: 'Receives direct stroke volume from left ventricle (~70 mL per beat) and dampens systolic surge.',
    connections: ['aortic_valve', 'aorta', 'coronary_arteries', 'aortic_arch'],
    circulationRole: 'First systemic conduction conduit carrying fresh stroke volume.',
    oxygenRich: true,
    color: '#e11d48',
    cameraPosition: [-0.3, 1.3, 2.8],
    cameraTarget: [0.0, 0.6, 0.1],
    meshType: 'vessel_ascending_aorta',
    tags: ['artery', 'aorta', 'oxygenated']
  },
  {
    id: 'aortic_arch',
    name: 'Aortic Arch',
    scientificName: 'Arcus aortae',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'aorta',
    location: 'Superior mediastinum, arching posteriorly and leftward over pulmonary bifurcation.',
    description: 'Curved segment giving rise to primary branches supplying head, neck, and upper limbs.',
    anatomy: 'Gives rise to Brachiocephalic trunk, Left Common Carotid, and Left Subclavian artery. Contains baroreceptors and chemoreceptors.',
    functionDescription: 'Directs oxygenated blood superiorly to cerebral and brachial beds while bending downward into descending aorta.',
    connections: ['ascending_aorta', 'carotid_arteries', 'subclavian_arteries', 'descending_aorta'],
    circulationRole: 'Primary distribution junction for cerebral, cervical, and brachial perfusion.',
    oxygenRich: true,
    color: '#be123c',
    cameraPosition: [-0.1, 2.2, 3.0],
    cameraTarget: [0.0, 1.4, 0.0],
    meshType: 'vessel_aortic_arch',
    tags: ['artery', 'aorta', 'arch', 'baroreceptor', 'cerebral_supply']
  },
  {
    id: 'descending_aorta',
    name: 'Descending Aorta',
    scientificName: 'Aorta descendens',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    parentStructureId: 'aorta',
    location: 'Runs along left side of vertebral column through posterior thorax and aortic hiatus into abdomen.',
    description: 'Longest segment of aorta supplying chest wall, abdominal viscera, pelvis, and lower extremities.',
    anatomy: 'Subdivided into Thoracic Aorta and Abdominal Aorta (terminating at L4 bifurcation into common iliacs).',
    functionDescription: 'Conveys oxygenated blood from chest into abdominal and lower limb networks under high pressure.',
    connections: ['aortic_arch', 'renal_arteries', 'iliac_arteries'],
    circulationRole: 'Main downstream conduction highway for viscera and lower extremities.',
    oxygenRich: true,
    color: '#be123c',
    cameraPosition: [-0.2, -1.0, 3.8],
    cameraTarget: [0.0, -1.0, 0.0],
    meshType: 'vessel_descending_aorta',
    tags: ['artery', 'aorta', 'thoracic', 'abdominal']
  },
  {
    id: 'pulmonary_arteries',
    name: 'Pulmonary Arteries (Right & Left)',
    scientificName: 'Arteriae pulmonales (dextra et sinistra)',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Branches from pulmonary trunk beneath aortic arch, entering lung hila.',
    description: 'The ONLY postnatal arteries that carry DEOXYGENATED blood in the human body.',
    anatomy: 'Bifurcates into Right Pulmonary Artery (passes posterior to ascending aorta and SVC) and Left Pulmonary Artery.',
    functionDescription: 'Carries total right ventricular output of carbon dioxide-rich blood to the alveolar capillary networks for gas exchange.',
    connections: ['pulmonary_valve', 'right_ventricle', 'lungs', 'capillaries'],
    circulationRole: 'Conveyor of deoxygenated blood into pulmonary gas exchange circuit.',
    oxygenRich: false,
    color: '#0284c7',
    cameraPosition: [0.1, 1.5, 3.0],
    cameraTarget: [0.0, 0.9, 0.0],
    meshType: 'vessel_pulmonary_arteries',
    tags: ['artery', 'pulmonary', 'deoxygenated', 'gas_exchange']
  },
  {
    id: 'carotid_arteries',
    name: 'Carotid Arteries',
    scientificName: 'Arteriae carotides communes',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Ascends vertically within carotid sheath on either side of neck.',
    description: 'Principal bilateral arterial conduits supplying brain, face, and head structures.',
    anatomy: 'Bifurcates at C4 into Internal Carotid (enters cranium for circle of Willis) and External Carotid.',
    functionDescription: 'Maintains uninterrupted cerebral blood flow (~750 mL/min); carotid sinus baroreceptors monitor systemic BP.',
    connections: ['aortic_arch', 'capillaries'],
    circulationRole: 'Essential arterial supply for central cerebral metabolism.',
    oxygenRich: true,
    color: '#f43f5e',
    cameraPosition: [0.0, 3.2, 2.6],
    cameraTarget: [0.0, 2.2, 0.0],
    meshType: 'vessel_carotids',
    tags: ['artery', 'carotid', 'cerebral', 'oxygenated']
  },
  {
    id: 'subclavian_arteries',
    name: 'Subclavian Arteries',
    scientificName: 'Arteriae subclaviae',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Passes arched over first rib beneath clavicle toward axilla.',
    description: 'Major arterial source for upper limbs, chest wall, and posterior brain via vertebral arteries.',
    anatomy: 'Gives vertebral, internal thoracic, and thyrocervical branches; continues as axillary artery.',
    functionDescription: 'Provides arterial flow to upper limbs and posterior cerebral circulation.',
    connections: ['aortic_arch', 'capillaries'],
    circulationRole: 'Upper limb and posterior brain arterial supply.',
    oxygenRich: true,
    color: '#e11d48',
    cameraPosition: [0.0, 2.0, 3.2],
    cameraTarget: [0.0, 1.5, 0.0],
    meshType: 'vessel_subclavian',
    tags: ['artery', 'upper_limb', 'oxygenated']
  },
  {
    id: 'renal_arteries',
    name: 'Renal Arteries',
    scientificName: 'Arteriae renales',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Branches laterally from abdominal aorta below SMA at L1/L2 level.',
    description: 'Large-caliber paired arteries supplying renal filtration networks (~20-25% of cardiac output).',
    anatomy: 'Right is longer, passing posterior to IVC; each splits into segmental branches entering renal hilum.',
    functionDescription: 'Delivers ~1.2 liters of blood per minute to glomeruli for filtration, fluid balance, and metabolic waste excretion.',
    connections: ['descending_aorta', 'capillaries'],
    circulationRole: 'Perfusion of renal filtration and systemic volume regulation system.',
    oxygenRich: true,
    color: '#e11d48',
    cameraPosition: [0.0, -1.2, 3.0],
    cameraTarget: [0.0, -1.2, 0.0],
    meshType: 'vessel_renal_arteries',
    tags: ['artery', 'renal', 'filtration', 'oxygenated']
  },
  {
    id: 'iliac_arteries',
    name: 'Common & External Iliac Arteries',
    scientificName: 'Arteriae iliacae communes et externae',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Arises at L4 aortic bifurcation and descends through pelvis to inguinal ligament.',
    description: 'Conduits distributing blood to pelvic viscera and lower extremities.',
    anatomy: 'Bifurcates into Internal Iliac (pelvic viscera) and External Iliac (becomes femoral artery).',
    functionDescription: 'Carries high-pressure pulsatile oxygenated blood into pelvic structures and legs.',
    connections: ['descending_aorta', 'femoral_arteries'],
    circulationRole: 'Pelvic and lower limb arterial gateway.',
    oxygenRich: true,
    color: '#e11d48',
    cameraPosition: [0.0, -2.5, 3.2],
    cameraTarget: [0.0, -2.4, 0.0],
    meshType: 'vessel_iliac_arteries',
    tags: ['artery', 'iliac', 'pelvis', 'oxygenated']
  },
  {
    id: 'femoral_arteries',
    name: 'Femoral Arteries',
    scientificName: 'Arteriae femorales',
    category: 'Major Arteries',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Enters anterior thigh through femoral triangle beneath inguinal ligament.',
    description: 'Primary arterial trunk of the lower extremity.',
    anatomy: 'Gives profunda femoris; traverses adductor canal to become popliteal artery behind knee.',
    functionDescription: 'Perfuses thigh musculature, femoral bone, and distal lower leg/foot vascular beds.',
    connections: ['iliac_arteries', 'arterioles'],
    circulationRole: 'Lower extremity muscular perfusion.',
    oxygenRich: true,
    color: '#e11d48',
    cameraPosition: [0.0, -4.0, 3.6],
    cameraTarget: [0.0, -3.8, 0.0],
    meshType: 'vessel_femoral_arteries',
    tags: ['artery', 'femoral', 'lower_limb', 'oxygenated']
  },
  {
    id: 'lungs',
    name: 'Lungs (Pulmonary Gas Exchange Organs)',
    scientificName: 'Pulmones (dexter et sinister)',
    category: 'Major Organs',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'capillary_wall',
        label: 'Examine Alveolar Capillary Membrane'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'rbc_cell',
        label: 'Examine Erythrocyte Gas Exchange'
      }
    ],
    location: 'Bilateral pleural cavities of the thorax, flanking the mediastinum and heart.',
    description: 'Paired conical respiratory organs where pulmonary deoxygenated blood is saturated with oxygen and sheds carbon dioxide.',
    anatomy: 'Right lung has 3 lobes (superior, middle, inferior); left lung has 2 lobes with cardiac notch. Contains 300 million alveoli wrapped in dense capillary meshworks.',
    functionDescription: 'Receives the entire right ventricular output via pulmonary arteries; performs alveolar-capillary gas exchange across the 0.5-micron blood-air barrier.',
    connections: ['pulmonary_arteries', 'pulmonary_veins', 'capillaries'],
    circulationRole: 'Essential respiratory partner of the cardiovascular system; re-oxygenates blood.',
    oxygenRich: true,
    color: '#ec4899',
    cameraPosition: [0.0, 0.8, 3.8],
    cameraTarget: [0.0, 0.4, 0.0],
    meshType: 'organ_lungs',
    tags: ['organ', 'lungs', 'pulmonary', 'alveoli', 'gas_exchange']
  },

  // ==========================================
  // 1. ORGAN LEVEL - MAJOR VEINS
  // ==========================================
  {
    id: 'superior_vena_cava',
    name: 'Superior Vena Cava (SVC)',
    scientificName: 'Vena cava superior',
    category: 'Major Veins',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Right superior mediastinum, formed by convergence of brachiocephalic veins.',
    description: 'Large-caliber, valve-less systemic vein returning blood from the upper half of the body.',
    anatomy: 'Approximately 7 cm long, 2 cm diameter; receives azygos vein before piercing pericardium to enter right atrium.',
    functionDescription: 'Drains desaturated venous blood from head, neck, upper extremities, and chest directly into posterosuperior right atrium.',
    connections: ['jugular_veins', 'subclavian_veins', 'right_atrium'],
    circulationRole: 'Main venous drain for the supra-diaphragmatic body.',
    oxygenRich: false,
    color: '#1d4ed8',
    cameraPosition: [1.2, 1.8, 2.8],
    cameraTarget: [0.5, 1.0, 0.1],
    meshType: 'vessel_svc',
    tags: ['vein', 'vena_cava', 'systemic_return', 'deoxygenated']
  },
  {
    id: 'inferior_vena_cava',
    name: 'Inferior Vena Cava (IVC)',
    scientificName: 'Vena cava inferior',
    category: 'Major Veins',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Ascends retroperitoneally along right anterolateral lumbar spine, pierces central tendon of diaphragm (T8).',
    description: 'Largest vein in the human body, draining all structures below the diaphragm.',
    anatomy: 'Formed at L5 by common iliac veins; receives renal, lumbar, and hepatic veins before entering posteroinferior right atrium.',
    functionDescription: 'Returns vast venous volume (~75% of venous return) from legs, pelvis, kidneys, and gut to right atrium.',
    connections: ['renal_veins', 'iliac_veins', 'right_atrium'],
    circulationRole: 'Main venous conduit for the sub-diaphragmatic body.',
    oxygenRich: false,
    color: '#1d4ed8',
    cameraPosition: [0.8, -1.2, 3.2],
    cameraTarget: [0.3, -0.8, 0.0],
    meshType: 'vessel_ivc',
    tags: ['vein', 'vena_cava', 'systemic_return', 'deoxygenated']
  },
  {
    id: 'pulmonary_veins',
    name: 'Pulmonary Veins (4 Vessels)',
    scientificName: 'Venae pulmonales (dextrae et sinistrae)',
    category: 'Major Veins',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Emerges from lung hila (2 superior, 2 inferior) into posterior wall of left atrium.',
    description: 'The ONLY postnatal veins that carry fully OXYGENATED blood in the human body.',
    anatomy: 'Four distinct vessels devoid of valves; open directly into smooth left atrial vestibule.',
    functionDescription: 'Transports freshly oxygenated blood (98-100% SaO2) from alveolar membranes back to left atrium for systemic distribution.',
    connections: ['lungs', 'capillaries', 'left_atrium'],
    circulationRole: 'Return conduit delivering freshly oxygenated blood to the left heart.',
    oxygenRich: true,
    color: '#f43f5e',
    cameraPosition: [-0.8, 1.2, 2.6],
    cameraTarget: [-0.3, 0.6, -0.1],
    meshType: 'vessel_pulmonary_veins',
    tags: ['vein', 'pulmonary', 'oxygenated', 'gas_exchange']
  },
  {
    id: 'jugular_veins',
    name: 'Jugular Veins',
    scientificName: 'Venae jugulares',
    category: 'Major Veins',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Descends through lateral neck inside carotid sheath lateral to internal carotid artery.',
    description: 'Primary venous drainage channels for cranium, brain, and facial tissues.',
    anatomy: 'Internal jugular emerges from jugular foramen; unites with subclavian vein to form brachiocephalic vein.',
    functionDescription: 'Drains desaturated cerebral venous blood, maintaining low intracranial pressure.',
    connections: ['capillaries', 'superior_vena_cava'],
    circulationRole: 'Cerebral and cranial venous return channel.',
    oxygenRich: false,
    color: '#2563eb',
    cameraPosition: [0.0, 3.0, 2.6],
    cameraTarget: [0.0, 2.2, 0.0],
    meshType: 'vessel_jugulars',
    tags: ['vein', 'jugular', 'cerebral_drainage', 'deoxygenated']
  },
  {
    id: 'subclavian_veins',
    name: 'Subclavian Veins',
    scientificName: 'Venae subclaviae',
    category: 'Major Veins',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Traverses root of neck anterior to subclavian artery, posterior to clavicle.',
    description: 'Major venous conduit returning blood from upper extremities.',
    anatomy: 'Continuation of axillary vein; joins internal jugular vein at venous angle where thoracic duct enters.',
    functionDescription: 'Drains upper extremity venous blood and receives total systemic lymphatic fluid return.',
    connections: ['venules', 'superior_vena_cava'],
    circulationRole: 'Upper limb venous return and lymphatic intake.',
    oxygenRich: false,
    color: '#2563eb',
    cameraPosition: [0.0, 2.0, 3.0],
    cameraTarget: [0.0, 1.4, 0.0],
    meshType: 'vessel_subclavian_veins',
    tags: ['vein', 'upper_limb', 'deoxygenated']
  },
  {
    id: 'renal_veins',
    name: 'Renal Veins',
    scientificName: 'Venae renales',
    category: 'Major Veins',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Emerges from renal hilum anterior to renal arteries; enters IVC at L1/L2.',
    description: 'Paired veins draining cleansed and filtered venous blood from kidneys.',
    anatomy: 'Left renal vein is triple the length of right, crossing midline beneath SMA.',
    functionDescription: 'Transports post-glomerular filtered blood from kidney parenchyma into IVC.',
    connections: ['capillaries', 'inferior_vena_cava'],
    circulationRole: 'Renal venous effluent returned to circulation.',
    oxygenRich: false,
    color: '#2563eb',
    cameraPosition: [0.0, -1.2, 3.0],
    cameraTarget: [0.0, -1.2, 0.0],
    meshType: 'vessel_renal_veins',
    tags: ['vein', 'renal', 'deoxygenated']
  },
  {
    id: 'iliac_veins',
    name: 'Common & External Iliac Veins',
    scientificName: 'Venae iliacae communes et externae',
    category: 'Major Veins',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Pelvic cavity alongside iliac arteries, converging at L5 to form IVC.',
    description: 'Venous conduits collecting blood from lower extremities and pelvis.',
    anatomy: 'External iliac vein joins internal iliac vein to form common iliac vein.',
    functionDescription: 'Drains lower limb and pelvic venous blood upward toward IVC.',
    connections: ['femoral_veins', 'inferior_vena_cava'],
    circulationRole: 'Lower body venous collection trunk.',
    oxygenRich: false,
    color: '#2563eb',
    cameraPosition: [0.0, -2.5, 3.2],
    cameraTarget: [0.0, -2.4, 0.0],
    meshType: 'vessel_iliac_veins',
    tags: ['vein', 'iliac', 'pelvic_drainage', 'deoxygenated']
  },
  {
    id: 'femoral_veins',
    name: 'Femoral Veins',
    scientificName: 'Venae femorales',
    category: 'Major Veins',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    location: 'Medial aspect of femoral triangle in upper thigh, accompanying femoral artery.',
    description: 'Deep vein of lower extremity equipped with robust bicuspid valves.',
    anatomy: 'Continuation of popliteal vein; contains bicuspid valves preventing retrograde pooling.',
    functionDescription: 'Drains lower leg and thigh muscles against gravity with assistance from skeletal muscle pump.',
    connections: ['venules', 'iliac_veins'],
    circulationRole: 'Lower limb deep venous drainage.',
    oxygenRich: false,
    color: '#2563eb',
    cameraPosition: [0.0, -4.0, 3.6],
    cameraTarget: [0.0, -3.8, 0.0],
    meshType: 'vessel_femoral_veins',
    tags: ['vein', 'femoral', 'valves', 'deoxygenated']
  },

  // ==========================================
  // 1. ORGAN LEVEL - MICROCIRCULATION VESSELS
  // ==========================================
  {
    id: 'arterioles',
    name: 'Arterioles (Resistance Vessels)',
    scientificName: 'Arteriolae',
    category: 'Microcirculation',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'smooth_muscle_tissue',
        label: 'Explore Arteriolar Smooth Muscle'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'vascular_smooth_muscle_cell',
        label: 'Explore Smooth Muscle Cells'
      }
    ],
    location: 'Transitional microvascular vessels preceding true capillary beds across all tissues.',
    description: 'Smallest branch of arterial tree (10-100 µm diameter) with thick circular smooth muscle tunic.',
    anatomy: 'Composed of endothelium surrounded by 1-3 layers of vascular smooth muscle cells richly innervated by sympathetic nerves.',
    functionDescription: 'Primary site of systemic peripheral vascular resistance (SVR); regulates blood pressure and tissue perfusion.',
    connections: ['aorta', 'femoral_arteries', 'capillaries'],
    circulationRole: 'Primary adjustable resistance throttle dictating blood pressure and local perfusion.',
    oxygenRich: true,
    color: '#f43f5e',
    cameraPosition: [-1.2, -1.8, 2.2],
    cameraTarget: [-0.6, -1.6, 0.0],
    meshType: 'micro_arterioles',
    tags: ['microcirculation', 'arteriole', 'resistance', 'smooth_muscle']
  },
  {
    id: 'capillaries',
    name: 'Capillary Networks & Capillary Beds',
    scientificName: 'Vasa capillaria',
    category: 'Microcirculation',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'capillary_wall',
        label: 'Examine Capillary Wall Microstructure',
        description: 'View the single-cell endothelial tube and basal lamina.'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'rbc_cell',
        label: 'Examine Single-File RBC Transit'
      }
    ],
    location: 'Dense microscopic meshworks permeating every living tissue of the human body.',
    description: 'Microscopic vessels (5-8 µm diameter, matching single red blood cell size) where vital biological exchange occurs.',
    anatomy: 'Single layer of endothelial cells resting on basal lamina, lacking smooth muscle. Classed into continuous, fenestrated, and discontinuous sinusoidal.',
    functionDescription: 'Site of biological gas exchange (O2 and CO2 diffusion), nutrient delivery, and metabolic waste clearance via Starling forces.',
    connections: ['arterioles', 'venules'],
    circulationRole: 'The ultimate functional destination of the entire cardiovascular system.',
    oxygenRich: false,
    color: '#a855f7',
    cameraPosition: [0.0, 0.0, 1.8],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'micro_capillaries',
    tags: ['microcirculation', 'capillaries', 'gas_exchange', 'starling_forces']
  },
  {
    id: 'venules',
    name: 'Venules (Post-Capillary & Muscular)',
    scientificName: 'Venulae',
    category: 'Microcirculation',
    system: 'cardiovascular',
    biologicalLevel: 'organ',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'venous_wall_layers',
        label: 'Explore Venular Wall Structure'
      }
    ],
    location: 'Collecting microvessels immediately following capillary beds.',
    description: 'Smallest veins (8-100 µm diameter) collecting blood from microvascular capillary networks.',
    anatomy: 'Post-capillary venules possess endothelial tube with pericytes; muscular venules acquire thin smooth muscle coats.',
    functionDescription: 'Site of leukocyte extravasation (diapedesis) during inflammation; coalesces desaturated blood returning to systemic veins.',
    connections: ['capillaries', 'inferior_vena_cava', 'femoral_veins'],
    circulationRole: 'Post-capillary microvascular collector draining back into venous circulation.',
    oxygenRich: false,
    color: '#3b82f6',
    cameraPosition: [1.2, -1.8, 2.2],
    cameraTarget: [0.6, -1.6, 0.0],
    meshType: 'micro_venules',
    tags: ['microcirculation', 'venule', 'extravasation', 'deoxygenated']
  },

  // ==========================================
  // 2. TISSUE LEVEL - CARDIAC & VASCULAR TISSUES
  // ==========================================
  {
    id: 'cardiac_muscle_tissue',
    name: 'Cardiac Muscle Tissue',
    scientificName: 'Textus muscularis striatus cardiacus',
    category: 'Cardiac Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'myocardium',
    childStructureIds: ['cardiac_muscle_fibres', 'intercalated_discs'],
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'cardiomyocyte_cell',
        label: 'Examine Cardiomyocyte Cell',
        description: 'View individual branched cardiomyocyte with nucleus, myofibrils, and sarcomeres.'
      },
      {
        targetLevel: 'organ',
        targetStructureId: 'human_heart',
        label: 'Return to Complete Heart'
      }
    ],
    location: 'Forms the middle myocardial layer of the heart wall.',
    description: 'Specialized involuntary striated muscle tissue characterized by branching fibers interconnected at intercalated discs.',
    anatomy: 'Composed of branched cylindrical cells containing centralized nuclei, longitudinal myofibrils organized into repeating sarcomeres (Z-discs, A-bands, I-bands), and transverse intercalated discs.',
    functionDescription: 'Performs continuous, non-fatiguing rhythmic contractions. Intercalated discs provide low-resistance electrical coupling, allowing an action potential to sweep across the tissue as a functional syncytium.',
    connections: ['myocardium', 'cardiomyocyte_cell', 'intercalated_discs'],
    circulationRole: 'The contractile fabric generating heart chamber ejection pressure.',
    oxygenRich: true,
    color: '#dc2626',
    cameraPosition: [0.0, 0.0, 3.2],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_cardiac_muscle',
    tags: ['tissue', 'cardiac_muscle', 'myocardium', 'syncytium', 'striated']
  },
  {
    id: 'cardiac_muscle_fibres',
    name: 'Cardiac Muscle Fibres',
    scientificName: 'Fibrae musculares cardiacae',
    category: 'Cardiac Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'cardiac_muscle_tissue',
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'cardiomyocyte_cell',
        label: 'Zoom to Single Cardiomyocyte'
      }
    ],
    location: 'Organized in spiraling bundles around ventricles and atria.',
    description: 'Branching chains of cardiac myocytes connected end-to-end to withstand multidirectional tensile stress.',
    anatomy: 'Parallel myofibrillar arrays packed with dense mitochondria (up to 40% cell volume) and surrounded by abundant endomysial capillaries.',
    functionDescription: 'Shortens along the longitudinal axis upon intracellular calcium release from the sarcoplasmic reticulum, powering chamber wall thickening.',
    connections: ['cardiac_muscle_tissue', 'cardiomyocyte_cell'],
    circulationRole: 'Tensile force-producing myofiber bundles.',
    oxygenRich: true,
    color: '#b91c1c',
    cameraPosition: [0.2, 0.1, 2.5],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_cardiac_fibres',
    tags: ['tissue', 'fibres', 'myofibrils', 'contraction']
  },
  {
    id: 'intercalated_discs',
    name: 'Intercalated Discs',
    scientificName: 'Disci intercalares',
    category: 'Cardiac Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'cardiac_muscle_tissue',
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'cardiomyocyte_cell',
        label: 'Examine Connected Cardiomyocytes'
      }
    ],
    location: 'Transverse junctions between adjoining cardiac muscle cells.',
    description: 'Specialized stepped junctional complexes providing mechanical anchoring and electrical continuity.',
    anatomy: 'Contains 3 junctional specializations: Fascia Adherens (anchoring actin filaments of terminal sarcomeres), Macula Adherens / Desmosomes (preventing separation during contraction), and Gap Junctions (connexon hemichannels for ionic current).',
    functionDescription: 'Allows rapid ionic movement (Na+, Ca2+) from cell to cell without delay, ensuring all chambers contract in unison as a single electrical syncytium.',
    connections: ['cardiac_muscle_tissue', 'cardiomyocyte_cell'],
    circulationRole: 'Synchronizes electrical depolarization and binds cardiac cells mechanically.',
    oxygenRich: true,
    color: '#fbbf24',
    cameraPosition: [0.0, 0.0, 1.8],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_intercalated_disc',
    tags: ['tissue', 'intercalated_disc', 'gap_junction', 'syncytium', 'desmosome']
  },
  {
    id: 'smooth_muscle_tissue',
    name: 'Smooth Muscle Tissue of Blood Vessels',
    scientificName: 'Textus muscularis levis vascularis',
    category: 'Vascular Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'arterioles',
    childStructureIds: ['tunica_media'],
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'vascular_smooth_muscle_cell',
        label: 'Examine Vascular Smooth Muscle Cell'
      }
    ],
    location: 'Concentrated within the Tunica Media of arteries, arterioles, and veins.',
    description: 'Involuntary non-striated muscle tissue regulating vessel caliber and peripheral resistance.',
    anatomy: 'Composed of spindle-shaped fusiform cells oriented circularly or helically around the vascular lumen, embedded in an elastic and collagenous matrix.',
    functionDescription: 'Exhibits myogenic basal tone; contracts (vasoconstriction) or relaxes (vasodilation) in response to sympathetic nerve impulses, endothelin, nitric oxide, and metabolites.',
    connections: ['arterial_wall_layers', 'tunica_media', 'vascular_smooth_muscle_cell'],
    circulationRole: 'Regulates vessel diameter, arterial blood pressure, and organ blood flow distribution.',
    oxygenRich: true,
    color: '#ea580c',
    cameraPosition: [0.0, 0.0, 2.6],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_smooth_muscle',
    tags: ['tissue', 'smooth_muscle', 'vasoconstriction', 'resistance']
  },
  {
    id: 'arterial_wall_layers',
    name: 'Arterial Wall Layers (Complete Cross-Section)',
    scientificName: 'Parietes arteriarum',
    category: 'Vascular Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'aorta',
    childStructureIds: ['tunica_intima', 'tunica_media', 'tunica_adventitia'],
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'endothelial_cell',
        label: 'Examine Endothelial Cells of Intima'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'vascular_smooth_muscle_cell',
        label: 'Examine Smooth Muscle of Media'
      },
      {
        targetLevel: 'organ',
        targetStructureId: 'aorta',
        label: 'Return to Organ Level (Aorta)'
      }
    ],
    location: 'Cross-section of conducting and distributing arteries.',
    description: 'Three-tiered concentric cylindrical wall designed to withstand high systolic pressures and maintain elastic recoil.',
    anatomy: 'Consists of three distinctly demarcated concentric coats: Tunica Intima (innermost), Tunica Media (thick middle layer), and Tunica Adventitia (tough outer connective tissue sheath).',
    functionDescription: 'Withstands pulsatile systolic surges up to 120-140 mmHg, cushions pressure peaks through elastic distension, and actively modulates downstream flow.',
    connections: ['aorta', 'tunica_intima', 'tunica_media', 'tunica_adventitia'],
    circulationRole: 'Pressure-containment and flow-regulating arterial conduit structure.',
    oxygenRich: true,
    color: '#e11d48',
    cameraPosition: [0.0, 0.0, 3.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_arterial_wall',
    tags: ['tissue', 'arterial_wall', 'tunics', 'intima', 'media', 'adventitia']
  },
  {
    id: 'venous_wall_layers',
    name: 'Venous Wall Layers & Valve Structure',
    scientificName: 'Parietes venarum',
    category: 'Vascular Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'inferior_vena_cava',
    childStructureIds: ['tunica_intima', 'tunica_media', 'tunica_adventitia'],
    levelTransitions: [
      {
        targetLevel: 'organ',
        targetStructureId: 'inferior_vena_cava',
        label: 'Return to Organ Level (IVC)'
      }
    ],
    location: 'Cross-section of systemic conducting and collecting veins.',
    description: 'Thin-walled, highly compliant vascular cylinder with a wide irregular lumen and semilunar bicuspid valves.',
    anatomy: 'Features a thin Tunica Media with few smooth muscle fibers and a relatively prominent, collagen-rich Tunica Adventitia. Lumen contains pocket-like endothelial valve leaflets.',
    functionDescription: 'Acts as the low-resistance capacitance reservoir holding ~65-70% of total circulating blood volume; valves prevent retrograde gravity pooling.',
    connections: ['inferior_vena_cava', 'femoral_veins', 'tunica_intima'],
    circulationRole: 'Low-pressure venous return and blood reservoir tissue.',
    oxygenRich: false,
    color: '#2563eb',
    cameraPosition: [0.0, 0.0, 3.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_venous_wall',
    tags: ['tissue', 'venous_wall', 'capacitance', 'valves']
  },
  {
    id: 'tunica_intima',
    name: 'Tunica Intima (Innermost Vascular Layer)',
    scientificName: 'Tunica intima vasorum',
    category: 'Vascular Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'arterial_wall_layers',
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'endothelial_cell',
        label: 'Examine Endothelial Monolayer Cells'
      }
    ],
    location: 'Innermost layer of all arteries, veins, and endocardium.',
    description: 'Delicate inner lining directly contacting circulating blood.',
    anatomy: 'Composed of a continuous single layer of flattened squamous endothelial cells, an underlying thin subendothelial layer of loose connective tissue, and bounded externally by the fenestrated Internal Elastic Lamina.',
    functionDescription: 'Provides an ultra-smooth, non-thrombogenic surface preventing clotting; synthesizes vasoactive factors (nitric oxide, prostacyclin, endothelin) and mediates transvascular solute exchange.',
    connections: ['arterial_wall_layers', 'tunica_media', 'endothelium', 'endothelial_cell'],
    circulationRole: 'Antithrombotic barrier and autocrine/paracrine vascular regulator.',
    oxygenRich: true,
    color: '#f43f5e',
    cameraPosition: [0.0, 0.0, 2.2],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_tunica_intima',
    tags: ['tissue', 'tunica_intima', 'endothelium', 'elastic_lamina']
  },
  {
    id: 'tunica_media',
    name: 'Tunica Media (Muscular & Elastic Middle Layer)',
    scientificName: 'Tunica media vasorum',
    category: 'Vascular Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'arterial_wall_layers',
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'vascular_smooth_muscle_cell',
        label: 'Examine Vascular Smooth Muscle Cells'
      }
    ],
    location: 'Middle layer of blood vessel walls, thickest in arteries.',
    description: 'Robust contractile and elastic middle coat dictating vessel compliance and vascular tone.',
    anatomy: 'Composed of multiple concentric layers of helically arranged smooth muscle cells interleaved with fenestrated elastic lamellae, collagen fibers, and proteoglycans, bounded externally by the External Elastic Lamina.',
    functionDescription: 'Controls vascular diameter through active contraction (vasoconstriction) and relaxation (vasodilation); stores kinetic energy during systole and releases it during diastole.',
    connections: ['arterial_wall_layers', 'tunica_intima', 'tunica_adventitia', 'smooth_muscle_tissue'],
    circulationRole: 'Chief regulator of arterial vascular resistance and elastic pulse cushioning.',
    oxygenRich: true,
    color: '#f97316',
    cameraPosition: [0.0, 0.0, 2.4],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_tunica_media',
    tags: ['tissue', 'tunica_media', 'smooth_muscle', 'elastic_lamellae', 'vasomotor']
  },
  {
    id: 'tunica_adventitia',
    name: 'Tunica Adventitia (Outer Connective Tissue Sheath)',
    scientificName: 'Tunica adventitia / externa',
    category: 'Vascular Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'arterial_wall_layers',
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'fibroblast_cell',
        label: 'Examine Adventitial Fibroblasts'
      }
    ],
    location: 'Outermost coat of arteries and veins, merging into surrounding loose connective tissue.',
    description: 'Protective, tough fibrous outer sheath anchoring vessels and housing nutritive microvessels.',
    anatomy: 'Composed predominantly of longitudinally oriented collagen type I and elastic fibers, interspersed with fibroblasts, macrophages, unmyelinated autonomic vasomotor nerves (nervi vasorum), and a dedicated capillary network (vasa vasorum).',
    functionDescription: 'Prevents acute vessel rupture or overexpansion under extreme blood pressure spikes; supplies oxygen and nutrients to outer media via vasa vasorum.',
    connections: ['arterial_wall_layers', 'tunica_media', 'connective_tissue', 'fibroblast_cell'],
    circulationRole: 'Structural anchoring, tensile reinforcement, and metabolic supply to vessel wall.',
    oxygenRich: false,
    color: '#94a3b8',
    cameraPosition: [0.0, 0.0, 2.6],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_tunica_adventitia',
    tags: ['tissue', 'tunica_adventitia', 'collagen', 'vasa_vasorum', 'fibroblast']
  },
  {
    id: 'endothelium',
    name: 'Endothelium',
    scientificName: 'Endothelium',
    category: 'Vascular Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'tunica_intima',
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'endothelial_cell',
        label: 'Zoom to Single Endothelial Cell'
      }
    ],
    location: 'Continuous cellular lining covering the entirety of the circulatory system.',
    description: 'Unbroken monolayer of specialized squamous endothelial cells carpeting all cardiac chambers and vessels.',
    anatomy: 'Interconnected by tight junctions (zonula occludens), adherens junctions (VE-cadherin), and gap junctions; covers a surface area of over 4,000 square meters.',
    functionDescription: 'Maintains vascular homeostasis, controls selective permeability, prevents thrombosis, regulates angiogenesis, and synthesizes nitric oxide (NO) for vasodilation.',
    connections: ['tunica_intima', 'capillary_wall', 'endothelial_cell'],
    circulationRole: 'Master homeostatic biological interface between blood and tissues.',
    oxygenRich: true,
    color: '#ec4899',
    cameraPosition: [0.0, 0.0, 2.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_endothelium',
    tags: ['tissue', 'endothelium', 'monolayer', 'permeability', 'nitric_oxide']
  },
  {
    id: 'capillary_wall',
    name: 'Capillary Wall Microstructure',
    scientificName: 'Paries vasorum capillarium',
    category: 'Vascular Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'capillaries',
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'endothelial_cell',
        label: 'Examine Endothelial Cell'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'rbc_cell',
        label: 'Examine Transiting Erythrocyte'
      }
    ],
    location: 'Microscopic boundaries of capillary beds across all tissues.',
    description: 'Ultra-thin exchange barrier consisting solely of a single endothelial cell layer and basal membrane.',
    anatomy: 'Thickness is only 0.1 to 0.3 µm. Lacks smooth muscle or adventitia; enveloped by intermittent contractile pericytes sharing the basal lamina.',
    functionDescription: 'Provides minimal diffusion distance for bidirectional gas, nutrient, electrolyte, and metabolic waste exchange governed by Starling hydrostatic and oncotic forces.',
    connections: ['capillaries', 'endothelium', 'endothelial_cell'],
    circulationRole: 'Primary physical membrane for physiological nutrient and respiratory exchange.',
    oxygenRich: false,
    color: '#a855f7',
    cameraPosition: [0.0, 0.0, 2.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_capillary_wall',
    tags: ['tissue', 'capillary_wall', 'exchange', 'pericytes', 'diffusion']
  },
  {
    id: 'connective_tissue',
    name: 'Vascular Connective Tissue Matrix',
    scientificName: 'Textus connectivus vascularis',
    category: 'Vascular Tissues',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    parentStructureId: 'tunica_adventitia',
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'fibroblast_cell',
        label: 'Examine Fibroblast Producing Matrix'
      }
    ],
    location: 'Surrounds all vascular tunics and myocardial bundles.',
    description: 'Extracellular meshwork of collagen bundles, elastic fibers, and proteoglycan ground substance.',
    anatomy: 'Dense network of fibrillar collagen (types I and III), elastin lamellae, fibronectin, and hyaluronic acid produced by fibroblasts.',
    functionDescription: 'Imparts high tensile strength and elasticity, anchors blood vessels to neighboring fascial planes, and guides reparative cell migration.',
    connections: ['tunica_adventitia', 'fibroblast_cell'],
    circulationRole: 'Structural scaffolding and mechanical stability for vascular channels.',
    oxygenRich: false,
    color: '#cbd5e1',
    cameraPosition: [0.0, 0.0, 2.4],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_connective',
    tags: ['tissue', 'connective', 'collagen', 'elastin', 'matrix']
  },
  {
    id: 'blood_tissue',
    name: 'Blood Tissue (Specialized Fluid Connective Tissue)',
    scientificName: 'Sanguis',
    category: 'Blood Components',
    system: 'cardiovascular',
    biologicalLevel: 'tissue',
    childStructureIds: ['rbc_cell', 'wbc_leukocyte', 'platelet_cell', 'blood_plasma_matrix'],
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'rbc_cell',
        label: 'Examine Red Blood Cells (Erythrocytes)',
        description: 'Biconcave enucleated cells packed with hemoglobin.'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'wbc_neutrophil',
        label: 'Examine White Blood Cells (Neutrophils, etc.)',
        description: 'Explore the 5 distinct leukocyte varieties with nuclei and granules.'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'platelet_cell',
        label: 'Examine Platelets (Thrombocytes)',
        description: 'Explore cellular fragments initiating hemostasis.'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'blood_plasma_matrix',
        label: 'Examine Blood Plasma Liquid Medium',
        description: 'Explore the aqueous protein colloidal transport fluid.'
      }
    ],
    location: 'Circulates continuously through the closed cardiovascular vascular circuit.',
    description: 'Specialized liquid connective tissue consisting of formed cellular elements suspended in a fluid plasma extracellular matrix.',
    anatomy: 'Composed of ~55% fluid plasma matrix and ~45% formed elements (erythrocytes ~99%, leukocytes <1%, thrombocytes <1%). Total adult volume ~5.0 liters.',
    functionDescription: 'Transports respiratory gases (O2, CO2), absorbed nutrients, hormones, and metabolic wastes; regulates core body temperature, pH balance, and provides cellular and humoral immunological defense.',
    connections: ['capillaries', 'rbc_cell', 'wbc_leukocyte', 'platelet_cell', 'blood_plasma_matrix'],
    circulationRole: 'The vital circulatory transport and immune medium of the body.',
    oxygenRich: true,
    color: '#ef4444',
    cameraPosition: [0.0, 0.0, 2.8],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'tissue_blood',
    tags: ['tissue', 'blood', 'fluid_connective_tissue', 'plasma', 'cells']
  },

  // ==========================================
  // 3. CELL LEVEL - BLOOD CELLS & CIRCULATORY CELLS
  // ==========================================
  {
    id: 'rbc_cell',
    name: 'Red Blood Cell (Erythrocyte)',
    scientificName: 'Erythrocytus',
    category: 'Blood Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'blood_tissue',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'blood_tissue',
        label: 'Return to Blood Tissue Matrix'
      },
      {
        targetLevel: 'organ',
        targetStructureId: 'capillaries',
        label: 'View Single-File Capillary Flow'
      }
    ],
    modelMetadata: {
      modelName: 'Biconcave Erythrocyte Biological 3D Model',
      biologicalLevel: 'cell',
      scientificDescription: 'Biconcave enucleated discoid cell (7.5 µm diameter, 2.0 µm edge, 1.0 µm center). Strictly enucleated in maturity. Packed with hemoglobin tetramers.',
      fileFormat: 'Procedural 3D Mesh & Shader',
      attribution: 'BioSphere AI Microscopic Cytology Engine'
    },
    location: 'Circulates through the entire vascular tree (~5 million cells per microliter of blood).',
    description: 'Characteristic biconcave discoid cell specialized for high-efficiency respiratory gas transport. NOTE: Mature mammalian red blood cells strictly DO NOT possess a nucleus or mitochondria.',
    anatomy: 'Enucleated biconcave disc measuring 7.5 µm in diameter, 2.0 µm at the thickest rim, and 1.0 µm in the thin central depression. Flexible spectrin-actin cytoskeletal lattice under the plasma membrane allows extreme reversible deformability through 5 µm capillaries. Packed with ~270 million hemoglobin molecules.',
    functionDescription: 'Carries molecular oxygen (O2) from pulmonary alveoli to systemic metabolizing tissues via cooperative binding to ferrous iron (Fe2+) in heme groups; carries carbon dioxide (CO2) back to lungs as carbaminohemoglobin and bicarbonate ions.',
    connections: ['blood_tissue', 'capillaries', 'blood_plasma_matrix'],
    circulationRole: 'Chief respiratory gas vehicle sustaining aerobic cellular respiration.',
    oxygenRich: true,
    color: '#dc2626',
    cameraPosition: [0.0, 0.0, 2.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_rbc_biconcave',
    tags: ['cell', 'rbc', 'erythrocyte', 'biconcave', 'no_nucleus', 'hemoglobin']
  },
  {
    id: 'wbc_leukocyte',
    name: 'White Blood Cell (Leukocyte Group)',
    scientificName: 'Leukocytus',
    category: 'Blood Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'blood_tissue',
    childStructureIds: ['wbc_neutrophil', 'wbc_lymphocyte', 'wbc_monocyte', 'wbc_eosinophil', 'wbc_basophil'],
    levelTransitions: [
      {
        targetLevel: 'cell',
        targetStructureId: 'wbc_neutrophil',
        label: 'Examine Neutrophil (Granulocyte)'
      },
      {
        targetLevel: 'cell',
        targetStructureId: 'wbc_lymphocyte',
        label: 'Examine Lymphocyte (Agranulocyte)'
      }
    ],
    location: 'Circulates in blood (4,500-11,000 per µL) and traverses vessel walls into inflamed tissues.',
    description: 'Nucleated immune cells protecting against pathogens, foreign antigens, and cellular debris.',
    anatomy: 'Divided into Granulocytes (Neutrophils, Eosinophils, Basophils) and Agranulocytes (Lymphocytes, Monocytes). All possess functional nuclei and specialized cytoplasmic granules.',
    functionDescription: 'Phagocytoses microorganisms, synthesizes antibodies, coordinates adaptive and innate immunological defenses, and triggers inflammatory responses.',
    connections: ['blood_tissue', 'venules', 'blood_plasma_matrix'],
    circulationRole: 'Vascular and tissue immune surveillance and defense.',
    oxygenRich: false,
    color: '#f8fafc',
    cameraPosition: [0.0, 0.0, 2.2],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_wbc_group',
    tags: ['cell', 'wbc', 'leukocyte', 'immunity', 'nucleated']
  },
  {
    id: 'wbc_neutrophil',
    name: 'Neutrophil (Polymorphonuclear Leukocyte)',
    scientificName: 'Granulocytus neutrophilus',
    category: 'Blood Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'wbc_leukocyte',
    location: 'Most abundant circulating white blood cell (60-70% of total leukocytes).',
    description: 'First-responder phagocytic granulocyte characterized by a distinct multi-lobed nucleus.',
    anatomy: 'Diameter 12-14 µm. Features a characteristic 3 to 5 lobed nucleus interconnected by delicate chromatin strands. Cytoplasm contains abundant fine neutral-staining specific granules (lactoferrin, lysozyme) and azurophilic primary granules (myeloperoxidase).',
    functionDescription: 'Rapidly extravasates toward bacterial infection sites via chemotaxis; phagocytoses microbes and destroys them through respiratory burst (reactive oxygen species) and Neutrophil Extracellular Traps (NETs).',
    connections: ['wbc_leukocyte', 'blood_tissue'],
    circulationRole: 'First line of cellular defense against acute bacterial and fungal infections.',
    oxygenRich: false,
    color: '#e2e8f0',
    cameraPosition: [0.0, 0.0, 2.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_neutrophil',
    tags: ['cell', 'neutrophil', 'granulocyte', 'multilobed_nucleus', 'phagocytosis']
  },
  {
    id: 'wbc_lymphocyte',
    name: 'Lymphocyte (T Cell, B Cell & NK Cell)',
    scientificName: 'Lymphocytus',
    category: 'Blood Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'wbc_leukocyte',
    location: 'Comprises 20-25% of circulating leukocytes; abundant in lymphoid tissues.',
    description: 'Agranulocyte responsible for adaptive antigen-specific humoral and cell-mediated immunity.',
    anatomy: 'Diameter 7-10 µm (small lymphocyte). Characterized by a large, intensely heterochromatic spherical nucleus occupying ~90% of the cell volume, surrounded by only a thin, pale blue cytoplasmic rim.',
    functionDescription: 'B cells differentiate into plasma cells secreting specific antibodies; T cells mediate cytotoxic killing (CD8+) and immune coordination (CD4+ helper); NK cells destroy virus-infected and malignant cells.',
    connections: ['wbc_leukocyte', 'blood_tissue'],
    circulationRole: 'Key cellular mediator of targeted adaptive immunity and immunological memory.',
    oxygenRich: false,
    color: '#c084fc',
    cameraPosition: [0.0, 0.0, 2.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_lymphocyte',
    tags: ['cell', 'lymphocyte', 'spherical_nucleus', 'adaptive_immunity', 'antibodies']
  },
  {
    id: 'wbc_monocyte',
    name: 'Monocyte (Macrophage Precursor)',
    scientificName: 'Monocytus',
    category: 'Blood Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'wbc_leukocyte',
    location: 'Circulates for 1-3 days in blood (3-8% of leukocytes) before migrating into tissues.',
    description: 'Largest leukocyte in the bloodstream, specialized for phagocytosis and antigen presentation.',
    anatomy: 'Diameter 15-20 µm. Characterized by a prominent indented, kidney-shaped or horseshoe-shaped nucleus, extensive grey-blue cytoplasm containing fine azurophilic granules and lysosomes.',
    functionDescription: 'Circulates in bloodstream and migrates into tissues where it differentiates into tissue macrophages (histiocytes, Kupffer cells, microglia); phagocytoses cellular debris, foreign pathogens, and presents antigens to helper T cells.',
    connections: ['wbc_leukocyte', 'blood_tissue'],
    circulationRole: 'Circulating precursor for the tissue mononuclear phagocyte system.',
    oxygenRich: false,
    color: '#818cf8',
    cameraPosition: [0.0, 0.0, 2.2],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_monocyte',
    tags: ['cell', 'monocyte', 'kidney_nucleus', 'macrophage', 'antigen_presentation']
  },
  {
    id: 'wbc_eosinophil',
    name: 'Eosinophil',
    scientificName: 'Granulocytus eosinophilus',
    category: 'Blood Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'wbc_leukocyte',
    location: 'Circulates in blood (2-4% of leukocytes) and resides in mucosa of respiratory and GI tracts.',
    description: 'Granulocyte specialized for destroying multicellular parasites and modulating allergic reactions.',
    anatomy: 'Diameter 12-15 µm. Distinctive bilobed nucleus (resembling spectacles or eyeglasses) connected by a thin chromatin bridge. Cytoplasm is densely packed with large, uniform, refractive reddish-orange eosinophilic granules containing Major Basic Protein (MBP) and eosinophil peroxidase.',
    functionDescription: 'Releases major basic protein and cytotoxic granules to eliminate parasitic helminths (worms); phagocytoses antigen-antibody complexes and modulates allergic asthma and hypersensitivity responses.',
    connections: ['wbc_leukocyte', 'blood_tissue'],
    circulationRole: 'Defense against helminthic parasites and allergic inflammatory modulation.',
    oxygenRich: false,
    color: '#fb923c',
    cameraPosition: [0.0, 0.0, 2.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_eosinophil',
    tags: ['cell', 'eosinophil', 'bilobed_nucleus', 'orange_granules', 'parasites', 'allergy']
  },
  {
    id: 'wbc_basophil',
    name: 'Basophil',
    scientificName: 'Granulocytus basophilus',
    category: 'Blood Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'wbc_leukocyte',
    location: 'Rarest circulating white blood cell (0.5-1% of total leukocytes).',
    description: 'Granulocyte mediating systemic hypersensitivity, anaphylaxis, and acute inflammatory responses.',
    anatomy: 'Diameter 10-14 µm. Features an irregular, often S-shaped or bilobed nucleus that is heavily obscured by numerous coarse, variable, dark purple-black basophilic granules that stain intensely with basic dyes.',
    functionDescription: 'Granules contain histamine (vasodilator), heparin (anticoagulant), and leukotrienes. Degranulates rapidly upon IgE receptor cross-linking, triggering vasodilation, increased capillary permeability, and allergic anaphylaxis.',
    connections: ['wbc_leukocyte', 'blood_tissue'],
    circulationRole: 'Mediator of acute allergic responses and systemic anaphylactic vasodilation.',
    oxygenRich: false,
    color: '#6366f1',
    cameraPosition: [0.0, 0.0, 2.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_basophil',
    tags: ['cell', 'basophil', 'dark_granules', 'histamine', 'heparin', 'anaphylaxis']
  },
  {
    id: 'platelet_cell',
    name: 'Platelets (Thrombocytes)',
    scientificName: 'Thrombocytus',
    category: 'Blood Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'blood_tissue',
    location: 'Circulates in blood plasma (150,000-450,000 per µL).',
    description: 'Small enucleated discoid cellular fragments derived from megakaryocytes, essential for blood clotting.',
    anatomy: 'Diameter 2-3 µm. Lacks a nucleus; divided into a pale peripheral hyalomere and central dark granulomere packed with alpha granules (fibrinogen, vWF, PDGF) and dense granules (ADP, ATP, serotonin, Ca2+). Contains an open canalicular system and actin-myosin cytoskeleton.',
    functionDescription: 'Adheres to exposed subendothelial collagen at vascular injury sites via von Willebrand factor, activates, changes shape into spiny spheres with pseudopodia, and aggregates to form the primary hemostatic plug.',
    connections: ['blood_tissue', 'endothelium', 'blood_plasma_matrix'],
    circulationRole: 'Hemostatic sentinel preventing vascular leakage and severe hemorrhage.',
    oxygenRich: false,
    color: '#fbbf24',
    cameraPosition: [0.0, 0.0, 1.8],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_platelet',
    tags: ['cell', 'platelet', 'thrombocyte', 'hemostasis', 'enucleated', 'clotting']
  },
  {
    id: 'cardiomyocyte_cell',
    name: 'Cardiomyocyte (Cardiac Muscle Cell)',
    scientificName: 'Myocytus cardiacus',
    category: 'Circulation-Related Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'cardiac_muscle_tissue',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'cardiac_muscle_tissue',
        label: 'Return to Cardiac Muscle Tissue'
      },
      {
        targetLevel: 'organ',
        targetStructureId: 'human_heart',
        label: 'Return to Complete Heart'
      }
    ],
    location: 'Forms the cellular unit of ventricular and atrial myocardium.',
    description: 'Branched, striated involuntary contractile cell with an oval central nucleus and abundant mitochondria.',
    anatomy: 'Length 100-150 µm, diameter 15-20 µm. Elongated branched cylindrical shape with a single (occasionally dual) large central oval nucleus. Cytoplasm filled with parallel myofibrils (repeating sarcomeres: actin thin filaments, myosin thick filaments), extensive sarcoplasmic reticulum, T-tubules at Z-discs, and ~40% volume occupied by mitochondria.',
    functionDescription: 'Generates rhythmic mechanical twitches via calcium-induced calcium release (CICR). Action potentials trigger RyR2 receptor opening, releasing Ca2+ to bind troponin C, enabling cross-bridge cycling and sarcomere shortening.',
    connections: ['cardiac_muscle_tissue', 'intercalated_discs'],
    circulationRole: 'The microscopic contractile motor generating ventricular systolic pressure.',
    oxygenRich: true,
    color: '#ef4444',
    cameraPosition: [0.0, 0.0, 2.4],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_cardiomyocyte',
    tags: ['cell', 'cardiomyocyte', 'cardiac_muscle', 'sarcomere', 'central_nucleus', 'myofibril']
  },
  {
    id: 'endothelial_cell',
    name: 'Vascular Endothelial Cell',
    scientificName: 'Cellula endothelialis vascularis',
    category: 'Circulation-Related Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'endothelium',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'tunica_intima',
        label: 'Return to Tunica Intima'
      }
    ],
    location: 'Forms the continuous cellular monolayer in direct contact with flowing blood.',
    description: 'Flat, polygonal squamous cell possessing tight junctions and metabolic secretory vesicles.',
    anatomy: 'Thickness 0.1-0.5 µm, length 20-50 µm. Features a flattened central oval nucleus, extensive caveolae for transcytosis, tight junctions (zonula occludens), and specialized rod-shaped storage organelles called Weibel-Palade bodies (storing von Willebrand factor and P-selectin).',
    functionDescription: 'Acts as a semipermeable barrier, synthesizes nitric oxide (eNOS) to relax vascular smooth muscle, secretes prostacyclin and tissue plasminogen activator (tPA) to prevent thrombosis, and regulates leukocyte homing.',
    connections: ['endothelium', 'tunica_intima', 'capillary_wall'],
    circulationRole: 'Dynamic antithrombotic barrier and vascular tone regulator.',
    oxygenRich: true,
    color: '#f43f5e',
    cameraPosition: [0.0, 0.0, 2.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_endothelial',
    tags: ['cell', 'endothelial', 'squamous', 'weibel_palade', 'nitric_oxide']
  },
  {
    id: 'vascular_smooth_muscle_cell',
    name: 'Vascular Smooth Muscle Cell (VSMC)',
    scientificName: 'Cellula muscularis levis vascularis',
    category: 'Circulation-Related Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'tunica_media',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'tunica_media',
        label: 'Return to Tunica Media'
      }
    ],
    location: 'Arranged concentrically within the Tunica Media of arteries, arterioles, and veins.',
    description: 'Elongated, spindle-shaped fusiform cell with a single central elongated nucleus.',
    anatomy: 'Length 20-200 µm, diameter 3-8 µm. Spindle-shaped with tapered ends. Possesses a single central "cigar-shaped" nucleus that corkscrews upon contraction. Lacks sarcomeres and striations; actin and myosin filaments attach to cytoplasmic and membrane-bound dense bodies (alpha-actinin).',
    functionDescription: 'Contracts slowly and sustains prolonged tension (tone) with minimal ATP consumption via calmodulin and myosin light chain kinase (MLCK) phosphorylation. Dictates systemic peripheral resistance and luminal caliber.',
    connections: ['tunica_media', 'smooth_muscle_tissue'],
    circulationRole: 'Contractile effector dictating vascular resistance and blood pressure.',
    oxygenRich: true,
    color: '#ea580c',
    cameraPosition: [0.0, 0.0, 2.2],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_vsmc',
    tags: ['cell', 'smooth_muscle', 'spindle_shaped', 'cigar_nucleus', 'vasomotor']
  },
  {
    id: 'fibroblast_cell',
    name: 'Fibroblast',
    scientificName: 'Fibroblastus',
    category: 'Circulation-Related Cells',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'tunica_adventitia',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'tunica_adventitia',
        label: 'Return to Tunica Adventitia'
      }
    ],
    location: 'Abundant in the Tunica Adventitia and cardiac connective tissue interstitium.',
    description: 'Active connective tissue cell synthesizing collagen, elastin, and extracellular ground substance.',
    anatomy: 'Stellate or elongated spindle shape with irregular cytoplasmic processes. Contains a large, oval, euchromatic nucleus with prominent nucleoli, abundant rough endoplasmic reticulum, and a prominent Golgi apparatus.',
    functionDescription: 'Synthesizes procollagen, tropoelastin, proteoglycans, and structural glycoproteins; remodels the extracellular matrix in response to mechanical wall shear stress and participates in wound healing and vascular repair.',
    connections: ['tunica_adventitia', 'connective_tissue'],
    circulationRole: 'Synthesizes and maintains the structural extracellular matrix of vessel walls.',
    oxygenRich: false,
    color: '#94a3b8',
    cameraPosition: [0.0, 0.0, 2.2],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_fibroblast',
    tags: ['cell', 'fibroblast', 'collagen_synthesis', 'extracellular_matrix']
  },
  {
    id: 'blood_plasma_matrix',
    name: 'Blood Plasma (Liquid Fluid Medium)',
    scientificName: 'Plasma sanguinis',
    category: 'Blood Components',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'blood_tissue',
    levelTransitions: [
      {
        targetLevel: 'tissue',
        targetStructureId: 'blood_tissue',
        label: 'Return to Blood Tissue Matrix'
      }
    ],
    location: 'Liquid extracellular matrix occupying ~55% of total circulating blood volume.',
    description: 'Straw-colored colloidal liquid medium in which all blood cells are suspended. NOTE: Plasma is the liquid extracellular fluid matrix, NOT a living cell.',
    anatomy: 'Aqueous solution: 90-92% water, 7% plasma proteins (Albumin ~60%, Globulins ~36%, Fibrinogen ~4%), and 1-2% dissolved electrolytes (Na+, K+, Ca2+, Cl-, HCO3-), glucose, lipids, amino acids, and urea.',
    functionDescription: 'Generates oncotic colloid osmotic pressure (~25 mmHg via albumin) to prevent pulmonary/tissue edema; transports hormones, lipids (via lipoproteins), clotting factors, and metabolic wastes; maintains extracellular pH (7.35-7.45).',
    connections: ['blood_tissue', 'rbc_cell', 'wbc_leukocyte', 'platelet_cell'],
    circulationRole: 'Hydrodynamic transport carrier and physiological fluid balance stabilizer.',
    oxygenRich: false,
    color: '#fef08a',
    cameraPosition: [0.0, 0.0, 2.4],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_plasma_fluid',
    tags: ['fluid', 'plasma', 'not_a_cell', 'albumin', 'oncotic_pressure', 'water']
  },

  // Backward compatibility aliases for existing simulations
  {
    id: 'rbc',
    name: 'Red Blood Cells (Erythrocytes)',
    scientificName: 'Erythrocyti',
    category: 'Blood Components',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'blood_tissue',
    location: 'Circulates throughout all cardiac chambers and vessels.',
    description: 'Biconcave enucleated discoid cells specialized for respiratory gas transport.',
    anatomy: 'Lacks nucleus, mitochondria; packed with hemoglobin.',
    functionDescription: 'Binds oxygen at alveolar capillaries and delivers it to tissues.',
    connections: ['capillaries', 'plasma'],
    circulationRole: 'Chief respiratory gas vehicle sustaining cellular respiration.',
    oxygenRich: true,
    color: '#dc2626',
    cameraPosition: [0.0, 0.0, 1.6],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_rbc_biconcave',
    tags: ['blood_cell', 'erythrocyte', 'hemoglobin']
  },
  {
    id: 'wbc',
    name: 'White Blood Cells (Leukocytes)',
    scientificName: 'Leukocyti',
    category: 'Blood Components',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'blood_tissue',
    location: 'Circulates in blood and migrates into tissues.',
    description: 'Nucleated immune cells protecting against pathogens.',
    anatomy: 'Granulocytes and agranulocytes.',
    functionDescription: 'Phagocytoses bacteria, releases microbicidal granules, and coordinates defense.',
    connections: ['plasma', 'venules'],
    circulationRole: 'Immune defense and inflammatory surveillance.',
    oxygenRich: false,
    color: '#f8fafc',
    cameraPosition: [0.0, 0.0, 1.6],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_wbc_group',
    tags: ['blood_cell', 'leukocyte', 'immunity']
  },
  {
    id: 'platelets',
    name: 'Platelets (Thrombocytes)',
    scientificName: 'Thrombocyti',
    category: 'Blood Components',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'blood_tissue',
    location: 'Circulates in blood plasma.',
    description: 'Small disc-shaped enucleated cellular fragments.',
    anatomy: 'Contains dense granules and alpha granules.',
    functionDescription: 'Adheres to injury sites to form primary hemostatic plug.',
    connections: ['plasma', 'endocardium'],
    circulationRole: 'Hemostatic gatekeeper.',
    oxygenRich: false,
    color: '#fbbf24',
    cameraPosition: [0.0, 0.0, 1.6],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_platelet',
    tags: ['blood_component', 'platelet', 'thrombocyte']
  },
  {
    id: 'plasma',
    name: 'Blood Plasma',
    scientificName: 'Plasma sanguinis',
    category: 'Blood Components',
    system: 'cardiovascular',
    biologicalLevel: 'cell',
    parentStructureId: 'blood_tissue',
    location: 'Liquid extracellular matrix.',
    description: 'Straw-colored liquid matrix (NOT a living cell).',
    anatomy: '90-92% water, 7% plasma proteins (albumin, globulins, fibrinogen).',
    functionDescription: 'Transports nutrients, hormones, electrolytes, and waste.',
    connections: ['rbc', 'wbc', 'platelets'],
    circulationRole: 'Hydrodynamic transport medium.',
    oxygenRich: false,
    color: '#fef08a',
    cameraPosition: [0.0, 0.0, 2.0],
    cameraTarget: [0.0, 0.0, 0.0],
    meshType: 'cell_plasma_fluid',
    tags: ['blood_component', 'plasma', 'not_a_cell']
  }
];

export const CARDIOVASCULAR_SIMULATIONS: SimulationDefinition[] = [
  {
    id: 'double_circulation',
    moduleId: 'cardiovascular',
    title: 'Complete Double Circulation Pathway',
    shortDescription: 'Continuous connected closed-circuit blood flow from tissues to heart, lungs, back to heart, and body.',
    fullDescription: 'Experience the complete journey of human blood circulation. Observe how desaturated venous blood from peripheral tissue capillary beds enters the vena cava, passes through the right heart into the pulmonary circuit for gas exchange, returns saturated to the left heart, and is ejected under high pressure through the aorta to perfuse systemic tissues.',
    loop: true,
    defaultSpeed: 1.0,
    educationalNotes: [
      'Human circulation is a closed, double circulatory system: Pulmonary Circuit and Systemic Circuit operate in series.',
      'A single drop of blood takes ~60 seconds at rest to complete a full transit through both circuits.',
      'Notice the dramatic color transition in lung capillaries from dark blue/cyan (deoxygenated) to bright crimson/red (oxygenated).'
    ],
    stages: [
      {
        id: 'stage_body_tissues',
        title: '1. Peripheral Tissues & Vena Cava Collection',
        description: 'Metabolic tissues consume oxygen and produce CO2. Deoxygenated blood gathers through venules into the Superior Vena Cava (head/upper limbs) and Inferior Vena Cava (lower body).',
        durationMs: 4000,
        activeStructureIds: ['superior_vena_cava', 'inferior_vena_cava', 'venules', 'femoral_veins'],
        cameraFocus: [0.4, 0.0, 0.0],
        cameraPosition: [1.8, 0.2, 4.0],
        bloodOxygenated: false,
        physiologicalMetrics: [
          { label: 'Oxygen Saturation (SaO2)', value: '70-75', unit: '%' },
          { label: 'Central Venous Pressure (CVP)', value: '3-8', unit: 'mmHg' },
          { label: 'Blood Phase', value: 'Deoxygenated Venous Return' }
        ]
      },
      {
        id: 'stage_right_atrium',
        title: '2. Right Atrial Filling & Tricuspid Transit',
        description: 'Venae cavae deliver blood into the Right Atrium. During atrial systole, the tricuspid valve opens widely, allowing blood to stream into the Right Ventricle.',
        durationMs: 3500,
        activeStructureIds: ['right_atrium', 'tricuspid_valve', 'right_ventricle'],
        cameraFocus: [0.5, 0.3, 0.1],
        cameraPosition: [1.5, 0.8, 2.8],
        bloodOxygenated: false,
        physiologicalMetrics: [
          { label: 'Right Atrial Pressure', value: '4-6', unit: 'mmHg' },
          { label: 'Tricuspid State', value: 'Open (Diastolic Inflow)' },
          { label: 'Volume (EDV)', value: '120-130', unit: 'mL' }
        ]
      },
      {
        id: 'stage_right_ventricle_ejection',
        title: '3. Right Ventricle Systole & Pulmonary Valve Opening',
        description: 'Right ventricle contracts; tricuspid valve snaps shut (S1 sound). Pressure overcomes pulmonary resistance (~15 mmHg), forcing the pulmonary valve open and ejecting blood into pulmonary arteries.',
        durationMs: 3500,
        activeStructureIds: ['right_ventricle', 'pulmonary_valve', 'pulmonary_arteries'],
        cameraFocus: [0.3, 0.5, 0.1],
        cameraPosition: [1.2, 1.2, 2.6],
        bloodOxygenated: false,
        physiologicalMetrics: [
          { label: 'RV Systolic Pressure', value: '25', unit: 'mmHg' },
          { label: 'Pulmonary Valve State', value: 'Open (Ejection)' },
          { label: 'Stroke Volume (RV)', value: '70', unit: 'mL' }
        ]
      },
      {
        id: 'stage_pulmonary_gas_exchange',
        title: '4. Pulmonary Capillary Gas Exchange in Lungs',
        description: 'Pulmonary arteries branch into microvascular capillary beds surrounding alveolar sacs. Hemoglobin releases CO2 and binds alveolar O2, shifting blood color from cyan/blue to vibrant crimson.',
        durationMs: 5000,
        activeStructureIds: ['pulmonary_arteries', 'capillaries', 'pulmonary_veins', 'rbc'],
        cameraFocus: [-0.2, 1.0, 0.0],
        cameraPosition: [-0.6, 1.5, 3.2],
        bloodOxygenated: true,
        physiologicalMetrics: [
          { label: 'Alveolar pO2', value: '104', unit: 'mmHg' },
          { label: 'Alveolar pCO2', value: '40', unit: 'mmHg' },
          { label: 'SaO2 Reached', value: '98-100', unit: '%' }
        ]
      },
      {
        id: 'stage_left_atrium_mitral',
        title: '5. Pulmonary Vein Return to Left Atrium & Mitral Flow',
        description: 'Four pulmonary veins deliver fully oxygenated blood into the Left Atrium. The mitral valve opens, permitting rapid filling of the thick-walled Left Ventricle.',
        durationMs: 3500,
        activeStructureIds: ['pulmonary_veins', 'left_atrium', 'mitral_valve', 'left_ventricle'],
        cameraFocus: [-0.5, 0.3, 0.0],
        cameraPosition: [-1.4, 0.8, 2.8],
        bloodOxygenated: true,
        physiologicalMetrics: [
          { label: 'Left Atrial Pressure', value: '8-10', unit: 'mmHg' },
          { label: 'Mitral Valve State', value: 'Open (Filling Phase)' },
          { label: 'Left Ventricle EDV', value: '120-130', unit: 'mL' }
        ]
      },
      {
        id: 'stage_left_ventricle_aortic_ejection',
        title: '6. Left Ventricle Systole & Aortic Valve Ejection',
        description: 'Thick myocardium of the left ventricle contracts intensely. The mitral valve snaps shut; ventricular pressure surpasses 80 mmHg, blowing open the aortic valve to launch stroke volume into the aorta.',
        durationMs: 3500,
        activeStructureIds: ['left_ventricle', 'aortic_valve', 'aorta', 'ascending_aorta'],
        cameraFocus: [-0.2, 0.5, 0.1],
        cameraPosition: [-0.8, 1.2, 3.0],
        bloodOxygenated: true,
        physiologicalMetrics: [
          { label: 'LV Peak Systolic Pressure', value: '120', unit: 'mmHg' },
          { label: 'Aortic Valve State', value: 'Open (High-Velocity Ejection)' },
          { label: 'Stroke Volume (LV)', value: '70-80', unit: 'mL' }
        ]
      },
      {
        id: 'stage_systemic_arteries',
        title: '7. Systemic Arterial Wave & Windkessel Propagation',
        description: 'The elastic aortic arch expands to buffer pressure and recoils during diastole. Blood surges into the carotid, subclavian, thoracic, renal, iliac, and femoral arterial branches.',
        durationMs: 4000,
        activeStructureIds: ['aortic_arch', 'carotid_arteries', 'descending_aorta', 'renal_arteries', 'iliac_arteries', 'femoral_arteries'],
        cameraFocus: [0.0, -0.5, 0.0],
        cameraPosition: [0.0, 0.5, 4.2],
        bloodOxygenated: true,
        physiologicalMetrics: [
          { label: 'Systemic Blood Pressure', value: '120/80', unit: 'mmHg' },
          { label: 'Pulse Wave Velocity', value: '5-8', unit: 'm/s' },
          { label: 'Cardiac Output', value: '5.0', unit: 'L/min' }
        ]
      },
      {
        id: 'stage_capillary_tissue_exchange',
        title: '8. Microcirculation & Tissue Nutrient Delivery',
        description: 'Arterioles throttle flow into systemic capillary networks. Oxygen dissociates from hemoglobin into cells while cellular CO2 and lactate are taken up. Blood re-enters venules to repeat the cycle.',
        durationMs: 4500,
        activeStructureIds: ['arterioles', 'capillaries', 'venules', 'rbc', 'plasma'],
        cameraFocus: [0.0, -2.0, 0.0],
        cameraPosition: [0.0, -1.8, 2.5],
        bloodOxygenated: false,
        physiologicalMetrics: [
          { label: 'Capillary Hydrostatic Pressure', value: '35 -> 15', unit: 'mmHg' },
          { label: 'Tissue pO2', value: '40', unit: 'mmHg' },
          { label: 'Cycle Status', value: 'Entering Venous Loop' }
        ]
      }
    ]
  },
  {
    id: 'heart_pumping_cycle',
    moduleId: 'cardiovascular',
    title: 'Heart Pumping Cycle (Cardiac Electromechanics)',
    shortDescription: 'Atrial systole, isovolumetric contraction, rapid ventricular ejection, and ventricular diastole.',
    fullDescription: 'Examine the 0.8-second cardiac cycle. Watch sinoatrial pacemaker conduction trigger atrial contraction, followed by atrioventricular delay, ventricular depolarization, valve closure, and elastic ventricular relaxation.',
    loop: true,
    defaultSpeed: 1.0,
    educationalNotes: [
      'Average human resting heart rate of 75 BPM corresponds to a 0.8-second cardiac cycle.',
      'Ventricular systole lasts ~0.3s; Ventricular diastole lasts ~0.5s.',
      'S1 heart sound ("lub") = AV valves closing; S2 heart sound ("dub") = Semilunar valves closing.'
    ],
    stages: [
      {
        id: 'cycle_atrial_systole',
        title: 'Stage 1: Atrial Systole (Active Ventricular Filling)',
        description: 'SA node fires; atria contract simultaneously. Tricuspid and mitral valves remain open, delivering the final 20-30% "atrial kick" of ventricular filling.',
        durationMs: 2500,
        activeStructureIds: ['right_atrium', 'left_atrium', 'tricuspid_valve', 'mitral_valve'],
        cameraFocus: [0.0, 0.3, 0.0],
        cameraPosition: [0.0, 1.0, 3.2],
        physiologicalMetrics: [
          { label: 'Cycle Phase', value: 'Atrial Systole (P wave)' },
          { label: 'Duration', value: '0.1', unit: 's' },
          { label: 'Atrial Contribution', value: '25', unit: '%' }
        ]
      },
      {
        id: 'cycle_isovolumetric_contraction',
        title: 'Stage 2: Isovolumetric Ventricular Contraction',
        description: 'QRS complex triggers ventricular contraction. Ventricular pressures spike above atrial pressures, slamming tricuspid and mitral valves shut (S1 heart sound). All four valves are closed.',
        durationMs: 2000,
        activeStructureIds: ['myocardium', 'tricuspid_valve', 'mitral_valve', 'septum'],
        cameraFocus: [0.0, -0.2, 0.1],
        cameraPosition: [0.0, 0.0, 3.0],
        physiologicalMetrics: [
          { label: 'Heart Sound', value: 'S1 ("Lub")' },
          { label: 'All 4 Valves', value: 'CLOSED' },
          { label: 'Ventricular Volume', value: 'Constant (EDV 125 mL)' }
        ]
      },
      {
        id: 'cycle_rapid_ejection',
        title: 'Stage 3: Rapid Ventricular Ejection',
        description: 'Ventricular pressure exceeds aortic (80 mmHg) and pulmonary (15 mmHg) pressures. Aortic and pulmonary valves blast open. Stroke volume is ejected into the arterial trunks.',
        durationMs: 3000,
        activeStructureIds: ['left_ventricle', 'right_ventricle', 'aortic_valve', 'pulmonary_valve', 'aorta'],
        cameraFocus: [-0.1, 0.4, 0.1],
        cameraPosition: [-0.4, 0.8, 3.0],
        physiologicalMetrics: [
          { label: 'Peak LV Pressure', value: '120', unit: 'mmHg' },
          { label: 'Peak RV Pressure', value: '25', unit: 'mmHg' },
          { label: 'Ejection Fraction', value: '60-65', unit: '%' }
        ]
      },
      {
        id: 'cycle_isovolumetric_relaxation',
        title: 'Stage 4: Isovolumetric Relaxation & Diastole',
        description: 'Ventricles repolarize (T wave) and relax. Arterial back-pressure snaps aortic and pulmonary valves shut (S2 heart sound). When pressure drops below atria, AV valves open for rapid passive filling.',
        durationMs: 3000,
        activeStructureIds: ['aortic_valve', 'pulmonary_valve', 'myocardium', 'endocardium'],
        cameraFocus: [0.0, 0.0, 0.0],
        cameraPosition: [0.0, 0.6, 3.4],
        physiologicalMetrics: [
          { label: 'Heart Sound', value: 'S2 ("Dub")' },
          { label: 'End-Systolic Volume (ESV)', value: '50', unit: 'mL' },
          { label: 'Diastolic Filling', value: 'Passive 75%' }
        ]
      }
    ]
  },
  {
    id: 'pulmonary_circulation',
    moduleId: 'cardiovascular',
    title: 'Pulmonary Circulation Dedicated Loop',
    shortDescription: 'Dedicated pathway through the right heart, pulmonary trunk, lung capillaries, and pulmonary veins.',
    fullDescription: 'Focus on the low-pressure, high-capacitance pulmonary circuit. Observe right ventricular ejection, blood branching into pulmonary arteries, diffusion across the respiratory alveolar-capillary barrier, and return through the four pulmonary veins.',
    loop: true,
    defaultSpeed: 1.0,
    educationalNotes: [
      'Total pulmonary transit time is only ~4 to 5 seconds.',
      'Red blood cells spend ~0.75 seconds in alveolar capillaries, more than enough time for 100% O2 equilibration.',
      'Mean pulmonary arterial pressure is only ~15 mmHg compared to systemic 93 mmHg.'
    ],
    stages: [
      {
        id: 'pulm_rv_launch',
        title: '1. Right Ventricular Ejection into Pulmonary Trunk',
        description: 'Deoxygenated blood enters the pulmonary trunk through the open pulmonary valve at low resistance.',
        durationMs: 3500,
        activeStructureIds: ['right_ventricle', 'pulmonary_valve', 'pulmonary_arteries'],
        cameraFocus: [0.2, 0.8, 0.1],
        cameraPosition: [0.8, 1.4, 2.8],
        bloodOxygenated: false
      },
      {
        id: 'pulm_alveolar_exchange',
        title: '2. Alveolar-Capillary Gas Diffusion',
        description: 'Blood flows across 300 million pulmonary alveoli. CO2 diffuses out across the 0.5 µm thin barrier while O2 binds to heme groups.',
        durationMs: 4500,
        activeStructureIds: ['pulmonary_arteries', 'capillaries', 'rbc'],
        cameraFocus: [-0.2, 1.0, 0.0],
        cameraPosition: [-0.4, 1.5, 2.6],
        bloodOxygenated: true
      },
      {
        id: 'pulm_veins_return',
        title: '3. Return via 4 Pulmonary Veins to Left Atrium',
        description: 'Saturated blood gathers into 2 right and 2 left pulmonary veins, emptying directly into the Left Atrium.',
        durationMs: 3500,
        activeStructureIds: ['pulmonary_veins', 'left_atrium', 'mitral_valve'],
        cameraFocus: [-0.6, 0.5, -0.1],
        cameraPosition: [-1.4, 0.8, 2.6],
        bloodOxygenated: true
      }
    ]
  },
  {
    id: 'systemic_circulation',
    moduleId: 'cardiovascular',
    title: 'Systemic Circulation Dedicated Loop',
    shortDescription: 'High-pressure distribution from the left ventricle through the aorta to all peripheral organs.',
    fullDescription: 'Explore the high-resistance systemic loop. Trace blood leaving the left ventricle, passing through the aorta and major systemic arterial divisions (carotid, subclavian, renal, iliac, femoral) and returning via the venae cavae.',
    loop: true,
    defaultSpeed: 1.0,
    educationalNotes: [
      'Systemic circulation contains ~84% of total blood volume (64% in veins, 13% in arteries, 7% in capillaries).',
      'The venous system acts as a high-capacitance blood reservoir.',
      'Left ventricular wall work is roughly six times greater than right ventricular work.'
    ],
    stages: [
      {
        id: 'sys_lv_ejection',
        title: '1. Left Ventricular Systole & Aortic Pulse',
        description: 'Powerful left ventricular contraction launches high-pressure stroke volume into the ascending aorta.',
        durationMs: 3500,
        activeStructureIds: ['left_ventricle', 'aortic_valve', 'ascending_aorta', 'aorta'],
        cameraFocus: [-0.2, 0.4, 0.1],
        cameraPosition: [-0.8, 1.0, 2.8],
        bloodOxygenated: true
      },
      {
        id: 'sys_arterial_branching',
        title: '2. Supra-Aortic & Visceral Arterial Distribution',
        description: 'Blood branches to the brain via carotid arteries, upper limbs via subclavian arteries, and abdominal viscera via descending aorta and renal arteries.',
        durationMs: 4000,
        activeStructureIds: ['aortic_arch', 'carotid_arteries', 'descending_aorta', 'renal_arteries'],
        cameraFocus: [0.0, 0.0, 0.0],
        cameraPosition: [0.0, 0.8, 3.8],
        bloodOxygenated: true
      },
      {
        id: 'sys_peripheral_perfusion',
        title: '3. Lower Limb Perfusion & Venous Return',
        description: 'Iliac and femoral arteries deliver oxygenated blood to leg muscles. Blood enters microcirculation and returns via femoral, iliac, and inferior vena cava.',
        durationMs: 4000,
        activeStructureIds: ['iliac_arteries', 'femoral_arteries', 'femoral_veins', 'iliac_veins', 'inferior_vena_cava'],
        cameraFocus: [0.0, -2.5, 0.0],
        cameraPosition: [0.0, -2.0, 3.6],
        bloodOxygenated: false
      }
    ]
  },
  {
    id: 'capillary_exchange',
    moduleId: 'cardiovascular',
    title: 'Capillary Exchange & Microcirculation',
    shortDescription: 'Starling forces, filtration, reabsorption, and cellular oxygen/nutrient transfer in capillary beds.',
    fullDescription: 'Zoom into the microcirculatory exchange unit. Observe arteriolar precapillary control, single-file red blood cell deformability through 7-micron capillaries, transcapillary Starling filtration and oncotic reabsorption, and venous collection.',
    loop: true,
    defaultSpeed: 1.0,
    educationalNotes: [
      'Total capillary surface area in an adult human exceeds 1,000 square meters.',
      'At arteriolar end: Hydrostatic pressure (35 mmHg) exceeds Oncotic pressure (25 mmHg) -> Net filtration out.',
      'At venular end: Oncotic pressure (25 mmHg) exceeds Hydrostatic pressure (15 mmHg) -> Net reabsorption in.'
    ],
    stages: [
      {
        id: 'cap_arteriolar_throttling',
        title: '1. Arteriolar Resistance & Precapillary Regulation',
        description: 'Vascular smooth muscle adjusts luminal diameter. Precapillary sphincters dilate to let blood enter the capillary network according to local metabolic demand.',
        durationMs: 3500,
        activeStructureIds: ['arterioles', 'capillaries'],
        cameraFocus: [-0.6, -1.0, 0.0],
        cameraPosition: [-0.8, -0.8, 2.2],
        bloodOxygenated: true
      },
      {
        id: 'cap_single_file_transit',
        title: '2. Single-File Erythrocyte Deformability & O2 Diffusion',
        description: 'Biconcave red blood cells squeeze through narrow capillaries in single-file formation, bringing hemoglobin into ultra-close proximity with the endothelial membrane for oxygen release.',
        durationMs: 4000,
        activeStructureIds: ['capillaries', 'rbc', 'plasma'],
        cameraFocus: [0.0, 0.0, 0.0],
        cameraPosition: [0.0, 0.0, 1.8],
        bloodOxygenated: false
      },
      {
        id: 'cap_venular_coalescence',
        title: '3. Fluid Reabsorption & Venular Drainage',
        description: 'Plasma oncotic pressure reabsorbs 90% of filtered interstitial fluid. Deoxygenated, metabolite-laden blood drains into post-capillary venules toward systemic veins.',
        durationMs: 3500,
        activeStructureIds: ['capillaries', 'venules', 'plasma'],
        cameraFocus: [0.6, -1.0, 0.0],
        cameraPosition: [0.8, -0.8, 2.2],
        bloodOxygenated: false
      }
    ]
  }
];

