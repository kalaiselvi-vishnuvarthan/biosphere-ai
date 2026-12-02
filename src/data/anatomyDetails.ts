import type { ExtendedOrganInfo } from '../types/anatomy';

export const ORGAN_DETAILS_DATABASE: Record<string, ExtendedOrganInfo> = {
  heart: {
    id: 'heart',
    scientificName: 'Cor (Cardiac Organ)',
    commonName: 'Human Heart',
    system: 'cardiac',
    location: 'Thoracic cavity inside the middle mediastinum, behind the sternum and slightly to the left.',
    primaryFunction: 'Muscular double-pump driving pulmonary (right heart) and systemic (left heart) circulation.',
    detailedDescription: 'The heart is a hollow muscular organ composed of cardiac muscle (myocardium). It has four internal chambers: right atrium, right ventricle, left atrium, and left ventricle. Heart valves (tricuspid, bicuspid/mitral, aortic, pulmonary) enforce unidirectional blood flow.',
    clinicalNotes: 'Coronary artery blockage leads to myocardial infarction (heart attack). Sinoatrial (SA) node acts as the natural pacemaker generating rhythmic cardiac impulses at 72 bpm.',
    neetKeyPoints: [
      'Origin: Mesodermal in embryological origin.',
      'Pacemaker of heart: Sinoatrial (SA) node located in the upper right wall of the right atrium.',
      'Double Circulation: Discovered by William Harvey; consists of pulmonary and systemic loops.',
      'Cardiac Cycle Duration: 0.8 seconds (Atrial systole: 0.1s, Ventricular systole: 0.3s, Joint diastole: 0.4s).',
      'Heart Sounds: "LUBB" (closure of AV valves) and "DUBB" (closure of semilunar valves).'
    ],
    relatedTopics: ['human-physiology-circulatory', 'human-anatomy-cardiovascular', 'health-and-disease-cvd'],
    attribution: 'BodyParts3D, © Database Center for Life Science licensed under CC BY 4.0'
  },
  liver: {
    id: 'liver',
    scientificName: 'Hepar',
    commonName: 'Liver',
    system: 'digestive',
    location: 'Upper right quadrant of abdominal cavity, directly beneath the diaphragm.',
    primaryFunction: 'Largest internal gland; synthesizes bile, metabolizes carbohydrates/proteins/fats, detoxifies xenobiotics, and stores glycogen.',
    detailedDescription: 'Divided into right and left main lobes, further structured into hepatic lobules with central veins and portal triads (hepatic artery, portal vein, bile duct). Produces bile stored in the gallbladder.',
    clinicalNotes: 'Cirrhosis involves hepatic fibrosis due to chronic alcoholism or viral hepatitis. Jaundice results from elevated serum bilirubin levels.',
    neetKeyPoints: [
      'Largest gland of the human body (weight: 1.2 to 1.5 kg).',
      'Structural and functional unit: Hepatic lobules covered by Glisson’s capsule.',
      'Bile production: Bile lacks digestive enzymes but contains bile salts (sodium glycocholate & taurocholate) essential for emulsification of fats.',
      'Deamination & Urea Cycle: Ammonia is converted into urea in hepatocytes via the Ornithine cycle.',
      'Kupffer cells: Specialized hepatic macrophages performing phagocytosis.'
    ],
    relatedTopics: ['human-physiology-digestion', 'human-anatomy-digestive', 'biomolecules-lipids'],
    attribution: 'BodyParts3D, © Database Center for Life Science licensed under CC BY 4.0'
  },
  brain: {
    id: 'brain',
    scientificName: 'Encephalon',
    commonName: 'Brain',
    system: 'nervous',
    location: 'Cranial cavity of the skull, surrounded by three meningeal layers (dura, arachnoid, pia mater) and cerebrospinal fluid (CSF).',
    primaryFunction: 'Master control center of the nervous system; processes sensory inputs, regulates motor output, cognition, emotion, and autonomic reflexes.',
    detailedDescription: 'Divided into forebrain (cerebrum, thalamus, hypothalamus), midbrain (tectum, tegmentum), and hindbrain (cerebellum, pons, medulla oblongata). Corpus callosum connects the two cerebral hemispheres.',
    clinicalNotes: 'Stroke (cerebrovascular accident) occurs due to cerebral ischemia or hemorrhage. Hypothalamus regulates body temperature (thermostat of the body).',
    neetKeyPoints: [
      'Thermoregulatory & Hunger center: Hypothalamus (also controls pituitary hormone release).',
      'Cerebellum: Controls muscular coordination, posture, and body balance during movement.',
      'Medulla Oblongata: Contains vital centers for respiration, cardiovascular reflexes, and gastric secretions.',
      'Corpus Callosum: Transverse tract of nerve fibers connecting left and right cerebral hemispheres (characteristic of mammals).',
      'Cerebrospinal Fluid (CSF): Secreted by choroid plexus, cushions against mechanical shock.'
    ],
    relatedTopics: ['human-physiology-nervous', 'human-anatomy-nervous', 'health-and-disease-neurology'],
    attribution: 'BodyParts3D, © Database Center for Life Science licensed under CC BY 4.0'
  },
  stomach: {
    id: 'stomach',
    scientificName: 'Gaster',
    commonName: 'Stomach',
    system: 'digestive',
    location: 'Upper left abdominal cavity below the diaphragm.',
    primaryFunction: 'J-shaped muscular pouch storing food, churning it with gastric juice (HCl, pepsinogen, mucus) to form acidic chyme.',
    detailedDescription: 'Comprises cardiac, fundus, body, and pyloric regions. Oxyntic (parietal) cells secrete HCl and Intrinsic Factor (for Vitamin B12 absorption). Chief (peptic) cells secrete zymogen pepsinogen.',
    clinicalNotes: 'Helicobacter pylori infection causes peptic ulcer disease. Pernicious anemia results from loss of gastric parietal cells (lack of intrinsic factor).',
    neetKeyPoints: [
      'Parietal / Oxyntic Cells: Secrete HCl (pH 1.8) and Castle’s Intrinsic Factor (essential for Vit B12 absorption).',
      'Chief / Peptic Cells: Secrete inactive pepsinogen, activated by HCl into pepsin.',
      'Rennin: Proteolytic enzyme found in infant gastric juice to digest milk proteins (casein).',
      'Sphincter of Boyden & Pyloric Sphincter regulate stomach emptying into the duodenum.'
    ],
    relatedTopics: ['human-physiology-digestion', 'human-anatomy-digestive', 'biomolecules-enzymes'],
    attribution: 'BodyParts3D, © Database Center for Life Science licensed under CC BY 4.0'
  },
  kidneys: {
    id: 'kidney',
    scientificName: 'Ren',
    commonName: 'Kidneys',
    system: 'urinary',
    location: 'Retroperitoneal on either side of the vertebral column between T12 and L3 vertebrae.',
    primaryFunction: 'Excretory and osmoregulatory organ filtering blood to form urine, maintaining salt-water balance, pH, and secreting erythropoietin.',
    detailedDescription: 'Bean-shaped organs containing ~1 million functional units called nephrons each. A nephron consists of a renal corpuscle (Glomerulus + Bowman’s capsule) and renal tubule (PCT, Loop of Henle, DCT).',
    clinicalNotes: 'Uremia occurs when nitrogenous waste accumulates due to renal failure. Hemodialysis filters blood artificially.',
    neetKeyPoints: [
      'Functional unit: Nephron (~1 million per kidney). Cortical vs Juxtamedullary nephrons.',
      'Glomerular Filtration Rate (GFR): ~125 mL/min or 180 Liters/day.',
      'Counter-Current Mechanism: Maintained by Loop of Henle and Vasa Recta to produce concentrated urine (4x hypertonic to plasma).',
      'JGA (Juxtaglomerular Apparatus): Secretes Renin in response to low GFR/blood pressure, triggering RAAS cascade.',
      'ADH (Vasopressin): Released from posterior pituitary; increases water reabsorption in DCT and collecting duct.'
    ],
    relatedTopics: ['human-physiology-excretion', 'human-anatomy-urinary', 'health-and-disease-renal'],
    attribution: 'BodyParts3D, © Database Center for Life Science licensed under CC BY 4.0'
  },
  lungs: {
    id: 'lung',
    scientificName: 'Pulmo',
    commonName: 'Lungs',
    system: 'respiratory',
    location: 'Thoracic cavity protected by ribcage, intercostal muscles, and pleural membranes.',
    primaryFunction: 'Organs of gas exchange where O2 diffuses from alveolar air into pulmonary capillary blood, and CO2 diffuses out.',
    detailedDescription: 'Right lung has 3 lobes (superior, middle, inferior); left lung has 2 lobes with cardiac notch. Contain millions of micro-sacs called alveoli coated with pulmonary surfactant (dipalmitoylphosphatidylcholine).',
    clinicalNotes: 'Emphysema (often due to cigarette smoking) damages alveolar walls, reducing surface area for gas exchange.',
    neetKeyPoints: [
      'Alveoli: Primary site of gas exchange (~300 million in lungs); wall thickness < 1 micrometer.',
      'Pulmonary Surfactant: Reduces alveolar surface tension to prevent collapse during expiration.',
      'Tidal Volume (TV): ~500 mL; Vital Capacity (VC): ~3500 - 4500 mL.',
      'Oxygen Hemoglobin Dissociation Curve: Sigmoid shape. Shifted right by high CO2, high H+, high temperature (Bohr Effect).'
    ],
    relatedTopics: ['human-physiology-respiration', 'human-anatomy-respiratory', 'health-and-disease-pulmonary'],
    attribution: 'BodyParts3D, © Database Center for Life Science licensed under CC BY 4.0'
  },
  pancreas: {
    id: 'pancreas',
    scientificName: 'Pancreas',
    commonName: 'Pancreas',
    system: 'endocrine',
    location: 'Retroperitoneal, nestled in the C-shaped loop of the duodenum.',
    primaryFunction: 'Heterocrine (composite) gland: exocrine acini produce pancreatic juice; endocrine Islets of Langerhans secrete insulin and glucagon.',
    detailedDescription: 'Exocrine portion (~99%) secretes trypsinogen, chymotrypsinogen, lipases, and bicarbonate. Endocrine portion (~1%) contains Alpha cells (Glucagon), Beta cells (Insulin), and Delta cells (Somatostatin).',
    clinicalNotes: 'Diabetes Mellitus Type 1 results from autoimmune destruction of Beta cells. Type 2 involves insulin resistance.',
    neetKeyPoints: [
      'Composite / Heterocrine Gland: Both exocrine (99%) and endocrine (1%) functions.',
      'Beta cells of Islets of Langerhans: Secrete Insulin (hypoglycemic hormone; promotes glucose uptake & glycogenesis).',
      'Alpha cells: Secrete Glucagon (hyperglycemic hormone; promotes glycogenolysis & gluconeogenesis).',
      'Pancreatic Duct (Duct of Wirsung) joins bile duct to form Hepatopancreatic duct opening into duodenum guarded by Sphincter of Oddi.'
    ],
    relatedTopics: ['human-physiology-endocrine', 'human-physiology-digestion', 'health-and-disease-diabetes'],
    attribution: 'BodyParts3D, © Database Center for Life Science licensed under CC BY 4.0'
  },
  spleen: {
    id: 'spleen',
    scientificName: 'Lien / Splen',
    commonName: 'Spleen',
    system: 'lymphatic',
    location: 'Upper left quadrant of the abdomen, posterior to the stomach and below the diaphragm.',
    primaryFunction: 'Graveyard of RBCs, reservoir of erythrocytes, and secondary lymphoid organ filtering blood pathogens.',
    detailedDescription: 'Contains red pulp (filters worn-out RBCs & stores blood platelets) and white pulp (lymphoid tissue containing T and B lymphocytes generating immune responses).',
    clinicalNotes: 'Splenomegaly is spleen enlargement due to malaria, leukemia, or portal hypertension.',
    neetKeyPoints: [
      'Graveyard of Erythrocytes (RBCs): Old RBCs (~120 days lifespan) are destroyed here.',
      'Secondary Lymphoid Organ: Site of B & T lymphocyte proliferation and active immune response.',
      'Blood Reservoir: Stores large volume of erythrocytes released during emergency hemorrhages.'
    ],
    relatedTopics: ['human-physiology-lymphatic', 'health-and-disease-immunity', 'cell-biology-blood'],
    attribution: 'BodyParts3D, © Database Center for Life Science licensed under CC BY 4.0'
  },
  uterus: {
    id: 'uterus',
    scientificName: 'Uterus / Matrix',
    commonName: 'Uterus (Womb)',
    system: 'reproductive',
    location: 'Pelvic cavity between the urinary bladder anteriorly and rectum posteriorly.',
    primaryFunction: 'Nourishing and housing a fertilized ovum until birth; inner mucosal lining (endometrium) undergoes cyclic changes during the menstrual cycle.',
    detailedDescription: 'Hollow thick-walled muscular organ comprising fundus, body (corpus), lower uterine segment, and cervix. Its thick muscular wall (myometrium) consists of smooth muscle capable of powerful labor contractions under oxytocin stimulation.',
    clinicalNotes: 'Endometriosis, uterine fibroids (leiomyomas), and cervical carcinoma (screened via Pap smear; associated with high-risk HPV strains).',
    neetKeyPoints: [
      'Endometrium: Inner glandular layer undergoing cyclic changes during the menstrual cycle.',
      'Myometrium: Middle thick muscular layer exhibiting strong contractions during parturition.',
      'Implantation: Blastocyst implants into the functional layer of endometrium ~7 days post-fertilization.',
      'Oxytocin: Hormone from posterior pituitary inducing uterine labor contractions via a positive feedback loop.'
    ],
    relatedTopics: ['human-reproduction-female', 'reproductive-health-contraception'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 (CC BY 4.0)'
  },
  ovary: {
    id: 'ovary',
    scientificName: 'Ovarium',
    commonName: 'Ovary',
    system: 'reproductive',
    location: 'Lateral wall of upper pelvic cavity, attached to the broad ligament by mesovarium and to the uterus by ovarian ligament.',
    primaryFunction: 'Primary female sex organ producing female gametes (ova/eggs) and steroid hormones (estrogen and progesterone).',
    detailedDescription: 'Paired almond-shaped organs consisting of an outer cortex (containing developing ovarian follicles: primary, secondary, mature Graafian follicle) and inner vascular medulla.',
    clinicalNotes: 'Polycystic Ovary Syndrome (PCOS) involves hormonal imbalance, anovulation, and multiple follicular cysts. Ovulation is triggered by an LH surge around day 14 of the cycle.',
    neetKeyPoints: [
      'Primary Female Sex Organs: Produce female gametes (ova) and hormones (Estrogen, Progesterone, Relaxin, Inhibin).',
      'Ovulation: Release of secondary oocyte from mature Graafian follicle triggered by LH surge.',
      'Corpus Luteum: Yellow endocrine structure formed post-ovulation from ruptured Graafian follicle; secretes high levels of Progesterone.',
      'Corpus Albicans: Fibrotic scar formed if fertilization does not occur.'
    ],
    relatedTopics: ['human-reproduction-gametogenesis', 'human-reproduction-female'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 (CC BY 4.0)'
  },
  fallopian: {
    id: 'fallopian',
    scientificName: 'Tuba Uterina / Salpinx',
    commonName: 'Uterine / Fallopian Tube',
    system: 'reproductive',
    location: 'Extend laterally from superior corners of uterus toward ovaries on each side (~10-12 cm long).',
    primaryFunction: 'Transports ovulated secondary oocyte toward uterus; site of fertilization (specifically the ampulla).',
    detailedDescription: 'Divided into four regions: Infundibulum (funnel-shaped with finger-like fimbriae), Ampulla (wide, curved central region), Isthmus (narrow lumen adjacent to uterus), and Uterine part.',
    clinicalNotes: 'Ectopic pregnancy most commonly occurs in the ampulla of the fallopian tube. Tubal ligation is a surgical permanent contraceptive method in females.',
    neetKeyPoints: [
      'Site of Fertilization: Ampulla / Ampullary-isthmic junction.',
      'Fimbriae: Finger-like projections at infundibulum edge that collect ovulated oocyte from peritoneal cavity.',
      'Ciliated Epithelium: Simple ciliated columnar epithelium lining interior lumen propels egg/zygote toward uterus.',
      'Tubectomy / Tubal Ligation: Surgical cutting/tying of fallopian tubes blocking gamete transport.'
    ],
    relatedTopics: ['human-reproduction-female', 'reproductive-health-contraception'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 (CC BY 4.0)'
  },
  vagina: {
    id: 'vagina',
    scientificName: 'Vagina',
    commonName: 'Vagina',
    system: 'reproductive',
    location: 'Fibromuscular canal extending from vulva to uterine cervix retrovesically.',
    primaryFunction: 'Female copulatory organ, birth canal during childbirth, and exit channel for menstrual flow.',
    detailedDescription: 'Elastic muscular tube lined by non-keratinized stratified squamous epithelium. Normal vaginal flora (Lactobacillus acidophilus) ferments glycogen into lactic acid, maintaining an acidic pH (~3.8-4.5) to inhibit pathogenic infections.',
    clinicalNotes: 'Vaginitis/Candidiasis results from disruption of normal acidic vaginal flora.',
    neetKeyPoints: [
      'Epithelium: Non-keratinized stratified squamous epithelium.',
      'Normal Flora: Lactobacillus produces lactic acid ensuring protective acidic microenvironment.',
      'Hymen: Thin vascularized mucosal fold partially covering vaginal orifice.'
    ],
    relatedTopics: ['human-reproduction-female', 'health-and-disease-infections'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 (CC BY 4.0)'
  },
  mammary: {
    id: 'mammary',
    scientificName: 'Mamma',
    commonName: 'Mammary Gland / Breast',
    system: 'reproductive',
    location: 'Anterior thoracic wall overlying pectoralis major muscles (2nd to 6th ribs).',
    primaryFunction: 'Exocrine gland producing and secreting milk (lactation) for infant nourishment following childbirth.',
    detailedDescription: 'Composed of 15-20 glandular lobes embedded in adipose tissue. Each lobe contains alveoli lined by milk-secreting epithelial cells, draining into lactiferous ducts, lactiferous sinuses, and opening at the nipple.',
    clinicalNotes: 'Prolactin (from anterior pituitary) stimulates milk synthesis; Oxytocin (from posterior pituitary) stimulates milk ejection/letdown reflex via myoepithelial cell contraction.',
    neetKeyPoints: [
      'Milk Synthesis: Stimulated by Prolactin (PRH / Anterior Pituitary).',
      'Milk Ejection Reflex: Stimulated by Oxytocin (Posterior Pituitary) causing contraction of myoepithelial cells around alveoli.',
      'Colostrum: Yellowish first milk produced in initial days post-parturition, rich in IgA antibodies providing passive immunity to newborn.',
      'Pathway of Milk: Alveoli -> Mammary tubules -> Mammary duct -> Mammary ampulla -> Lactiferous duct -> Nipple.'
    ],
    relatedTopics: ['human-reproduction-lactation', 'human-reproduction-female'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 (CC BY 4.0)'
  },
  fat: {
    id: 'fat',
    scientificName: 'Adipose Tissue Mammae',
    commonName: 'Breast Adipose Mound',
    system: 'mammary',
    location: 'Subcutaneous layer of anterior chest wall enclosing mammary glandular lobules.',
    primaryFunction: 'Provides structural cushioning, contour, protection, and lipid energy storage supporting mammary gland lobes.',
    detailedDescription: 'The female breast consists predominantly of subcutaneous adipose tissue interspersed between connective tissue septa (Cooper’s ligaments). The volume of adipose tissue determines overall breast size without impacting milk-producing capability.',
    clinicalNotes: 'Breast adipose tissue undergoes hormonal changes during puberty, pregnancy, and menopause, sensitive to estrogen and progesterone levels.',
    neetKeyPoints: [
      'Glandular tissue in each breast is divided into 15-20 mammary lobes containing clusters of cells called alveoli.',
      'Variable amounts of adipose tissue surround the glandular lobes, determining external contour.',
      'Cooper’s suspensory ligaments extend from the pectoral fascia to the dermis through the adipose mound.'
    ],
    relatedTopics: ['human-reproduction-female', 'human-reproduction-lactation'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 / Visible Human Female (CC BY 4.0)'
  },
  lactiferous: {
    id: 'lactiferous',
    scientificName: 'Ductus Lactiferi et Sinus',
    commonName: 'Lactiferous Ducts & Sinuses',
    system: 'mammary',
    location: 'Radiating from mammary alveolar lobes toward the nipple-areolar complex.',
    primaryFunction: 'Transport and temporary reservoir of milk produced by alveolar secretor cells during lactation.',
    detailedDescription: 'Each mammary lobe is drained by a lactiferous duct. Approaching the areola, each duct expands into a lactiferous sinus (ampulla) where milk accumulates, before narrowing to open independently on the surface of the nipple.',
    clinicalNotes: 'Oxytocin stimulates myoepithelial cells surrounding alveoli and ducts to contract, propelling milk into sinuses during the milk ejection reflex.',
    neetKeyPoints: [
      'Pathway of Milk flow: Alveoli -> Mammary tubules -> Mammary duct -> Mammary ampulla (sinus) -> Lactiferous duct -> Nipple.',
      'Neuroendocrine reflex: Sucking stimulus signals hypothalamus -> posterior pituitary releases oxytocin.',
      'Number of duct openings: Approximately 15-20 microscopic duct orifices open on the surface of the nipple.'
    ],
    relatedTopics: ['human-reproduction-lactation', 'human-reproduction-female'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 / Visible Human Female (CC BY 4.0)'
  },
  suspensory_ligaments: {
    id: 'suspensory_ligaments',
    scientificName: 'Ligamenta Suspensoria Mammaria (Cooper)',
    commonName: "Cooper's Suspensory Ligaments",
    system: 'mammary',
    location: 'Extending from deep pectoral fascia through subcutaneous adipose tissue to the dermis of breast skin.',
    primaryFunction: 'Fibrous bands providing mechanical support and maintaining upright breast structural suspension.',
    detailedDescription: 'Cooper’s ligaments are tough fibrous connective tissue bands that run throughout the breast parenchymal tissue, anchoring the gland to the deep fascia covering pectoralis major and serratus anterior.',
    clinicalNotes: 'Tumor invasion into Cooper’s ligaments causes dimpling (peau d’orange) of the overlying breast skin, a classic clinical sign of breast carcinoma.',
    neetKeyPoints: [
      'Named after Sir Astley Cooper (1840).',
      'Structural connective tissue ligaments that suspend the mammary gland on the chest wall.',
      'Infiltration by malignant neoplasms leads to ligament retraction and characteristic skin puckering.'
    ],
    relatedTopics: ['human-reproduction-female', 'human-anatomy-skeletal'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 / Visible Human Female (CC BY 4.0)'
  },
  nipple: {
    id: 'nipple',
    scientificName: 'Papilla Mammae & Areola',
    commonName: 'Nipple-Areola Complex',
    system: 'mammary',
    location: 'Center of anterior breast surface, typically overlying the 4th intercostal space.',
    primaryFunction: 'External conduit for milk delivery to nursing infant; richly innervated with sensory mechanoreceptors triggering lactation reflexes.',
    detailedDescription: 'The nipple is surrounded by the circular pigmented areola containing sebaceous Montgomery glands (areolar tubercles) which secrete an oily lubricant during pregnancy and lactation to protect the nipple skin.',
    clinicalNotes: 'Tactile stimulation of mechanoreceptors triggers rapid afferent signals to the supraoptic and paraventricular nuclei of the hypothalamus.',
    neetKeyPoints: [
      'Montgomery glands: Specialized sebaceous glands that lubricate and protect the areola during suckling.',
      'Erectile tissue: Smooth muscle fibers oriented radially and circularly within the nipple cause erection upon cold or tactile stimulation.',
      'Sensory innervation: Branches of lateral and anterior cutaneous nerves (4th intercostal nerve).'
    ],
    relatedTopics: ['human-reproduction-lactation', 'human-reproduction-female'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 / Visible Human Female (CC BY 4.0)'
  },
  cervix: {
    id: 'cervix',
    scientificName: 'Cervix Uteri',
    commonName: 'Cervix (Uterine Neck)',
    system: 'reproductive',
    location: 'Lower cylindrical portion of the uterus extending into the upper vaginal canal.',
    primaryFunction: 'Provides a passage between vaginal cavity and uterine cavity, produces cervical mucus regulating sperm entry, and acts as the birth canal during labor.',
    detailedDescription: 'Comprises the internal os (opening into uterine body), cervical canal, and external os (opening into vagina). Mucus changes viscosity during the ovulatory LH surge, becoming watery and alkaline to facilitate sperm penetration.',
    clinicalNotes: 'Papanicolaou (Pap) smear screens for cervical dysplasia and carcinoma caused by high-risk human papillomavirus (HPV strains 16 & 18).',
    neetKeyPoints: [
      'Cervical canal: Cavity of the cervix that along with the vagina forms the birth canal.',
      'Cervical mucus: Thin, alkaline, and receptive to sperm under estrogen at ovulation; thick and cellular under progesterone.',
      'Cervical dilation: Reaches 10 cm during the first stage of labor under the influence of relaxin and oxytocin.'
    ],
    relatedTopics: ['human-reproduction-female', 'health-and-disease-infections'],
    attribution: 'HuBMAP Female Reference Organ Assembly v1.5 / Visible Human Female (CC BY 4.0)'
  },
  skin: {
    id: 'skin',
    scientificName: 'Cutis (Integumentum Commune)',
    commonName: 'Body Surface / Skin',
    system: 'integumentary',
    location: 'Outermost layer of the entire body covering all external surfaces.',
    primaryFunction: 'Primary immune and physical barrier against pathogens, UV radiation, fluid loss, and thermal fluctuations.',
    detailedDescription: 'Composed of stratified squamous keratinized epithelium (epidermis) and underlying collagenous dermis with sweat glands, sebaceous glands, hair follicles, and cutaneous sensory receptors.',
    clinicalNotes: 'Melanin synthesized by melanocytes in the stratum basale protects deep cells from ultraviolet DNA damage.',
    neetKeyPoints: [
      'Largest organ of the human body by surface area (~1.5 to 2 square meters) and mass (~16% of total body weight).',
      'Thermoregulation: Vasodilation/vasoconstriction of dermal capillaries and evaporative cooling via eccrine sweat glands.',
      'Synthesis of Vitamin D: 7-dehydrocholesterol is converted to cholecalciferol (Vitamin D3) upon exposure to UV-B radiation.'
    ],
    relatedTopics: ['human-physiology-skin', 'human-anatomy-integumentary'],
    attribution: 'HuBMAP / Visible Human Female 3DPX-020986 (CC BY 4.0)'
  }
};

