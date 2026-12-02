import type { LibraryTopic } from '../types/library';

export const BIOLOGY_TOPICS: LibraryTopic[] = [
  {
    id: 'cell-biology',
    title: 'Cell Biology & Organelles',
    category: 'Cellular Foundation',
    iconName: 'Box',
    shortDescription: 'Structure and function of prokaryotic and eukaryotic cells, organelle physiology, membrane transport, and cell division.',
    overview: 'Cell biology is the fundamental study of the cell as the basic unit of life. All living organisms are composed of cells, ranging from unicellular bacteria to complex multicellular humans containing over 37 trillion cells.',
    difficulty: 'Intermediate',
    readTimeMinutes: 15,
    neetImportance: 'Critical',
    related3DSystems: ['integumentary', 'connective'],
    relatedTopicIds: ['biomolecules', 'genetics'],
    keyConcepts: [
      {
        title: 'Cell Theory',
        summary: 'Formulated by Schleiden, Schwann, and Rudolf Virchow (Omnis cellula-e-cellula).',
        content: 'All living organisms are composed of one or more cells. The cell is the basic structural and functional unit of life. All cells arise only from pre-existing cells through division.',
        bullets: [
          'Matthias Schleiden (1838): German botanist observed all plants consist of cells.',
          'Theodor Schwann (1839): German zoologist reported animals have thin outer membrane (plasma membrane).',
          'Rudolf Virchow (1855): Added "Omnis cellula-e-cellula" (cells originate from pre-existing cells).'
        ]
      },
      {
        title: 'Eukaryotic Organelles & Membrane Systems',
        summary: 'Compartmentalized cellular structures carrying out specialized metabolic processes.',
        content: 'The endomembrane system includes Endoplasmic Reticulum (ER), Golgi apparatus, Lysosomes, and Vacuoles. Mitochondria and Chloroplasts are semi-autonomous organelles containing 70S ribosomes and circular dsDNA.',
        bullets: [
          'Mitochondria: Powerhouse of the cell; site of aerobic respiration & ATP synthesis via oxidative phosphorylation.',
          'Golgi Apparatus: Discovered by Camillo Golgi; packaging and modification of proteins/lipids.',
          'Ribosomes: Non-membrane bound organelles (80S in eukaryotes, 70S in prokaryotes & mitochondria).'
        ]
      }
    ],
    terminology: [
      { term: 'Fluid Mosaic Model', definition: 'Proposed by Singer and Nicolson (1972); lipid bilayer with quasi-fluid protein lateral movement.', etymology: 'Latin: fluidus (flowing)' },
      { term: 'Endosymbiotic Theory', definition: 'Evolutionary origin of mitochondria and chloroplasts from swallowed aerobic bacteria.' },
      { term: 'Autophagy', definition: 'Self-digestion of damaged organelles by lysosomal hydrolytic enzymes.' }
    ],
    diagrams: [
      { id: 'cell-diagram', title: 'Eukaryotic Cell Organelle Structure', caption: 'Interactive schematic displaying nucleus, rough ER, Golgi, and mitochondria.', svgType: 'cell' }
    ]
  },
  {
    id: 'biomolecules',
    title: 'Biomolecules & Enzymes',
    category: 'Biochemistry',
    iconName: 'Atom',
    shortDescription: 'Chemical architecture of carbohydrates, lipids, proteins, nucleic acids, and enzyme catalytic kinetics.',
    overview: 'Biomolecules are organic molecules produced by living organisms. They serve as structural components, energy reserves, catalytic enzymes, and hereditary code carriers.',
    difficulty: 'Intermediate',
    readTimeMinutes: 18,
    neetImportance: 'Critical',
    related3DSystems: ['digestive', 'endocrine'],
    relatedTopicIds: ['cell-biology', 'human-physiology'],
    keyConcepts: [
      {
        title: 'Proteins & Amino Acid Architecture',
        summary: 'Polypeptide chains built from 20 standard L-alpha amino acids held by peptide bonds.',
        content: 'Proteins display Primary (amino acid sequence), Secondary (alpha-helix & beta-pleated sheets held by H-bonds), Tertiary (3D folding held by disulfide bonds & hydrophobic interactions), and Quaternary structures (e.g., adult Hemoglobin with 2 alpha + 2 beta subunits).',
        bullets: [
          'Peptide Bond: Covalent amide bond formed via dehydration synthesis (-COOH + -NH2).',
          'RUBISCO: Most abundant protein in the whole biosphere.',
          'Collagen: Most abundant protein in the animal world.'
        ]
      },
      {
        title: 'Enzyme Kinetics & Inhibitions',
        summary: 'Biological catalysts lowering the activation energy of metabolic reactions.',
        content: 'Enzymes exhibit specificity, substrate-binding active sites, temperature/pH optimums, and Michaelis-Menten kinetics. Competitive inhibition (e.g., Malonate inhibiting Succinate dehydrogenase) increases Km without changing Vmax.',
        bullets: [
          'Lock & Key Theory (Fischer) vs Induced Fit Hypothesis (Koshland).',
          'Prosthetic Groups: Tightly bound non-protein cofactors (e.g., Heme in Peroxidase).',
          'Coenzymes: Loosely bound organic cofactors (e.g., NAD, NADP containing Niacin).'
        ]
      }
    ],
    terminology: [
      { term: 'Zwitterion', definition: 'Dipolar amino acid molecule carrying both positive (-NH3+) and negative (-COO-) charges at isoelectric pH.' },
      { term: 'Competitive Inhibition', definition: 'Inhibitor structurally resembles substrate and competes for the active site.' }
    ],
    diagrams: [
      { id: 'enzyme-diagram', title: 'Enzyme Activation Energy & Catalysis', caption: 'Energy level diagram illustrating enzyme lowering activation energy threshold.', svgType: 'dna' }
    ]
  },
  {
    id: 'genetics',
    title: 'Genetics & Molecular Inheritance',
    category: 'Heredity',
    iconName: 'Dna',
    shortDescription: 'Mendelian principles, DNA double helix structure, transcription, translation, and genetic disorders.',
    overview: 'Genetics investigates heredity and variation in living organisms. Molecular genetics uncovers the biochemical mechanism of DNA replication, gene expression, and protein synthesis.',
    difficulty: 'Advanced',
    readTimeMinutes: 22,
    neetImportance: 'Critical',
    related3DSystems: ['nervous'],
    relatedTopicIds: ['cell-biology', 'biotechnology'],
    keyConcepts: [
      {
        title: 'Mendelian Laws of Inheritance',
        summary: 'Monohybrid (3:1 phenotypic, 1:2:1 genotypic) and Dihybrid (9:3:3:1 ratio) crosses.',
        content: 'Gregor Mendel published experiments on Garden Pea (Pisum sativum) formulating Law of Dominance, Law of Segregation (purity of gametes), and Law of Independent Assortment.',
        bullets: [
          'Incomplete Dominance: Snapdragon (Antirrhinum) pink flower 1:2:1 ratio.',
          'Codominance: ABO Blood Grouping in humans (IA, IB, i alleles).',
          'Polygenic Inheritance: Human skin color controlled by multiple additive genes.'
        ]
      },
      {
        title: 'Central Dogma of Molecular Biology',
        summary: 'Unidirectional flow of genetic information: DNA -> RNA -> Protein.',
        content: 'Watson & Crick proposed the double-helix DNA model (1953). DNA replication is semi-conservative (proven by Meselson & Stahl using 15N isotopes). Transcription converts DNA to mRNA via RNA Polymerase.',
        bullets: [
          'Chargaff Rule: [A] = [T] and [G] = [C] in double-stranded DNA.',
          'Genetic Code: Triplet, degenerate, unambiguous, universal, AUG codes for Methionine & acts as initiation codon.',
          'Lac Operon: Model of gene regulation in E. coli (Francois Jacob & Jacques Monod).'
        ]
      }
    ],
    terminology: [
      { term: 'Aneuploidy', definition: 'Gain or loss of individual chromosomes due to non-disjunction (e.g., Down syndrome trisomy 21).' },
      { term: 'Okazaki Fragments', definition: 'Short discontinuous DNA segments synthesized on the lagging strand during replication.' }
    ],
    diagrams: [
      { id: 'dna-diagram', title: 'DNA Double Helix & Replication Fork', caption: 'Molecular structure showing antiparallel 5 to 3 strands.', svgType: 'dna' }
    ]
  },
  {
    id: 'human-physiology',
    title: 'Human Physiology & Organ Systems',
    category: 'Organ Physiology',
    iconName: 'Activity',
    shortDescription: 'Circulation, digestion, excretion, neural signaling, endocrine regulation, and respiratory dynamics.',
    overview: 'Human Physiology explores the mechanical, physical, and biochemical functions of humans in health. It connects microscopic cellular mechanisms to organ systems maintaining internal homeostasis.',
    difficulty: 'Advanced',
    readTimeMinutes: 25,
    neetImportance: 'Critical',
    related3DSystems: ['cardiac', 'digestive', 'urinary', 'respiratory', 'nervous', 'endocrine'],
    relatedTopicIds: ['human-anatomy', 'cell-biology'],
    keyConcepts: [
      {
        title: 'Human Double Circulation',
        summary: 'Pulmonary circuit (heart -> lungs -> heart) and Systemic circuit (heart -> body -> heart).',
        content: 'The human heart pumps 5 liters of blood per minute (Cardiac Output = Stroke Volume 70mL x Heart Rate 72 bpm). Electrocardiogram (ECG) measures electrical activity: P wave (atrial depolarization), QRS complex (ventricular depolarization), T wave (ventricular repolarization).',
        bullets: [
          'SA Node: Primary pacemaker generating 70-75 action potentials per minute.',
          'Hepatic Portal System: Venous connection carrying nutrient-rich blood from GI tract to liver before systemic return.',
          'Hypertension: Resting blood pressure exceeding 140/90 mmHg.'
        ]
      }
    ],
    terminology: [
      { term: 'Homeostasis', definition: 'Maintenance of constant internal body environment despite external fluctuations (coined by Walter Cannon).' },
      { term: 'Glomerular Filtration Rate (GFR)', definition: 'Volume of filtrate formed by all nephrons of both kidneys per minute (~125 mL/min).' }
    ],
    diagrams: [
      { id: 'heart-diagram', title: 'Cardiac Cycle & ECG Waveform', caption: 'P-QRS-T electrical depolarization and repolarization traces.', svgType: 'heart' }
    ]
  },
  {
    id: 'human-anatomy',
    title: 'Human Anatomy Overview',
    category: 'Anatomy',
    iconName: 'User',
    shortDescription: 'Comprehensive structural organization of bones, muscles, blood vessels, nerves, and visceral organs.',
    overview: 'Human Anatomy studies the structural composition of the body from gross macroscopic organization down to microscopic tissue histology.',
    difficulty: 'Intermediate',
    readTimeMinutes: 20,
    neetImportance: 'Very High',
    related3DSystems: ['skeletal', 'muscular', 'cardiac', 'arterial', 'venous', 'nervous', 'respiratory', 'digestive', 'urinary', 'endocrine', 'lymphatic', 'sensory', 'integumentary'],
    relatedTopicIds: ['human-physiology', 'reproduction'],
    keyConcepts: [
      {
        title: 'Human Skeleton (206 Bones)',
        summary: 'Axial Skeleton (80 bones: Skull, Vertebral Column, Ribs, Sternum) & Appendicular Skeleton (126 bones: Girdles & Limbs).',
        content: 'Bones provide lever systems for skeletal muscles. Synovial joints (Ball & Socket, Hinge, Pivot, Gliding, Saddle) contain synovial fluid for frictionless movement.',
        bullets: [
          'Femur: Longest and strongest bone in the human body.',
          'Stapes: Smallest bone in the middle ear.',
          'True Ribs (1-7), False Ribs (8-10), Floating Ribs (11-12).'
        ]
      }
    ],
    terminology: [
      { term: 'Histology', definition: 'Microscopic study of plant and animal tissues.' },
      { term: 'Haversian System', definition: 'Structural unit of compact bone comprising central canal surrounded by concentric lamellae.' }
    ],
    diagrams: [
      { id: 'skeleton-diagram', title: 'Axial and Appendicular Skeleton', caption: 'Diagram of skeletal framework.', svgType: 'cell' }
    ]
  },
  {
    id: 'reproduction',
    title: 'Human & Plant Reproduction',
    category: 'Reproductive Biology',
    iconName: 'HeartHandshake',
    shortDescription: 'Gametogenesis, menstrual cycle, fertilization, embryonic development, and angiosperm floral reproduction.',
    overview: 'Reproduction ensures the continuity of species. In humans, sexual reproduction involves gametogenesis (spermatogenesis & oogenesis), fertilization, implantation, gestation, and parturition.',
    difficulty: 'Advanced',
    readTimeMinutes: 20,
    neetImportance: 'Critical',
    related3DSystems: ['reproductive_male', 'reproductive_female', 'endocrine'],
    relatedTopicIds: ['genetics', 'human-physiology'],
    keyConcepts: [
      {
        title: 'Human Menstrual Cycle',
        summary: '28-day ovarian and uterine cycle regulated by LH, FSH, Estrogen, and Progesterone.',
        content: 'Divided into Menstrual phase (days 1-5), Follicular/Proliferative phase (days 6-13), Ovulatory phase (day 14 driven by LH Surge), and Luteal/Secretory phase (days 15-28 driven by Corpus Luteum progesterone secretion).',
        bullets: [
          'LH Surge: Rapid surge in Luteinizing Hormone inducing ovulation of secondary oocyte.',
          'Corpus Luteum: Yellow endocrine body secreting high progesterone to maintain endometrium.',
          'Placenta: Endocrine gland secreting hCG, hPL, estrogen, and progesterone during pregnancy.'
        ]
      }
    ],
    terminology: [
      { term: 'Acrosome Reaction', definition: 'Release of hydrolytic enzymes (hyaluronidase, acrosin) from sperm head to penetrate zona pellucida.' },
      { term: 'Double Fertilization', definition: 'Characteristic of angiosperms: Syngamy (zygote) + Triple Fusion (endosperm 3n).' }
    ],
    diagrams: [
      { id: 'repro-diagram', title: 'Hormonal Control of Menstrual Cycle', caption: 'Graph showing FSH, LH, Estrogen, Progesterone levels.', svgType: 'neuron' }
    ]
  },
  {
    id: 'plant-physiology',
    title: 'Plant Physiology',
    category: 'Botany',
    iconName: 'Leaf',
    shortDescription: 'Photosynthesis (C3, C4, CAM pathways), transpiration, mineral nutrition, and plant growth hormones.',
    overview: 'Plant Physiology investigates the internal physiological mechanisms powering plant life, including autotrophic carbon fixation, xylem/phloem transport, and phytohormone signaling.',
    difficulty: 'Intermediate',
    readTimeMinutes: 18,
    neetImportance: 'Very High',
    related3DSystems: [],
    relatedTopicIds: ['cell-biology', 'ecology'],
    keyConcepts: [
      {
        title: 'Photosynthesis & Carbon Fixation',
        summary: 'Light reactions (thylakoids, ATP/NADPH production) and Dark reactions (Calvin C3 & Hatch-Slack C4 cycles).',
        content: 'Light reactions generate oxygen via photolysis of water in Photosystem II (PSII). C4 plants (e.g., Maize, Sugarcane) exhibit Kranz Anatomy with bundle sheath cells, eliminating photorespiration.',
        bullets: [
          'Z-scheme: Non-cyclic photophosphorylation involving PSII (P680) and PSI (P700).',
          'RUBISCO: Carboxylase/Oxygenase enzyme fixing CO2 into 3-PGA in C3 plants.',
          'PEP Carboxylase: Primary CO2 fixing enzyme in mesophyll cells of C4 plants.'
        ]
      }
    ],
    terminology: [
      { term: 'Kranz Anatomy', definition: 'Specialized leaf structure in C4 plants with bundle sheath cells surrounding vascular bundles.' },
      { term: 'Transpiration Pull', definition: 'Cohesion-tension theory proposed by Dixon & Joly for xylem sap ascent.' }
    ],
    diagrams: [
      { id: 'photosynthesis-diagram', title: 'Light Reactions & Calvin Cycle', caption: 'Chloroplast thylakoid membrane Z-scheme diagram.', svgType: 'photosynthesis' }
    ]
  },
  {
    id: 'evolution',
    title: 'Evolution & Origin of Life',
    category: 'Evolutionary Biology',
    iconName: 'TrendingUp',
    shortDescription: 'Darwinian natural selection, Hardy-Weinberg equilibrium, homologous vs analogous structures, and speciation.',
    overview: 'Evolution explains the diversity of life on Earth through gradual modifications across generations driven by natural selection, genetic drift, gene flow, and mutation.',
    difficulty: 'Intermediate',
    readTimeMinutes: 16,
    neetImportance: 'Very High',
    related3DSystems: [],
    relatedTopicIds: ['genetics', 'ecology'],
    keyConcepts: [
      {
        title: 'Evidence of Evolution',
        summary: 'Homologous structures (divergent evolution) vs Analogous structures (convergent evolution).',
        content: 'Homology indicates common ancestry with anatomical similarity despite different functions (e.g., forelimbs of whales, bats, cheetahs, humans). Analogy shows convergent evolution to similar ecological niches (e.g., wings of insects and birds).',
        bullets: [
          'Adaptive Radiation: Rapid diversification from single ancestral stock (e.g., Darwin Finches on Galapagos Islands).',
          'Hardy-Weinberg Principle: Allele frequencies remain constant in large, randomly mating population without mutation/selection (p² + 2pq + q² = 1).'
        ]
      }
    ],
    terminology: [
      { term: 'Adaptive Radiation', definition: 'Evolution of different species starting from a point and radiating to other geographical areas.' },
      { term: 'Industrial Melanism', definition: 'Natural selection of dark-colored Peppered Moths (Biston betularia) in soot-polluted England.' }
    ],
    diagrams: [
      { id: 'evolution-diagram', title: 'Homologous vs Analogous Structures', caption: 'Comparative anatomical limb diagrams.', svgType: 'cell' }
    ]
  },
  {
    id: 'ecology',
    title: 'Ecology & Biodiversity',
    category: 'Environmental Biology',
    iconName: 'Globe',
    shortDescription: 'Ecosystem dynamics, food webs, ecological pyramids, biodiversity conservation, and environmental issues.',
    overview: 'Ecology studies organisms in relation to their biotic and abiotic environment, investigating energy flow, nutrient cycling, population interactions, and conservation strategies.',
    difficulty: 'Beginner',
    readTimeMinutes: 15,
    neetImportance: 'Very High',
    related3DSystems: [],
    relatedTopicIds: ['plant-physiology', 'evolution'],
    keyConcepts: [
      {
        title: 'Ecological Pyramids & Energy Flow',
        summary: 'Pyramids of Number, Biomass, and Energy (Lindeman 10% energy transfer rule).',
        content: 'Energy flows unidirectionally from primary producers to herbivores and carnivores. Only 10% of energy is transferred to the next trophic level; the rest is lost as heat.',
        bullets: [
          'Pyramid of Energy: ALWAYS upright without exception.',
          'Inverted Pyramid of Biomass: Occurs in aquatic ecosystems (small phytoplankton standing crop supporting large zooplankton/fish population).'
        ]
      }
    ],
    terminology: [
      { term: 'Bioaccumulation', definition: 'Progressive increase in toxin concentration at higher trophic levels (e.g., DDT in birds).' },
      { term: 'Ecotone', definition: 'Transition zone between two distinct ecological communities (e.g., mangrove estuaries).' }
    ],
    diagrams: [
      { id: 'ecology-diagram', title: 'Trophic Energy Flow & Pyramids', caption: '10 percent energy loss cascade across trophic levels.', svgType: 'ecosystem' }
    ]
  },
  {
    id: 'biotechnology',
    title: 'Biotechnology & Applications',
    category: 'Applied Genetics',
    iconName: 'Cpu',
    shortDescription: 'Recombinant DNA technology, restriction enzymes, PCR, gene cloning, transgenic crops, and gene therapy.',
    overview: 'Biotechnology utilizes biological systems and living organisms to develop technological products, healthcare diagnostics, agricultural crops (Bt Cotton), and industrial enzymes.',
    difficulty: 'Advanced',
    readTimeMinutes: 18,
    neetImportance: 'Critical',
    related3DSystems: [],
    relatedTopicIds: ['genetics', 'cell-biology'],
    keyConcepts: [
      {
        title: 'Recombinant DNA Technology Tools',
        summary: 'Restriction Endonucleases (molecular scissors), Ligases, Vectors (pBR322, Ti Plasmid), Host cells.',
        content: 'Restriction enzymes cut DNA at specific palindromic recognition sequences producing sticky ends. PCR (Polymerase Chain Reaction) amplifies DNA billions of times using thermostable Taq Polymerase from Thermus aquaticus.',
        bullets: [
          'EcoRI Recognition Site: 5-GAATTC-3 / 3-CTTAAG-5.',
          'Steps of PCR: Denaturation (94°C), Annealing (54°C), Extension (72°C using Taq polymerase).',
          'Bt Cotton: Contains Cry proteins from Bacillus thuringiensis toxic to lepidopteran pests.'
        ]
      }
    ],
    terminology: [
      { term: 'Palindromic Sequence', definition: 'DNA sequence reading identical on both strands in 5 to 3 orientation.' },
      { term: 'Bioreactor', definition: 'Large vessel (100-1000 Liters) providing optimal growth conditions for commercial microbial synthesis.' }
    ],
    diagrams: [
      { id: 'biotech-diagram', title: 'Gene Cloning & PCR Amplification', caption: 'Thermal cycle steps of PCR amplification.', svgType: 'dna' }
    ]
  },
  {
    id: 'health-and-disease',
    title: 'Human Health & Immunology',
    category: 'Pathology & Immunology',
    iconName: 'Shield',
    shortDescription: 'Infectious pathogens, innate vs acquired immunity, antibodies, vaccination, cancer, and AIDS.',
    overview: 'Human Health is a state of complete physical, mental, and social well-being. This topic examines infectious diseases, immune response defense mechanisms, and clinical pathology.',
    difficulty: 'Intermediate',
    readTimeMinutes: 18,
    neetImportance: 'Very High',
    related3DSystems: ['lymphatic', 'cardiac'],
    relatedTopicIds: ['human-physiology', 'cell-biology'],
    keyConcepts: [
      {
        title: 'Innate vs Acquired Immunity',
        summary: 'Innate (non-specific physical/chemical barriers) vs Acquired (specific memory, B cells & T cells).',
        content: 'Humoral Immunity is mediated by B-lymphocytes producing Y-shaped antibodies (IgG, IgA, IgM, IgE, IgD). Cell-mediated immunity (CMI) is driven by T-lymphocytes and is responsible for graft rejection during organ transplants.',
        bullets: [
          'IgA: Present in colostrum (first milk) providing passive immunity to newborns.',
          'IgE: Mediates allergic reactions & histamine release from mast cells.',
          'Graft Rejection: Mediated by Cell-Mediated Immunity (T-cells); prevented by immunosuppressants (Cyclosporin A).'
        ]
      }
    ],
    terminology: [
      { term: 'Antigenic Determinant (Epitope)', definition: 'Specific chemical site on antigen recognized by antibody binding site (paratope).' },
      { term: 'Oncogenes', definition: 'Mutated proto-oncogenes causing uncontrolled cell proliferation in cancerous tumors.' }
    ],
    diagrams: [
      { id: 'health-diagram', title: 'Antibody Structure (IgG Heavy & Light Chains)', caption: 'Y-shaped monomer displaying antigen binding sites.', svgType: 'cell' }
    ]
  },
  {
    id: 'diversity-of-life',
    title: 'Biological Classification & Kingdoms',
    category: 'Taxonomy',
    iconName: 'Grid',
    shortDescription: 'Five kingdom classification (Whittaker), binomial nomenclature, viral architecture, and animal phyla.',
    overview: 'Biological Classification categorizes millions of living species into hierarchical taxonomic ranks based on cellular structure, body organization, nutrition mode, and phylogenetic relationships.',
    difficulty: 'Intermediate',
    readTimeMinutes: 20,
    neetImportance: 'Very High',
    related3DSystems: [],
    relatedTopicIds: ['cell-biology', 'evolution'],
    keyConcepts: [
      {
        title: 'R.H. Whittaker 5 Kingdom System (1969)',
        summary: 'Monera, Protista, Fungi, Plantae, Animalia based on cell structure, thallus, & nutrition.',
        content: 'Kingdom Monera comprises prokaryotic unicellular bacteria (Archaebacteria & Eubacteria). Kingdom Protista contains single-celled eukaryotic organisms (Chrysophytes, Dinoflagellates, Euglenoids, Protozoans).',
        bullets: [
          'Binomial Nomenclature: Developed by Carolus Linnaeus (Father of Taxonomy). Genus + species.',
          'Lichens: Symbiotic association between Alga (phycobiont - autotrophic) and Fungus (mycobiont - protective).'
        ]
      }
    ],
    terminology: [
      { term: 'Taxon', definition: 'Unit of classification at any rank of biological hierarchy (e.g., Species, Genus, Order).' },
      { term: 'Prions', definition: 'Abnormally folded infectious proteinaceous particles causing BSE (Mad Cow Disease).' }
    ],
    diagrams: [
      { id: 'diversity-diagram', title: 'Five Kingdom Hierarchy & Phyla', caption: 'Tree of life kingdom relationships.', svgType: 'cell' }
    ]
  }
];
