import type { BiologicalModelEntry, BiologicalStructure } from '../biologicalModelTypes';

export const OVUM_STRUCTURES: BiologicalStructure[] = [
  {
    id: 'corona-radiata',
    name: 'Corona Radiata (Cumulus Cells)',
    scientificName: 'Corona radiata',
    category: 'Follicular Cell Layer',
    description: 'An outer protective mantle of 2–3 layers of follicular granulosa cells (cumulus oophorus) radiating outward from the zona pellucida, embedded in an intercellular matrix rich in hyaluronic acid.',
    function: 'Supplies metabolic nutrients and regulatory cyclic nucleotides (cAMP/cGMP) to the developing oocyte via transzonal cytoplasmic projections and gap junctions; acts as the primary physical barrier sperm must penetrate via hyaluronidase.',
    clinicalNotes: 'Cumulus-Oocyte Complexes (COCs) are evaluated during IVF oocyte retrieval. Hyaluronidase denudation of the corona radiata is mandatory prior to Intracytoplasmic Sperm Injection (ICSI).',
    meshName: 'corona-radiata',
    color: '#fbbf24', // golden yellow
    explodedOffset: [0.0, 1.25, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'zona-pellucida',
    name: 'Zona Pellucida (ZP Glycoprotein Matrix)',
    scientificName: 'Zona pellucida',
    category: 'Extracellular Matrix',
    description: 'A 15–20 μm thick, translucent, non-cellular glycoprotein shell surrounding the oolemma, composed of cross-linked filaments of four sulfated glycoproteins: ZP1, ZP2, ZP3, and ZP4.',
    function: 'Mediates species-specific sperm recognition and binding (primarily via ZP3 and ZP2), induces the acrosome reaction, and undergoes the "zona reaction" (hardening) upon fertilization to establish the permanent slow block to polyspermy.',
    clinicalNotes: 'Zona hardening (premature cross-linking) occurs in vitro due to ambient culture stress or maternal aging, impeding natural sperm penetration and necessitating assisted hatching before embryo transfer.',
    meshName: 'zona-pellucida',
    color: '#38bdf8', // luminous translucent sky blue
    explodedOffset: [0.0, 0.85, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'perivitelline-space',
    name: 'Perivitelline Space',
    scientificName: 'Spatium perivitellinum',
    category: 'Extracellular Space',
    description: 'The narrow (5–10 μm), fluid-filled space situated between the inner surface of the zona pellucida and the outer plasma membrane (oolemma) of the oocyte.',
    function: 'Accommodates the extrusion of polar bodies during meiosis; accumulates cortical granule exudate (ovoperoxidase, proteases) during the cortical reaction to cross-link the zona pellucida and separate it from the oolemma.',
    clinicalNotes: 'Enlarged or irregular perivitelline space containing debris is an oocyte dysmorphism linked to decreased fertilization rates and lower blastocyst quality in assisted reproduction.',
    meshName: 'perivitelline-space',
    color: '#06b6d4', // cyan fluid space
    explodedOffset: [0.55, 0.35, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'first-polar-body',
    name: 'First Polar Body (Meiosis I Byproduct)',
    scientificName: 'Corpusculum polare primum',
    category: 'Cellular Extrusion',
    description: 'A tiny (10–15 μm diameter), non-functional haploid cell situated inside the perivitelline space beneath the zona pellucida, containing 23 duplicated chromosomes extruded during unequal cytokinesis of Meiosis I.',
    function: 'Discards one set of maternal homologous chromosomes to achieve maternal haploidy while retaining virtually 100% of maternal cytoplasm, organelles, and nutrient reserves in the secondary oocyte.',
    clinicalNotes: 'Confirmation of first polar body extrusion verifies successful completion of Meiosis I and confirms nuclear maturation to the fertilizable Metaphase II (MII) stage during IVF.',
    meshName: 'first-polar-body',
    color: '#ec4899', // pink
    explodedOffset: [0.75, 0.65, 0.3],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'oolemma',
    name: 'Oolemma (Plasma Membrane & Microvilli)',
    scientificName: 'Oolemma',
    category: 'Cell Membrane',
    description: 'The spherical lipid bilayer membrane (~110–120 μm diameter) densely studded with microvilli, expressing the essential sperm-binding receptor Juno (folate receptor 4) and tetraspanin CD9.',
    function: 'Undergoes membrane fusion with the sperm equatorial segment (Izumo1-Juno binding); initiates rapid membrane depolarization (transient electrical fast block to polyspermy) and releases intracellular Ca²⁺ waves.',
    clinicalNotes: 'Juno shedding: within 30–45 minutes of sperm fusion, the oolemma sheds Juno via extracellular vesicles, permanently disabling further sperm adhesion to the plasma membrane.',
    meshName: 'oolemma',
    color: '#f43f5e', // rose red
    explodedOffset: [0.0, -0.45, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'ooplasm',
    name: 'Ooplasm (Cytoplasm & Yolk Reserves)',
    scientificName: 'Ooplasma',
    category: 'Cytoplasm',
    description: 'The massive, nutrient-rich maternal cytoplasm packed with ~100,000–500,000 mitochondria, abundant maternal ribosomes, stored mRNAs, glycogen granules, and lipid droplets (deutoplasm).',
    function: 'Sustains maternal translation and metabolic homeostasis throughout fertilization and supports the initial 5–6 cell cleavage divisions until embryonic genome activation (EGA) occurs at the 4–8 cell stage.',
    clinicalNotes: 'Mitochondrial heteroplasmy: all embryonic mitochondria are maternally inherited via the ooplasm. Pathogenic mtDNA mutations cause maternal-inheritance mitochondrial encephalomyopathies (e.g. MELAS, MERRF).',
    meshName: 'ooplasm',
    color: '#fda4af', // soft rose / peach
    explodedOffset: [-0.35, -0.45, -0.2],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'cortical-granules',
    name: 'Subcortical Granules Layer',
    scientificName: 'Granula corticalia',
    category: 'Secretory Organelle',
    description: 'A dense monolayer of 4,000–15,000 specialized membrane-bound secretory vesicles (0.5–1.0 μm diameter) anchored immediately beneath the oolemma in the cortical actin cytoskeleton.',
    function: 'Exocytose their enzymatic payload (ovoperoxidase, zinc, and the metalloprotease ovastacin) into the perivitelline space upon sperm entry; ovastacin cleaves ZP2 to abolish sperm binding (permanent slow block to polyspermy).',
    clinicalNotes: 'Polyspermy (fertilization by >1 sperm): lethal condition resulting in triploid or polyploid embryos that fail to implant or trigger early hydatidiform mole formation.',
    meshName: 'cortical-granules',
    color: '#a855f7', // vivid purple granules
    explodedOffset: [-0.65, 0.35, 0.35],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'metaphase-ii-spindle',
    name: 'Metaphase II Meiotic Spindle',
    scientificName: 'Fusus meioticus metaphase II',
    category: 'Meiotic Apparatus',
    description: 'An eccentric, anastral (barrel-shaped, centriole-deficient) microtubule spindle located immediately beneath the oolemma near the first polar body, holding 23 duplicated maternal chromosomes aligned on the metaphase plate.',
    function: 'Arrested at Metaphase II by Cytostatic Factor (CSF / Mos-MAPK pathway / Emi2) until sperm phospholipase C zeta (PLCζ) triggers intracellular Ca²⁺ oscillations that activate the Anaphase-Promoting Complex (APC/C).',
    clinicalNotes: 'Aneuploidy & Maternal Ageing: spindle checkpoint degradation in advancing maternal age causes nondisjunction of sister chromatids at Meiosis II, the primary etiology of Trisomy 21 (Down syndrome).',
    meshName: 'metaphase-ii-spindle',
    color: '#10b981', // emerald green
    explodedOffset: [0.45, -0.25, 0.45],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  }
];

export const BIO_007_OVUM_MODEL: BiologicalModelEntry = {
  id: 'BIO-007',
  name: 'Human Ovum (Secondary Oocyte)',
  scientificName: 'Oocytus secundarius (Metaphase II arrest)',
  category: 'Cell',
  status: 'integrated',
  description: 'The mature female gamete (secondary oocyte) arrested at Metaphase II of Meiosis II, ovulated into the fallopian tube ampulla. One of the largest single cells in the human body (~120 μm diameter), enclosed by the glycoprotein zona pellucida and follicular corona radiata.',
  keyStructures: [
    'Corona Radiata (Cumulus Cells)',
    'Zona Pellucida (ZP1–4 Glycoproteins)',
    'Perivitelline Space',
    'First Polar Body',
    'Oolemma & Microvilli',
    'Ooplasm (Maternal Reserves)',
    'Subcortical Granules Layer',
    'Metaphase II Meiotic Spindle'
  ],
  thumbnailUrl: '/models/learning-lab/ovum-preview.png',
  assetPath: '/models/learning-lab/ovum-cell.glb',
  fileFormat: 'glb',
  meshCount: 8,
  supportsExplodedView: true,
  supportsSystemOpacity: true,
  supportsHierarchy: true,
  attribution: {
    source: 'NIH 3D Model Catalog / Human Reproductive Biology Consortium',
    creator: 'National Institutes of Health (NIH) & Human Fertilisation and Embryology Reference Group',
    license: 'Public Domain / CC BY Compatible',
    licenseUrl: 'https://3d.nih.gov/',
    originalUrl: 'https://3d.nih.gov/',
    downloadUrl: '/models/learning-lab/ovum-cell.glb',
    notes: 'Anatomically authentic secondary oocyte model arrested at Metaphase II, detailing corona radiata, zona pellucida glycoproteins, perivitelline space, first polar body, cortical granules, and meiotic spindle.'
  },
  hierarchy: {
    organ: {
      level: 'organ',
      name: 'Human Secondary Oocyte (Female Gamete)',
      scientificName: 'Oocytus secundarius',
      category: 'Cell',
      summary: 'Mature human egg cell arrested at Metaphase II of Meiosis II (~120 μm diameter). Surrounded by the protective zona pellucida and corona radiata, awaiting fertilization in the fallopian ampulla.',
      keyFeatures: [
        'Cell Stage: Arrested at Metaphase II of Meiosis II with 23 duplicated sister chromatid pairs on an anastral spindle',
        'Protective Envelopes: Outer cumulus corona radiata and 15–20 μm thick glycoprotein zona pellucida (ZP1–4)',
        'Polar Body & Perivitelline Space: First polar body resides within the perivitelline space from Meiosis I division'
      ],
      physiologicalRole: 'Provides the maternal haploid genome (23 chromosomes), virtually 100% of embryonic mitochondria and maternal cytoplasm, and directs early post-fertilization cleavage divisions.',
      highYieldExamNote: 'NEET/Medical Focus: Ovulation releases a secondary oocyte arrested in Metaphase II. Meiosis II is completed only upon sperm fertilization, extruding the second polar body.'
    },
    tissue: {
      level: 'tissue',
      name: 'Graafian Follicle & Ovarian Stroma',
      scientificName: 'Folliculus ovaricus vesiculosus (Graaf)',
      category: 'Tissue',
      summary: 'Developed inside the ovarian cortex through folliculogenesis (primordial → primary → secondary → tertiary Graafian follicle) over ~375 days, culminating in LH-surge-triggered ovulation.',
      keyFeatures: [
        'Theca Interna & Externa: Theca interna synthesizes androstenedione under LH stimulation',
        'Granulosa Cells: Convert thecal androgens to 17β-estradiol via aromatase under FSH stimulation (Two-Cell, Two-Gonadotropin Theory)',
        'Follicular Antrum: Fluid-filled cavity filled with liquor folliculi containing estrogen, inhibin, and proteoglycans'
      ],
      physiologicalRole: 'Produces ovarian steroid hormones (estrogen, progesterone) that regulate the menstrual cycle, prepare the endometrium, and release the mature secondary oocyte.',
      highYieldExamNote: 'NEET/Medical Focus: The LH surge (triggered by high sustained estrogen positive feedback) stimulates resumption of Meiosis I, first polar body extrusion, and ovulation within 36 hours.'
    },
    cell: {
      level: 'cell',
      name: 'Primary Oocyte & Meiotic Arrest',
      scientificName: 'Oocytus primarius',
      category: 'Cell',
      summary: 'Formed in the female fetus before birth (~7 million oogonia peak at 20 weeks gestation, declining to ~1–2 million at birth and ~300,000 at puberty).',
      keyFeatures: [
        'Prolonged Dictyate Arrest: Primary oocytes enter Meiosis I in utero and arrest in the diplotene stage (dictyate) for 12–50 years',
        'cAMP Inhibition: High intra-oocyte cAMP maintained by granulosa cGMP inhibits phosphodiesterase PDE3A, preventing MPF activation',
        'Unequal Cytokinesis: Extremely asymmetric cell division preserves maternal reserves for embryo survival'
      ],
      physiologicalRole: 'Preserves the maternal germline throughout reproductive lifespan and undergoes meiotic maturation to yield fertilizable gametes.',
      highYieldExamNote: 'NEET/Medical Focus: Primary oocytes are diploid (46, 4C) arrested in diplotene stage of prophase I. Secondary oocytes are haploid (23, 2C) arrested in metaphase II.'
    }
  },
  structures: OVUM_STRUCTURES
};

