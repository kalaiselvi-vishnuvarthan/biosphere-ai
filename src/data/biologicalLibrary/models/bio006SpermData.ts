import type { BiologicalModelEntry, BiologicalStructure } from '../biologicalModelTypes';

export const SPERM_STRUCTURES: BiologicalStructure[] = [
  {
    id: 'acrosome',
    name: 'Acrosomal Cap',
    scientificName: 'Acrosoma',
    category: 'Secretory Vesicle',
    description: 'A specialized cap-like lysosomal-derived organelle covering the anterior two-thirds of the condensed sperm nucleus. Contains concentrated hydrolytic enzymes including hyaluronidase, acrosin (serine protease), and neuraminidase.',
    function: 'Undergoes the acrosome reaction upon contact with zona pellucida glycoprotein ZP3, releasing enzymes that digest the cumulus cell intercellular matrix and drill through the zona pellucida during fertilization.',
    clinicalNotes: 'Globozoospermia (round-headed sperm): complete failure of acrosome biogenesis due to DPY19L2 gene mutations, producing round-headed, acrosome-deficient sperm incapable of natural fertilization (requires ICSI with assisted oocyte activation).',
    meshName: 'acrosome',
    color: '#38bdf8', // vivid sky blue
    explodedOffset: [0.0, 0.0, 0.85],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'nucleus',
    name: 'Haploid Nucleus',
    scientificName: 'Nucleus spermatozoi',
    category: 'Organelle',
    description: 'The highly flattened, spatulate nucleus containing the paternal haploid genome (23 chromosomes: 22 autosomes + X or Y). During spermiogenesis, somatic histones are largely (~85–90%) replaced by arginine- and cysteine-rich protamines (P1 and P2).',
    function: 'Transports paternal genetic information in a safe, inert, hypercondensed paracrystalline state protected against physical damage, shearing forces, and reactive oxygen species during transit through the male and female reproductive tracts.',
    clinicalNotes: 'Sperm DNA Fragmentation (SDF): oxidative stress or deficient protamination causes double-strand DNA breaks, correlated with recurrent pregnancy loss, failed IVF/ICSI cycles, and male infertility.',
    meshName: 'nucleus',
    color: '#818cf8', // indigo/purple
    explodedOffset: [0.0, 0.45, 0.35],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'plasma-membrane',
    name: 'Plasma Membrane',
    scientificName: 'Plasmalemma spermatozoi',
    category: 'Cell Membrane',
    description: 'The continuous lipid bilayer enclosing the entire spermatozoon, exhibiting distinct biochemical subdomains over the acrosomal cap, equatorial segment, post-acrosomal region, midpiece, and flagellum.',
    function: 'Maintains selective permeability, undergoes cholesterol efflux during capacitation in the female reproductive tract, and presents the fusogenic protein Izumo1 at the equatorial segment to fuse with oocyte Juno/CD9.',
    clinicalNotes: 'Anti-sperm antibodies (ASA): disruption of the blood-testis barrier causes autoimmune antibody binding to sperm surface antigens, resulting in sperm agglutination, impaired cervical mucus penetration, and immunogenic infertility.',
    meshName: 'plasma-membrane',
    color: '#67e8f9', // translucent cyan
    explodedOffset: [0.0, -0.45, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'neck',
    name: 'Neck & Proximal Centriole',
    scientificName: 'Collum et centriolum proximale',
    category: 'Centrosomal Complex',
    description: 'The narrow 0.5 μm junction between the sperm head and flagellum. Houses the proximal centriole oriented perpendicular to the flagellar long axis and the basal plate (capitulum).',
    function: 'Donates the functional paternal centriole to the oocyte upon fertilization, which forms the centrosome and nucleates the first mitotic spindle (sperm aster) for embryonic cleavage divisions.',
    clinicalNotes: 'Atypical or absent proximal centriole produces fertilization failure or early embryonic cleavage arrest due to the inability to assemble a functional bipolar mitotic spindle in the zygote.',
    meshName: 'neck',
    color: '#fbbf24', // golden amber
    explodedOffset: [0.0, 0.35, -0.15],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'connecting-piece',
    name: 'Connecting Piece & Striated Columns',
    scientificName: 'Pars connectens',
    category: 'Cytoskeletal Complex',
    description: 'A robust cytoskeletal articulation composed of the capitulum and 9 longitudinally oriented, segmented striated columns that merge distally with the outer dense fibers (ODFs) of the flagellum.',
    function: 'Provides mechanical anchorage transmitting flagellar bending forces to the sperm head while absorbing torque and shear stresses generated during forward motility.',
    clinicalNotes: 'Decapitated sperm syndrome ("easily decapitated sperm"): genetic defect in connecting piece assembly causes fragile head-tail junctions that snap during ejaculation, leaving only motile headless tails in the semen.',
    meshName: 'connecting-piece',
    color: '#f59e0b', // amber
    explodedOffset: [0.0, -0.25, -0.2],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'midpiece',
    name: 'Midpiece Cylinder',
    scientificName: 'Pars intermedia',
    category: 'Flagellar Segment',
    description: 'The 5–7 μm long flagellar segment situated immediately distal to the neck, terminating at the ring-like annulus (Jensen’s ring). Encloses the central axoneme and 9 outer dense fibers.',
    function: 'Serves as the high-output metabolic powerhouse of the sperm cell, housing the mitochondrial spiral and glycolytic enzymes that generate ATP required for flagellar beating.',
    clinicalNotes: 'Midpiece structural deformities (e.g. thickened, angulated, or bent midpiece) are prominent components of teratozoospermia, frequently associated with asthenozoospermia due to impaired energy transport.',
    meshName: 'midpiece',
    color: '#f97316', // bright orange
    explodedOffset: [0.0, 0.45, -0.65],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'mitochondrial-sheath',
    name: 'Mitochondrial Spiral Sheath',
    scientificName: 'Vagina mitochondrialis',
    category: 'Organelle Complex',
    description: 'A tightly wrapped helical array of 50–75 elongated, modified mitochondria arranged end-to-end in 11–15 gyres around the outer dense fibers of the midpiece.',
    function: 'Executes oxidative phosphorylation to generate high concentrations of ATP, which diffuses along the flagellum to fuel dynein ATPase arms during flagellar propulsive beating.',
    clinicalNotes: 'Mitochondrial DNA (mtDNA) deletions or elevated mitochondrial reactive oxygen species (ROS) damage flagellar dynein motors, producing severe asthenozoospermia (reduced or absent sperm motility).',
    meshName: 'mitochondrial-sheath',
    color: '#ea580c', // deep orange/red
    explodedOffset: [0.45, 0.15, -0.65],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'principal-piece',
    name: 'Principal Piece & Fibrous Sheath',
    scientificName: 'Pars principalis',
    category: 'Flagellar Segment',
    description: 'The longest portion of the flagellum (~40–45 μm length), extending from the annulus to the end piece. Characterized by the fibrous sheath (two longitudinal columns connected by circumferential ribs) surrounding the axoneme.',
    function: 'Generates the planar, high-frequency sinusoidal bending wave that propels the sperm forward through fluid media. The fibrous sheath acts as a mechanical stabilizer and scaffold for glycolytic enzymes (GAPDHS).',
    clinicalNotes: 'Multiple Morphological Abnormalities of the Flagella (MMAF): genetic mutations in fibrous sheath or axonemal genes (e.g. DNAH1, AKAP4) produce short, absent, bent, or coiled flagella, resulting in absolute asthenozoospermia.',
    meshName: 'principal-piece',
    color: '#10b981', // emerald green
    explodedOffset: [0.0, -0.35, -1.3],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'end-piece',
    name: 'End Piece of Flagellum',
    scientificName: 'Pars terminalis',
    category: 'Flagellar Segment',
    description: 'The terminal 5 μm segment of the flagellum where the outer dense fibers and fibrous sheath terminate, leaving only the disorganized 9+2 axonemal microtubules covered by plasma membrane.',
    function: 'Represents the distal-most tapering tip of the flagellum, contributing to hydrodynamic wave dissipation at the end of each flagellar beat cycle.',
    clinicalNotes: 'Susceptible to terminal swelling and end-piece coiling in hypo-osmotic environments; utilized in the clinical Hypo-Osmotic Swelling (HOS) test to evaluate sperm plasma membrane functional integrity.',
    meshName: 'end-piece',
    color: '#14b8a6', // teal
    explodedOffset: [0.0, -0.45, -2.1],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'axoneme',
    name: '9+2 Microtubule Axoneme',
    scientificName: 'Axonema microtubulare (9+2)',
    category: 'Cytoskeletal Motor',
    description: 'The core motor apparatus of the flagellum, consisting of a central pair of single microtubules surrounded by 9 outer doublet microtubules (A and B tubules) with inner and outer dynein arms and radial spokes.',
    function: 'ATP-dependent dynein motor protein walking along adjacent B-tubules produces sliding forces between doublets; radial spokes and nexin links convert this sliding into coordinated flagellar bending.',
    clinicalNotes: 'Primary Ciliary Dyskinesia / Kartagener Syndrome (DNAH5/DNAI1 mutations): congenital absence of dynein arms causes complete sperm immotility (male infertility), situs inversus, chronic sinusitis, and bronchiectasis.',
    meshName: 'axoneme',
    color: '#a855f7', // purple
    explodedOffset: [-0.45, -0.15, -1.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  }
];

export const BIO_006_SPERM_MODEL: BiologicalModelEntry = {
  id: 'BIO-006',
  name: 'Human Sperm Cell',
  scientificName: 'Spermatozoon',
  category: 'Cell',
  status: 'integrated',
  description: 'The specialized haploid male gamete designed for directed motility and fertilization. Measures ~55–60 μm in total length, featuring an anterior enzyme-packed acrosome, condensed haploid nucleus, energy-generating mitochondrial midpiece, and a 9+2 microtubule flagellum.',
  keyStructures: [
    'Acrosomal Cap',
    'Haploid Nucleus',
    'Neck & Proximal Centriole',
    'Connecting Piece',
    'Midpiece & Mitochondrial Spiral',
    'Principal Piece & Fibrous Sheath',
    'End Piece of Flagellum',
    '9+2 Microtubule Axoneme'
  ],
  thumbnailUrl: '/models/learning-lab/sperm-preview.png',
  assetPath: '/models/learning-lab/sperm-cell.glb',
  fileFormat: 'glb',
  meshCount: 10,
  supportsExplodedView: true,
  supportsSystemOpacity: true,
  supportsHierarchy: true,
  attribution: {
    source: 'NIH 3D Model Catalog & Reproductive Biology Consortium',
    creator: 'NIH 3D / Male Reproductive Biology Reference Project & WHO Laboratory Manual for Human Semen',
    license: 'Public Domain / CC BY 4.0 Compatible',
    licenseUrl: 'https://3d.nih.gov/',
    originalUrl: 'https://3d.nih.gov/',
    downloadUrl: '/models/learning-lab/sperm-cell.glb',
    notes: 'Anatomically accurate gamete morphology detailing head proportions (4.5 x 2.5 um), acrosomal cap, neck centriole, mitochondrial helical sheath, and 9+2 axonemal flagellum.'
  },
  hierarchy: {
    organ: {
      level: 'organ',
      name: 'Human Sperm Cell (Male Gamete)',
      scientificName: 'Spermatozoon',
      category: 'Cell',
      summary: 'Complete human spermatozoon (~60 μm length). Differentiated into head (genetic/acrosomal package), neck (centriolar anchor), midpiece (metabolic engine), and flagellar tail (motility apparatus).',
      keyFeatures: [
        'Head: Spatulate oval (~4.5 μm length, ~2.5 μm width) carrying 23 chromosomes packaged by protamines',
        'Acrosome: Anterior lysosomal cap covering 60% of nucleus containing acrosin and hyaluronidase',
        'Midpiece & Tail: Helical mitochondrial sheath generating ATP for 9+2 axonemal sinusoidal beating at 30–50 Hz'
      ],
      physiologicalRole: 'Migrates through the female reproductive tract (cervix, uterus, fallopian tube ampulla), undergoes capacitation, penetrates the cumulus/zona pellucida, and fertilizes the secondary oocyte.',
      highYieldExamNote: 'NEET/Medical Focus: Capacitation takes place in the female genital tract (cholesterol efflux, hyperactivation). The acrosome is derived from the Golgi apparatus during spermiogenesis.'
    },
    tissue: {
      level: 'tissue',
      name: 'Seminiferous Epithelium & Semen',
      scientificName: 'Epithelium seminiferum et plasma seminis',
      category: 'Tissue',
      summary: 'Produced within the testicular seminiferous tubules under FSH/testosterone control via spermatogenesis (spermatogonia → spermatocytes → spermatids → spermatozoa over ~64 days).',
      keyFeatures: [
        'Sertoli Cells: Form the blood-testis barrier (tight junctions) providing nutritive and immunological isolation',
        'Epididymal Maturation: Sperm gain forward motility and surface glycoproteins during 12-day transit through epididymis',
        'Seminal Plasma: Produced by seminal vesicles (60%, fructose/prostaglandins), prostate (30%, zinc/PSA), and bulbourethral glands'
      ],
      physiologicalRole: 'Supports continuous gamete production (~100–200 million sperm/day) and provides buffered, nutritive seminal fluid for ejaculation and vaginal transit.',
      highYieldExamNote: 'NEET/Medical Focus: Sertoli cells secrete androgen-binding protein (ABP) and inhibin B (negative feedback on FSH). Leydig cells in the interstitium secrete testosterone under LH control.'
    },
    cell: {
      level: 'cell',
      name: 'Spermatid & Spermiogenesis',
      scientificName: 'Spermatidium et spermiogenesis',
      category: 'Cell',
      summary: 'The metamorphic transformation of round, haploid spermatids into streamlined spermatozoa without further cell division, involving Golgi vesicle fusion, nuclear condensation, and cytoplasmic shedding.',
      keyFeatures: [
        'Acrosome Formation: Proacrosomal Golgi granules coalesce into the acrosomal vesicle over the nucleus',
        'Nuclear Protamination: Histone-to-protamine transition with disulfide cross-linking packages DNA into crystalline chromatin',
        'Cytoplasmic Droplet: Excess cytoplasm is engulfed and phagocytosed by Sertoli cells as the residual body'
      ],
      physiologicalRole: 'Discards unneeded organelles and cytoplasm, creating an ultracompact, hydrodynamically streamlined hydrodynamic projectile designed exclusively for fertilisation.',
      highYieldExamNote: 'NEET/Medical Focus: Spermiogenesis is the differentiation of round spermatids into spermatozoa; spermiation is the detachment of mature spermatozoa from Sertoli cells into the seminiferous tubule lumen.'
    }
  },
  structures: SPERM_STRUCTURES
};

