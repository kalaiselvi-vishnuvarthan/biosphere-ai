import type { Discipline, ComprehensiveLesson } from '../types/curriculum';

export const HUMAN_BIOLOGY_DISCIPLINES: Discipline[] = [
  {
    id: 'structural',
    code: 'A',
    name: 'Structural Human Biology',
    shortName: 'Anatomy & Histology',
    category: 'structural',
    iconName: 'Layers',
    color: '#06b6d4',
    description: 'Macro- to micro-architectural organization of the human body, from gross regional anatomy and organology to histology and human embryology.',
    subdisciplines: [
      { id: 'gross-anatomy', name: 'Gross & Regional Anatomy', description: 'Systemic and regional organization of human body cavities, fascial planes, and surface landmarks.', topicsCount: 18 },
      { id: 'microscopic-histology', name: 'Microscopic Anatomy & Histology', description: 'Epithelial, connective, muscular, and nervous tissue histology with cellular micro-architecture.', topicsCount: 16 },
      { id: 'embryology', name: 'Human Embryology & Developmental Anatomy', description: 'Gastrulation, neurulation, germ-layer derivation, and organogenesis.', topicsCount: 14 },
      { id: 'functional-anatomy', name: 'Functional & Comparative Anatomy', description: 'Biomechanics of musculoskeletal levers and comparative primate adaptations.', topicsCount: 12 }
    ],
    tutorPersona: {
      title: 'Structural Biology & Histology Specialist',
      description: 'Expert in gross anatomy, spatial relations, tissue histology, and developmental morphology.',
      systemPrompt: 'You are the Structural Human Biology Specialist AI. Provide detailed architectural breakdowns, tissue staining characteristics, embryological origins, and structural-functional relationships.',
      sampleQueries: [
        'How does the histological architecture of the proximal convoluted tubule facilitate massive fluid reabsorption?',
        'Describe the embryonic folding that transforms the trilaminar germ disc into a 3D cylindrical body.',
        'Compare the micro-architecture of elastic, muscular, and arteriole blood vessel walls.'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Trilaminar Germ Disc Formation', 'Histology of Human Epithelia', 'Retroperitoneal Fascial Compartments', 'Myofibrillar Architecture']
  },
  {
    id: 'physiology',
    code: 'B',
    name: 'Human Physiology',
    shortName: 'Physiology',
    category: 'physiological',
    iconName: 'Activity',
    color: '#10b981',
    description: 'Mechanisms of life: physical and chemical factors responsible for the origin, development, and maintenance of homeostasis across all human systems.',
    subdisciplines: [
      { id: 'cell-physiology', name: 'Cellular Physiology & Membrane Transport', description: 'Electrochemical gradients, active/passive transport, and secondary messenger signaling.', topicsCount: 14 },
      { id: 'organ-physiology', name: 'Organ-System Dynamics', description: 'Cardiovascular hemodynamics, respiratory ventilation-perfusion, and renal clearance.', topicsCount: 22 },
      { id: 'homeostasis', name: 'Integrated Homeostatic Regulation', description: 'Negative/positive feedback, thermoregulation, and fluid-electrolyte equilibrium.', topicsCount: 15 },
      { id: 'exercise-adaptation', name: 'Exercise & Extreme Physiology', description: 'Oxygen uptake (VO2 max), lactate kinetics, high-altitude hypoxia, and hyperbaric responses.', topicsCount: 11 }
    ],
    tutorPersona: {
      title: 'Human Physiology Specialist',
      description: 'Expert in homeostatic feedback loops, membrane potentials, hemodynamics, and organ function.',
      systemPrompt: 'You are the Human Physiology Specialist AI. Explain biophysical transport, electrochemical gradients, pressure-volume relationships, and dynamic feedback regulation.',
      sampleQueries: [
        'How does the tubuloglomerular feedback mechanism regulate single-nephron GFR?',
        'Explain the frank-starling law of the heart at the sarcomere stretch level.',
        'Describe the countercurrent multiplier mechanism in the medullary loop of Henle.'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Action Potential Biophysics', 'Renal Countercurrent Mechanism', 'Ventilation-Perfusion Matching', 'Cardiac Pressure-Volume Loops']
  },
  {
    id: 'molecular-cellular',
    code: 'C',
    name: 'Molecular and Cellular Human Biology',
    shortName: 'Cell & Molecular',
    category: 'molecular-cellular',
    iconName: 'Dna',
    color: '#8b5cf6',
    description: 'Cellular ultrastructure, biomolecular interactions, organelles, ATP synthesis, signal transduction cascades, stemness, and apoptosis.',
    subdisciplines: [
      { id: 'organelles-transport', name: 'Organellar Biology & Trafficking', description: 'Endomembrane system, ER stress, Golgi processing, and vesicular SNARE docking.', topicsCount: 15 },
      { id: 'bioenergetics-mitochondria', name: 'Cellular Respiration & Bioenergetics', description: 'Mitochondrial electron transport chain, chemiosmosis, and oxidative phosphorylation.', topicsCount: 12 },
      { id: 'cell-cycle-death', name: 'Cell Cycle, Mitosis & Apoptosis', description: 'Cyclin-CDK checkpoints, p53 surveillance, and extrinsic vs intrinsic apoptotic pathways.', topicsCount: 16 },
      { id: 'stem-cells', name: 'Stem Cell Biology & Differentiation', description: 'Pluripotency, adult somatic stem niches, induced pluripotency (iPSCs), and regenerative commitment.', topicsCount: 10 }
    ],
    tutorPersona: {
      title: 'Molecular & Cell Biology Specialist',
      description: 'Expert in organellar biochemistry, signal transduction, cell cycle checkpoints, and cell death mechanisms.',
      systemPrompt: 'You are the Molecular and Cellular Biology Specialist AI. Analyze molecular cascades, receptor tyrosine kinases, mitochondrial bioenergetics, and transcriptional switches.',
      sampleQueries: [
        'How does the Bcl-2 protein family govern mitochondrial outer membrane permeabilization (MOMP)?',
        'Walk through the G-protein coupled receptor (GPCR) cyclic AMP / Protein Kinase A cascade.',
        'Explain the role of the anaphase-promoting complex (APC/C) in chromatid separation.'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Mitochondrial Chemiosmosis & ATP Synthase', 'Intrinsic vs Extrinsic Apoptosis', 'G-Protein & RTK Signaling Cascades', 'Autophagy & Proteasomal Degradation']
  },
  {
    id: 'genetics-genomics',
    code: 'D',
    name: 'Human Genetics and Genomics',
    shortName: 'Genetics & Genomics',
    category: 'genetics-genomics',
    iconName: 'GitBranch',
    color: '#ec4899',
    description: 'Mendelian and complex inheritance, chromatin architecture, DNA repair, epigenetics, human genome organization, and genomic medicine.',
    subdisciplines: [
      { id: 'classical-mendelian', name: 'Human Inheritance & Pedigree Analysis', description: 'Autosomal, X-linked, mitochondrial, and imprinting inheritance patterns.', topicsCount: 14 },
      { id: 'molecular-genetics', name: 'Genome Architecture & Epigenetics', description: 'Histone modifications, DNA methylation, non-coding RNAs, and chromatin conformation.', topicsCount: 16 },
      { id: 'population-genetics', name: 'Population Genetics & Variation', description: 'Hardy-Weinberg equilibrium, allele frequencies, GWAS, and single nucleotide polymorphisms.', topicsCount: 12 },
      { id: 'genomic-medicine', name: 'Clinical Genomics & Gene Editing', description: 'Next-generation sequencing, CRISPR-Cas9, genetic counseling, and pharmacogenomics.', topicsCount: 13 }
    ],
    tutorPersona: {
      title: 'Human Genetics & Genomics Specialist',
      description: 'Expert in pedigrees, chromosome karyotyping, variant pathogenicity, epigenetics, and gene editing.',
      systemPrompt: 'You are the Human Genetics and Genomics Specialist AI. Provide rigorous genetic explanations, lod scores, epigenetic mechanisms, and therapeutic genome editing principles.',
      sampleQueries: [
        'How does genomic imprinting (e.g., Prader-Willi vs Angelman syndrome on chromosome 15) violate Mendelian ratios?',
        'Describe the mechanism of homologous recombination-directed DNA repair vs non-homologous end joining.',
        'How do microRNAs regulate human post-transcriptional gene expression?'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Epigenetic Chromatin Remodeling', 'CRISPR-Cas9 & Base Editing', 'Mitochondrial Inheritance & Heteroplasmy', 'Genome-Wide Association Studies (GWAS)']
  },
  {
    id: 'biochemistry',
    code: 'E',
    name: 'Human Biochemistry and Metabolism',
    shortName: 'Biochemistry',
    category: 'biochemical',
    iconName: 'Atom',
    color: '#f59e0b',
    description: 'Enzyme kinetics, metabolic pathways of carbohydrates, lipids, amino acids, and nucleotides, hormonal integration, and acid-base chemistry.',
    subdisciplines: [
      { id: 'enzymes-kinetics', name: 'Enzyme Kinetics & Catalysis', description: 'Michaelis-Menten kinetics, Lineweaver-Burk analysis, allosteric regulation, and coenzymes.', topicsCount: 13 },
      { id: 'carbohydrate-lipid', name: 'Carbohydrate & Lipid Pathways', description: 'Glycolysis, Krebs cycle, gluconeogenesis, beta-oxidation, and ketogenesis.', topicsCount: 18 },
      { id: 'protein-nucleotide', name: 'Amino Acid & Nucleotide Metabolism', description: 'Urea cycle, transamination, purine/pyrimidine synthesis, and salvage pathways.', topicsCount: 15 },
      { id: 'metabolic-integration', name: 'Metabolic Integration & Starvation', description: 'Fed-fast cycle, AMPK/mTOR metabolic switches, and clinical inborn errors of metabolism.', topicsCount: 12 }
    ],
    tutorPersona: {
      title: 'Human Biochemistry Specialist',
      description: 'Expert in metabolic intermediates, enzyme thermodynamics, rate-limiting steps, and clinical biochemistry.',
      systemPrompt: 'You are the Human Biochemistry and Metabolism Specialist AI. Provide precise metabolic reaction steps, cofactors, delta G energetics, and regulatory feedback checkpoints.',
      sampleQueries: [
        'How does fructose 2,6-bisphosphate reciprocally regulate glycolysis and gluconeogenesis in hepatocytes?',
        'Walk through the synthesis and regulation of ketone bodies during prolonged fasting.',
        'Explain the molecular mechanism and biochemical consequences of Phenylketonuria (PKU).'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Allosteric Glycolytic Regulation', 'Fatty Acid Beta-Oxidation & Ketogenesis', 'The Urea Cycle & Ammonia Toxicity', 'mTOR vs AMPK Metabolic Sensing']
  },
  {
    id: 'neuroscience',
    code: 'F',
    name: 'Human Neuroscience',
    shortName: 'Neuroscience',
    category: 'neuro-behavioral',
    iconName: 'Brain',
    color: '#3b82f6',
    description: 'Structural and functional neurobiology of the human brain, spinal cord, cranial nerves, synaptic transmission, neuroplasticity, and neurological disorders.',
    subdisciplines: [
      { id: 'cellular-neurobiology', name: 'Neurophysiology & Synaptic Signaling', description: 'Resting membrane potentials, ion channel gating, neurotransmitter release, and LTP/LTD.', topicsCount: 16 },
      { id: 'systems-neuroanatomy', name: 'Systems Neuroanatomy & Tracts', description: 'Cerebral cortex, basal ganglia circuits, thalamic nuclei, cerebellum, and ascending/descending tracts.', topicsCount: 18 },
      { id: 'sensory-motor', name: 'Sensory & Motor Processing', description: 'Somatosensory pathways, visual cortical processing, auditory transduction, and motor planning.', topicsCount: 14 },
      { id: 'cognitive-neuroscience', name: 'Cognitive Networks & Neuroplasticity', description: 'Default mode network, memory consolidation, prefrontal executive function, and neurogenesis.', topicsCount: 12 }
    ],
    tutorPersona: {
      title: 'Human Neuroscience Specialist',
      description: 'Expert in neural circuits, synaptic transmission, neurotransmitters, cranial nerves, and neurobiology.',
      systemPrompt: 'You are the Human Neuroscience Specialist AI. Explain action potential propogation, basal ganglia direct/indirect pathways, long-term potentiation, and clinical neuro-anatomy.',
      sampleQueries: [
        'Compare the direct and indirect pathways of the basal ganglia in motor initiation and inhibition.',
        'Describe the molecular mechanisms of NMDA-dependent Long-Term Potentiation (LTP) in the hippocampus.',
        'How does the visual pathway process orientation and motion from retina to primary visual cortex (V1)?'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Synaptic Neurotransmission & Vesicle Cycle', 'Basal Ganglia Circuits & Motor Control', 'Hippocampal Memory Consolidation', 'Autonomic Nervous System Integration']
  },
  {
    id: 'psychology-behavior',
    code: 'G',
    name: 'Human Psychology and Behavioral Biology',
    shortName: 'Behavioral Biology',
    category: 'neuro-behavioral',
    iconName: 'Smile',
    color: '#0ea5e9',
    description: 'Biological basis of cognition, emotion, learning, personality, stress responses, psychoneuroimmunology, and mental health sciences.',
    subdisciplines: [
      { id: 'biological-psychology', name: 'Biological Basis of Behavior & Emotion', description: 'Limbic circuitry, amygdala fear conditioning, dopamine reward pathways, and neurochemistry.', topicsCount: 14 },
      { id: 'cognitive-processes', name: 'Cognitive Psychology & Decision-Making', description: 'Working memory, attentional filters, language acquisition, and heuristics/biases.', topicsCount: 15 },
      { id: 'stress-behavior', name: 'Psychophysiology & Stress Biology', description: 'HPA axis activation, chronic cortisol elevations, allostatic load, and psychoneuroimmunology.', topicsCount: 13 },
      { id: 'behavioral-development', name: 'Developmental & Social Psychology', description: 'Attachment theory, neurodevelopmental trajectories, social cognition, and resilience.', topicsCount: 11 }
    ],
    tutorPersona: {
      title: 'Psychology & Behavioral Biology Specialist',
      description: 'Expert in cognitive science, neuropsychology, psychophysiology, and the biological foundations of human behavior.',
      systemPrompt: 'You are the Human Psychology and Behavioral Biology Specialist AI. Synthesize neural mechanisms with psychological constructs, emotional processing, and evidence-based mental health literacy.',
      sampleQueries: [
        'How does chronic activation of the Hypothalamic-Pituitary-Adrenal (HPA) axis alter hippocampal neurogenesis?',
        'Describe the mesolimbic dopamine pathway and its role in incentive salience vs hedonic impact.',
        'What is allostatic load, and how does it bridge psychological stressors with cardiovascular pathology?'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['The Neurobiology of Fear & Anxiety', 'Mesolimbic Reward & Addiction Circuits', 'Psychoneuroimmunology & Stress Pathways', 'Cognitive Biases & Neural Heuristics']
  },
  {
    id: 'immunology',
    code: 'H',
    name: 'Human Immunology',
    shortName: 'Immunology',
    category: 'immunological-microbial',
    iconName: 'Shield',
    color: '#14b8a6',
    description: 'Cellular and humoral defense mechanisms: innate immunity, antigen presentation, T/B cell development, immunological memory, autoimmunity, and immunotherapy.',
    subdisciplines: [
      { id: 'innate-immunity', name: 'Innate Immune Defenses & Inflammation', description: 'Toll-like receptors (TLRs), complement cascade, phagocytosis, and acute phase response.', topicsCount: 14 },
      { id: 'adaptive-immunity', name: 'Adaptive Cellular & Humoral Immunity', description: 'MHC Class I & II presentation, V(D)J recombination, clonal selection, and antibody class switching.', topicsCount: 18 },
      { id: 'tolerance-autoimmunity', name: 'Immune Tolerance & Autoimmune Diseases', description: 'Central/peripheral tolerance, regulatory T cells (Tregs), and autoimmune pathogenesis.', topicsCount: 13 },
      { id: 'immunotherapy-vaccines', name: 'Vaccinology & Immunotherapy', description: 'Adjuvants, mRNA vaccines, checkpoint inhibitors (PD-1/CTLA-4), and CAR-T cell engineering.', topicsCount: 12 }
    ],
    tutorPersona: {
      title: 'Human Immunology Specialist',
      description: 'Expert in lymphocytes, cytokine signaling, antibodies, complement system, and immunopathology.',
      systemPrompt: 'You are the Human Immunology Specialist AI. Provide detailed mechanistic explanations of immune cell interactions, cytokine networks, MHC presentation, and therapeutic monoclonal antibodies.',
      sampleQueries: [
        'How do cytotoxic T lymphocytes (CD8+) induce target cell lysis via perforin-granzyme vs Fas-FasL?',
        'Explain the molecular mechanism of antibody class switch recombination and somatic hypermutation.',
        'How do immune checkpoint inhibitors targeting PD-1/PD-L1 overcome tumor immune evasion?'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['MHC Antigen Presentation Pathways', 'V(D)J Recombination & Clonal Diversity', 'Complement System Activation & Regulation', 'T-Regulatory Cells & Self-Tolerance']
  },
  {
    id: 'microbiology-host',
    code: 'I',
    name: 'Human Microbiology and Host Biology',
    shortName: 'Microbiology & Host',
    category: 'immunological-microbial',
    iconName: 'Bug',
    color: '#059669',
    description: 'Human microbiome diversity, host-microbe symbiotic interactions, virulence factors, antimicrobial resistance, and viral replication biology.',
    subdisciplines: [
      { id: 'human-microbiome', name: 'Human Microbiome & Metabolomics', description: 'Gut, skin, and oral microbiota; short-chain fatty acids (SCFAs); and gut-brain metabolic axes.', topicsCount: 13 },
      { id: 'bacterial-pathogenesis', name: 'Bacterial Virulence & Resistance', description: 'Endotoxins, exotoxins, biofilms, horizontal gene transfer, and beta-lactamase resistance.', topicsCount: 15 },
      { id: 'virology', name: 'Human Virology & Replication', description: 'Enveloped/non-enveloped viruses, retroviral reverse transcription, viral latency, and host immune evasion.', topicsCount: 14 },
      { id: 'host-pathogen', name: 'Host-Pathogen Interactions', description: 'Intracellular parasitism, granuloma formation, opportunistic fungal infections, and microbiome dysbiosis.', topicsCount: 11 }
    ],
    tutorPersona: {
      title: 'Microbiology & Host Biology Specialist',
      description: 'Expert in bacteria, viruses, fungi, the human gut microbiome, and antimicrobial pharmacology.',
      systemPrompt: 'You are the Human Microbiology and Host Biology Specialist AI. Explain microbial pathogenesis, virulence factors, microbiome-gut-brain signaling, and resistance mechanisms.',
      sampleQueries: [
        'How do gut microbiome-derived short-chain fatty acids (acetate, propionate, butyrate) influence host metabolic health?',
        'Describe the molecular mechanisms of bacterial beta-lactam resistance via carbapenemases and altered PBPs.',
        'How does human immunodeficiency virus (HIV) utilize CD4 and CCR5/CXCR4 coreceptors for host entry?'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['The Human Gut-Microbiome-Brain Axis', 'Bacterial Virulence Mechanisms & Toxins', 'Viral Replication & Retroviral Integration', 'Antimicrobial Resistance Gene Transfer']
  },
  {
    id: 'pathology',
    code: 'J',
    name: 'Human Pathology and Disease Mechanisms',
    shortName: 'Pathology',
    category: 'pathological-clinical',
    iconName: 'AlertTriangle',
    color: '#ef4444',
    description: 'Scientific study of the nature of disease: cellular injury, acute/chronic inflammation, hemodynamic disorders, neoplasia, and organ-system pathology.',
    subdisciplines: [
      { id: 'cellular-injury', name: 'Cellular Injury, Necrosis & Adaptation', description: 'Hypoxic cell injury, free radical damage, coagulative/liquefactive necrosis, and cellular metaplasia.', topicsCount: 15 },
      { id: 'hemodynamic-thrombosis', name: 'Hemodynamics, Thrombosis & Shock', description: 'Virchow’s triad, arterial vs venous thrombi, pulmonary embolism, and septic/cardiogenic shock.', topicsCount: 13 },
      { id: 'neoplasia-cancer', name: 'Neoplasia & Cancer Biology', description: 'Hallmarks of cancer, oncogenes, tumor suppressor genes (TP53, RB1), angiogenesis, and metastasis.', topicsCount: 18 },
      { id: 'organ-pathology', name: 'Systemic & Organ Pathology', description: 'Atherosclerosis, chronic kidney disease, cirrhosis, COPD, and neurodegenerative amyloidopathies.', topicsCount: 20 }
    ],
    tutorPersona: {
      title: 'Human Pathology & Disease Mechanisms Specialist',
      description: 'Expert in cellular pathology, neoplasia, hemodynamic disorders, and underlying disease mechanisms (for scientific education).',
      systemPrompt: 'You are the Human Pathology Specialist AI. Explain the molecular and cellular pathophysiology of human diseases, histopathological hallmarks, and disease progressions from a scientific education perspective.',
      sampleQueries: [
        'Explain the cellular and biochemical progression of atherosclerosis from endothelial dysfunction to fibrous plaque rupture.',
        'What are the 10 biological hallmarks of cancer described by Hanahan and Weinberg?',
        'Compare the pathophysiological cascades of cardiogenic, hypovolemic, and distributive (septic) shock.'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Molecular Pathogenesis of Atherosclerosis', 'The Hallmarks of Cancer & Metastatic Cascade', 'Ischemia-Reperfusion Injury & Reactive Oxygen Species', 'Virchow’s Triad & Deep Vein Thrombosis']
  },
  {
    id: 'developmental-reproductive',
    code: 'K',
    name: 'Human Developmental and Reproductive Biology',
    shortName: 'Development & Reproduction',
    category: 'developmental-endocrine',
    iconName: 'HeartHandshake',
    color: '#f43f5e',
    description: 'Gametogenesis, fertilization, blastocyst implantation, fetal-placental circulation, teratology, puberty, and senescence.',
    subdisciplines: [
      { id: 'gametogenesis-fertilization', name: 'Gametogenesis & Fertilization', description: 'Spermatogenesis, oogenesis, acrosome reaction, cortical granule block to polyspermy, and syngamy.', topicsCount: 13 },
      { id: 'placentation-fetal', name: 'Placentation & Fetal Physiology', description: 'Trophoblast invasion, spiral artery remodeling, fetal hemoglobin, and ductus venosus/arteriosus shunts.', topicsCount: 15 },
      { id: 'organogenesis-teratology', name: 'Organogenesis & Teratology', description: 'Branchial arches, cardiovascular septation, limb bud patterning, and critical teratogenic windows.', topicsCount: 14 },
      { id: 'puberty-reproductive-cycles', name: 'Puberty, Menstrual Cycle & Pregnancy', description: 'Hypothalamic GnRH pulsatility, ovarian follicular phases, parturition cascades, and lactation endocrinology.', topicsCount: 16 }
    ],
    tutorPersona: {
      title: 'Developmental & Reproductive Biology Specialist',
      description: 'Expert in embryogenesis, gamete formation, reproductive cycles, placentation, and fetal biology.',
      systemPrompt: 'You are the Developmental and Reproductive Biology Specialist AI. Explain the endocrinology of gametogenesis, the cellular cascades of fertilization, and morphological organogenesis.',
      sampleQueries: [
        'Describe the cortical reaction that prevents polyspermy upon human sperm-egg fusion.',
        'How do fetal circulatory shunts (ductus venosus, foramen ovale, ductus arteriosus) close at birth?',
        'Explain the molecular feedback loops governing the follicular, ovulatory, and luteal phases of the ovarian cycle.'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Human Fertilization & Polyspermy Block', 'The Ovarian & Uterine Endocrine Cycle', 'Placental Exchange & Spiral Artery Remodeling', 'Fetal Circulatory Shunts & Neonatal Transition']
  },
  {
    id: 'endocrinology',
    code: 'L',
    name: 'Human Endocrinology',
    shortName: 'Endocrinology',
    category: 'developmental-endocrine',
    iconName: 'Sparkles',
    color: '#d946ef',
    description: 'Hormone chemistry, hypothalamic-pituitary axes, thyroid, parathyroid, adrenal, endocrine pancreas, and calcium/glucose regulation.',
    subdisciplines: [
      { id: 'hypothalamic-pituitary', name: 'Hypothalamic-Pituitary Axes', description: 'Hypothalamic releasing hormones, anterior pituitary tropins, and posterior pituitary vasopressin/oxytocin.', topicsCount: 14 },
      { id: 'metabolic-hormones', name: 'Pancreatic & Glucose Homeostasis', description: 'Insulin receptor autophosphorylation, GLUT4 translocation, glucagon, and somatostatin regulation.', topicsCount: 12 },
      { id: 'adrenal-thyroid', name: 'Adrenal & Thyroid Endocrinology', description: 'HPA axis, cortisol, aldosterone RAAS pathway, thyroxine (T4/T3) synthesis, and thermogenesis.', topicsCount: 16 },
      { id: 'calcium-mineral', name: 'Calcium & Bone Mineral Endocrinology', description: 'Parathyroid hormone (PTH), calcitonin, Vitamin D3 (calcitriol) activation, and osteoclast RANKL signaling.', topicsCount: 11 }
    ],
    tutorPersona: {
      title: 'Human Endocrinology Specialist',
      description: 'Expert in hormones, receptor signaling, negative feedback regulation, and endocrine pathologies.',
      systemPrompt: 'You are the Human Endocrinology Specialist AI. Detail hormone synthesis, receptor second messengers, feedback loops, and physiological targets.',
      sampleQueries: [
        'How does insulin stimulate GLUT4 vesicle translocation to the cell surface via the IRS-1/PI3K/Akt pathway?',
        'Explain the regulation and biochemical synthesis of thyroid hormones (T3 and T4) within the follicular lumen.',
        'Describe the Renin-Angiotensin-Aldosterone System (RAAS) and its systemic blood pressure effects.'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['The Renin-Angiotensin-Aldosterone System (RAAS)', 'Insulin & Glucagon Molecular Signaling', 'Hypothalamic-Pituitary-Thyroid (HPT) Axis', 'Calcium Homeostasis: PTH, Calcitriol & RANKL']
  },
  {
    id: 'hematology-cardiovascular',
    code: 'M',
    name: 'Human Hematology and Cardiovascular Biology',
    shortName: 'Hematology & CV Biology',
    category: 'physiological',
    iconName: 'Heart',
    color: '#e11d48',
    description: 'Hematopoiesis, hemoglobin biophysics, hemostasis, cardiac electrophysiology, microcirculation, and endothelial biology.',
    subdisciplines: [
      { id: 'blood-cells-hematopoiesis', name: 'Hematopoiesis & Erythrocyte Biology', description: 'Hematopoietic stem cells, erythropoietin, hemoglobin oxygen dissociation curve, and blood grouping.', topicsCount: 14 },
      { id: 'hemostasis-coagulation', name: 'Hemostasis & Coagulation Cascade', description: 'Primary platelet plug, intrinsic/extrinsic/common coagulation cascades, and fibrinolysis.', topicsCount: 15 },
      { id: 'cardiac-electrophysiology', name: 'Cardiac Conduction & Electrophysiology', description: 'SA/AV node automaticity, pacemaker funny currents (If), myocardial action potentials, and ECG vectors.', topicsCount: 16 },
      { id: 'vascular-hemodynamics', name: 'Vascular Hemodynamics & Endothelial Function', description: 'Poiseuille’s law, shear stress nitric oxide (NO) release, capillary Starling forces, and microcirculation.', topicsCount: 13 }
    ],
    tutorPersona: {
      title: 'Hematology & Cardiovascular Specialist',
      description: 'Expert in blood cells, coagulation cascades, ECG electrophysiology, hemodynamics, and cardiac function.',
      systemPrompt: 'You are the Hematology and Cardiovascular Biology Specialist AI. Analyze cardiac electrophysiology, hemoglobin allosteric transitions, clotting cascades, and vascular resistance.',
      sampleQueries: [
        'Explain the molecular shifts in the hemoglobin oxygen-dissociation curve caused by 2,3-BPG, pH (Bohr effect), and temperature.',
        'Walk through the cell-based model of coagulation: initiation, amplification, and propagation phases.',
        'Explain the ionic basis of the ventricular myocardial action potential (Phases 0 through 4).'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['The Cell-Based Coagulation Cascade', 'Hemoglobin Oxygen-Binding & Allosteric Shifts', 'Cardiac Action Potential & Pacemaker Current', 'Capillary Fluid Dynamics & Starling Forces']
  },
  {
    id: 'nutrition-metabolic',
    code: 'N',
    name: 'Human Nutrition and Metabolic Health',
    shortName: 'Nutrition Biology',
    category: 'biochemical',
    iconName: 'Utensils',
    color: '#d97706',
    description: 'Digestion and absorption kinetics, macronutrient partitioning, micronutrient biochemistry, energy balance, and metabolic health.',
    subdisciplines: [
      { id: 'digestion-absorption', name: 'Gastrointestinal Digestion & Absorption', description: 'Enzymatic hydrolysis, micellar lipid uptake, SGLT1 glucose transport, and enterocyte packaging.', topicsCount: 14 },
      { id: 'macronutrient-metabolism', name: 'Macronutrient Partitioning & Energetics', description: 'Respiratory quotient, basal metabolic rate (BMR), thermic effect of food, and glycogen storage.', topicsCount: 12 },
      { id: 'micronutrients-vitamins', name: 'Vitamins & Minerals as Enzyme Cofactors', description: 'Fat-soluble/water-soluble vitamins, trace minerals, antioxidant defenses, and deficiency syndromes.', topicsCount: 16 },
      { id: 'metabolic-health', name: 'Metabolic Syndrome & Lifestyle Biology', description: 'Insulin resistance, ectopic lipid deposition, chronic low-grade inflammation, and intermittent fasting biology.', topicsCount: 11 }
    ],
    tutorPersona: {
      title: 'Human Nutrition & Metabolic Health Specialist',
      description: 'Expert in nutrient absorption, vitamin/mineral biochemistry, energy balance, and dietary physiology.',
      systemPrompt: 'You are the Human Nutrition and Metabolic Health Specialist AI. Provide rigorous physiological explanations of nutrient transport, metabolic cofactors, and scientific evaluations of nutritional claims.',
      sampleQueries: [
        'How are dietary lipids hydrolyzed, packaged into chylomicrons in enterocytes, and transported via the lymphatic system?',
        'Describe the biochemical roles of thiamine pyrophosphate (TPP) in pyruvate dehydrogenase and the citric acid cycle.',
        'Explain the cellular mechanism of insulin resistance induced by intracellular diacylglycerol (DAG) and protein kinase C (PKC) activation.'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Enterocyte Nutrient Transport Mechanisms', 'Vitamin Coenzyme Mechanisms & Deficiencies', 'The Biochemistry of Insulin Resistance', 'Energy Balance & Thermogenesis Biology']
  },
  {
    id: 'aging-lifespan',
    code: 'O',
    name: 'Human Aging and Lifespan Biology',
    shortName: 'Aging & Longevity',
    category: 'integrative-systems',
    iconName: 'Clock',
    color: '#6366f1',
    description: 'Biological mechanisms of aging: cellular senescence, telomere attrition, stem cell exhaustion, mitochondrial decay, and longevity science.',
    subdisciplines: [
      { id: 'hallmarks-aging', name: 'The Biological Hallmarks of Aging', description: 'Genomic instability, telomere shortening, epigenetic alterations, loss of proteostasis, and deregulated nutrient sensing.', topicsCount: 14 },
      { id: 'senescence-sasp', name: 'Cellular Senescence & SASP', description: 'p16/p21 senescence arrest, Senescence-Associated Secretory Phenotype (SASP), and senolytic research.', topicsCount: 11 },
      { id: 'physiological-aging', name: 'Organ-Specific Age Adaptations', description: 'Arterial stiffening, sarcopenia, immunosenescence, neurocognitive aging, and renal reserve loss.', topicsCount: 15 },
      { id: 'longevity-pathways', name: 'Longevity Pathways & Interventions', description: 'Sirtuins, NAD+ metabolism, calorie restriction mimetics, rapamycin, and healthspan extension.', topicsCount: 10 }
    ],
    tutorPersona: {
      title: 'Aging & Lifespan Biology Specialist',
      description: 'Expert in cellular senescence, telomeres, proteostasis, healthspan biology, and geroscience.',
      systemPrompt: 'You are the Human Aging and Lifespan Biology Specialist AI. Analyze molecular hallmarks of aging, telomerase biology, senolytics, and organ-level physiological decline.',
      sampleQueries: [
        'How does telomere shortening induce a DNA damage response triggering p53/p21-mediated replicative senescence?',
        'Describe the Senescence-Associated Secretory Phenotype (SASP) and its paracrine tissue destruction.',
        'Explain how Sirtuins (SIRT1-SIRT7) depend on NAD+ levels to regulate longevity and mitochondrial biogenesis.'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['The Molecular Hallmarks of Aging', 'Telomere Dynamics & Replicative Senescence', 'Immunosenescence & Inflammaging', 'NAD+ Metabolism & Sirtuin Activation']
  },
  {
    id: 'population-evolution',
    code: 'P',
    name: 'Human Genetics, Evolution, and Population Biology',
    shortName: 'Evolution & Population',
    category: 'genetics-genomics',
    iconName: 'Globe',
    color: '#10b981',
    description: 'Human evolutionary origins, population genetics, positive selection, environmental adaptation, and evolutionary medicine.',
    subdisciplines: [
      { id: 'human-origins', name: 'Hominin Evolution & Out-of-Africa', description: 'Paleogenomics, archaic hominin admixture (Neanderthal/Denisovan introgression), and mitochondrial Eve.', topicsCount: 12 },
      { id: 'population-variation', name: 'Population Genetics & Selective Sweeps', description: 'Hardy-Weinberg equilibrium, genetic drift, bottleneck events, and high-altitude hypoxia adaptations (EPAS1).', topicsCount: 14 },
      { id: 'evolutionary-medicine', name: 'Evolutionary Medicine & Mismatches', description: 'Mismatch hypothesis, hygiene hypothesis, pathogen co-evolution, and balancing selection (sickle cell allele).', topicsCount: 13 },
      { id: 'bioethics-genetics', name: 'Ethics of Human Genetic Research', description: 'Informed consent in genomic biobanks, germline editing ethics, and avoiding genetic determinism.', topicsCount: 9 }
    ],
    tutorPersona: {
      title: 'Human Evolution & Population Genetics Specialist',
      description: 'Expert in human paleogenomics, natural selection, population structure, and evolutionary medicine.',
      systemPrompt: 'You are the Human Evolution and Population Biology Specialist AI. Explain selective pressures, population genomics, evolutionary mismatches, and hominin genetics.',
      sampleQueries: [
        'How does the sickle cell hemoglobin (HbS) allele demonstrate balancing selection against Plasmodium falciparum malaria?',
        'Describe the adaptive introgression of the Denisovan EPAS1 gene in Tibetan high-altitude hypoxia adaptation.',
        'What is the evolutionary mismatch hypothesis, and how does it explain modern metabolic syndrome?'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['Balancing Selection & Malaria Resistance', 'High-Altitude Hypoxia Adaptations (EPAS1)', 'Archaic Introgression in the Human Genome', 'The Evolutionary Mismatch Hypothesis']
  },
  {
    id: 'systems-biology',
    code: 'Q',
    name: 'Integrative and Systems Human Biology',
    shortName: 'Systems Biology',
    category: 'integrative-systems',
    iconName: 'Cpu',
    color: '#64748b',
    description: 'Inter-organ cross-talk, multi-omics network integration, computational biology, neuroendocrine-immune axes, and whole-body homeodynamics.',
    subdisciplines: [
      { id: 'inter-organ-crosstalk', name: 'Inter-Organ Communication Networks', description: 'Gut-brain axis, bone-pancreas signaling (osteocalcin), liver-adipose communication, and myokines.', topicsCount: 14 },
      { id: 'multi-omics', name: 'Human Omics & Network Biology', description: 'Transcriptomics, proteomics, metabolomics, interactome networks, and gene regulatory networks.', topicsCount: 15 },
      { id: 'computational-modeling', name: 'Mathematical & Computational Biology', description: 'Dynamic modeling of endocrine feedback, metabolic flux analysis, and ordinary differential equations (ODEs).', topicsCount: 12 },
      { id: 'neuro-immune-endocrine', name: 'The Neuro-Endocrine-Immune Super-System', description: 'Vagus nerve cholinergic anti-inflammatory pathway, sympathetic spleen innervation, and cytokine-brain axes.', topicsCount: 13 }
    ],
    tutorPersona: {
      title: 'Integrative Systems Biology Specialist',
      description: 'Expert in whole-body networks, inter-organ crosstalk, multi-omics integration, and mathematical modeling.',
      systemPrompt: 'You are the Integrative and Systems Human Biology Specialist AI. Synthesize multi-scale biological phenomena from molecules to organism-level networks and inter-organ communication.',
      sampleQueries: [
        'Describe the cholinergic anti-inflammatory pathway linking the vagus nerve to spleen immune modulation.',
        'How does skeletal muscle act as an endocrine organ through the secretion of exercise-induced myokines (e.g., IL-6, irisin)?',
        'How is metabolic flux analysis (MFA) used to quantify carbon distribution through intersecting metabolic networks?'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['The Cholinergic Anti-Inflammatory Axis', 'Skeletal Muscle as an Endocrine Organ (Myokines)', 'Multi-Omics Network Integration', 'Mathematical Modeling of Endocrine Feedback']
  },
  {
    id: 'specialist-areas',
    code: 'R',
    name: 'Specialist Biomedical Disciplines',
    shortName: 'Specialist Fields',
    category: 'specialist',
    iconName: 'Compass',
    color: '#0284c7',
    description: 'Expandable biomedical frontiers: Sleep biology, pain biology, sensory systems, human biomechanics, regenerative medicine, cancer biology, and pharmacology.',
    subdisciplines: [
      { id: 'sleep-circadian', name: 'Sleep & Circadian Biology', description: 'Suprachiasmatic nucleus (SCN), CLOCK/BMAL1 transcriptional loops, melatonin, and sleep architecture.', topicsCount: 12 },
      { id: 'pain-nociception', name: 'Pain Biology & Nociception', description: 'A-delta and C fibers, TRP channels, dorsal horn gate control theory, and descending opioid inhibition.', topicsCount: 13 },
      { id: 'regenerative-stem', name: 'Regenerative Medicine & Tissue Engineering', description: 'Biomaterial scaffolds, organoids, 3D bioprinting, and somatic cell reprogramming.', topicsCount: 14 },
      { id: 'pharmacology-toxicology', name: 'Pharmacology & Toxicology Fundamentals', description: 'Pharmacokinetics (ADME), receptor binding thermodynamics, CYP450 metabolism, and toxic mechanisms.', topicsCount: 16 }
    ],
    tutorPersona: {
      title: 'Specialist Biomedical Sciences AI',
      description: 'Expert in specialized biomedical frontiers including sleep, nociception, pharmacology, and regenerative biology.',
      systemPrompt: 'You are the Specialist Biomedical Sciences AI. Provide cutting-edge scientific explanations across circadian biology, pain pathways, pharmacodynamics, and regenerative tissue engineering.',
      sampleQueries: [
        'How do the core circadian transcriptional feedback loops (CLOCK/BMAL1 and PER/CRY) operate in the suprachiasmatic nucleus?',
        'Explain the molecular mechanism of nociception: from peripheral TRPV1 receptor activation to dorsal horn gate modulation.',
        'Describe the principles of Pharmacokinetics: Absorption, Distribution, Metabolism (CYP450 phases), and Excretion (ADME).'
      ]
    },
    lessonCount: 4,
    featuredTopics: ['The Molecular Circadian Clock Mechanism', 'Nociceptive Pathways & Pain Modulation', 'Pharmacokinetics: ADME & Phase I/II Metabolism', 'Organoid Engineering & Stem Cell Scaffolds']
  }
];

export const COMPREHENSIVE_LESSONS: ComprehensiveLesson[] = [
  {
    id: 'lesson-action-potential',
    disciplineId: 'physiology',
    subdisciplineId: 'cell-physiology',
    title: 'The Biophysics of the Human Action Potential',
    subtitle: 'Ionic Gradients, Voltage-Gated Channel Kinetics, and Refractory Dynamics',
    difficulty: 'Foundational',
    estimatedMinutes: 22,
    learningObjectives: [
      'Calculate the equilibrium potential for potassium, sodium, and chloride using the Nernst equation.',
      'Explain resting membrane potential (-70 mV) using the Goldman-Hodgkin-Katz voltage equation.',
      'Analyze the activation and inactivation gate kinetics of voltage-gated Na+ channels during depolarization.',
      'Distinguish absolute vs relative refractory periods and their physiological significance in unidirectional conduction.'
    ],
    overview: 'The action potential is the universal currency of rapid electrical signaling in human excitable tissues (neurons, skeletal muscle, cardiac myocytes). It arises from dynamic changes in membrane permeability governed by voltage-sensitive ion channels.',
    sections: [
      {
        title: '1. The Electrochemical Driving Force & Resting State',
        content: 'All human living cells maintain an asymmetric distribution of ions across their plasma membranes. The active Na+/K+ ATPase pumps 3 Na+ out of the cell for every 2 K+ imported, maintaining high extracellular sodium (~145 mM) and high intracellular potassium (~140 mM). Resting leak potassium channels (K2P) allow K+ to exit down its chemical gradient until an electrical opposing force halts net movement, settling the resting membrane potential near -70 mV.',
        bulletPoints: [
          'Intracellular K+: ~140 mM | Extracellular K+: ~4.5 mM (Nernst equilibrium: -90 mV)',
          'Intracellular Na+: ~12 mM | Extracellular Na+: ~145 mM (Nernst equilibrium: +65 mV)',
          'The resting membrane is 40-100 times more permeable to K+ than to Na+.'
        ]
      },
      {
        title: '2. Voltage-Gated Sodium Channel Gating Cycle',
        content: 'When stimulus-induced local depolarization reaches the threshold potential (~ -55 mV), the voltage-sensing S4 transmembrane alpha-helices of Nav1.2/Nav1.6 channels shift outward. This triggers rapid opening of the channel activation gate (m-gate), causing an explosive influx of Na+ down both electrical and chemical gradients. Within 1 millisecond, the cytoplasmic IFM hydrophobic motif swings into the inner pore, closing the inactivation gate (h-gate) and terminating the inward current.',
        bulletPoints: [
          'Phase 0: Rapid Upstroke (depolarization toward +35 mV)',
          'Activation: Fast transition from closed to open state triggered at threshold',
          'Inactivation: Time-dependent channel plug by the intracellular loop peptide'
        ],
        clinicalCorrelate: 'Local anesthetics (e.g., Lidocaine, Bupivacaine) block voltage-gated sodium channels from the intracellular side in their open/inactivated states, abolishing pain nociceptive transmission.'
      },
      {
        title: '3. Repolarization & The Refractory Periods',
        content: 'Depolarization also opens delayed-rectifier voltage-gated potassium channels (Kv). With Na+ channels inactivated and K+ channels open, K+ rushes out of the cell, repolarizing the membrane back to negative values. Because Kv channels close slowly, an afterhyperpolarization occurs where the potential briefly dips toward the K+ Nernst potential (-90 mV). During the Absolute Refractory Period, Na+ channels are locked in their inactivated state and cannot be reopened by any stimulus magnitude.'
      }
    ],
    terminology: [
      {
        term: 'Nernst Equation',
        definition: 'Mathematical formula calculating the membrane potential at which net electrochemical flux for a specific ion is zero: E = (RT/zF) * ln([Ion]_out / [Ion]_in).',
        etymology: 'Named after German physical chemist Walther Nernst'
      },
      {
        term: 'Absolute Refractory Period',
        definition: 'Time interval during which all voltage-gated Na+ channels are either open or inactivated; no second action potential can be elicited regardless of stimulus strength.',
        clinicalSignificance: 'Ensures unidirectional propagation of nerve impulses and prevents tetanic summation in cardiac myocytes.'
      }
    ],
    crossDisciplineLinks: [
      {
        sourceType: 'process',
        sourceName: 'Action Potential Depolarization',
        targetDisciplineId: 'neuroscience',
        targetTopicId: 'synaptic-transmission',
        targetName: 'Voltage-Gated Calcium Channels (Cav2.1/2.2)',
        relationship: 'triggers neurotransmitter exocytosis at axon terminal',
        explanation: 'Arrival of the action potential at the presynaptic terminal depolarizes Cav channels, causing Ca2+ influx that triggers SNARE-mediated synaptic vesicle fusion.'
      },
      {
        sourceType: 'process',
        sourceName: 'Membrane Potential Maintenance',
        targetDisciplineId: 'biochemistry',
        targetTopicId: 'cellular-respiration',
        targetName: 'Mitochondrial ATP Production',
        relationship: 'consumes up to 40% of brain ATP via Na+/K+ ATPase',
        explanation: 'The Na+/K+ ATPase pump relies continuously on ATP hydrolysis to restore ionic gradients after firing.'
      }
    ],
    reviewQuestions: [
      {
        question: 'What is the primary factor responsible for the absolute refractory period in a human neuron?',
        options: [
          'Hyperpolarization caused by delayed K+ channel closing',
          'Inactivation gate (h-gate) closure of voltage-gated Na+ channels',
          'Complete exhaustion of intracellular ATP reserves',
          'Efflux of chloride ions via GABA-A receptors'
        ],
        correctIndex: 1,
        explanation: 'The absolute refractory period is caused by the conformational inactivation of voltage-gated Na+ channels, which cannot reopen until the membrane repolarizes to reset the inactivation gate.',
        cognitiveLevel: 'Application'
      }
    ],
    sources: [
      'Guyton and Hall Textbook of Medical Physiology, 14th Edition',
      'Kandel ER, et al. Principles of Neural Science, 6th Edition'
    ],
    isVerified: true,
    lastUpdated: '2026-10-11'
  },
  {
    id: 'lesson-epigenetics-chromatin',
    disciplineId: 'genetics-genomics',
    subdisciplineId: 'molecular-genetics',
    title: 'Epigenetic Chromatin Remodeling & Gene Regulation',
    subtitle: 'DNA Methylation, Histone Code, and Non-Coding RNA Transcriptional Switches',
    difficulty: 'Advanced',
    estimatedMinutes: 26,
    learningObjectives: [
      'Explain the biochemical mechanism of DNA cytosine methylation by DNMT enzymes and CpG island silencing.',
      'Decode the histone post-translational modification language (acetylation, methylation, phosphorylation).',
      'Describe how pioneer transcription factors and chromatin remodelers (SWI/SNF) establish active enhancers.',
      'Analyze the role of X-chromosome inactivation mediated by Xist non-coding RNA in dosage compensation.'
    ],
    overview: 'Epigenetics refers to heritable changes in gene expression and chromatin state that occur without altering the underlying nucleotide sequence of DNA. Epigenetic mechanisms determine cell identity in multicellular organisms.',
    sections: [
      {
        title: '1. DNA Methylation & CpG Island Dynamics',
        content: 'DNA methylation in humans predominantly occurs on the 5-position of cytosine within CpG dinucleotides (5-methylcytosine). De novo DNA methyltransferases (DNMT3A and DNMT3B) establish new methylation marks, while maintenance methyltransferase (DNMT1) copies methylation patterns during DNA replication by recognizing hemimethylated DNA. High-density CpG islands located within gene promoter regions are normally unmethylated in transcriptionally active genes; hypermethylation of these promoters recruits Methyl-CpG-binding domain proteins (MBDs) and histone deacetylases, causing gene silencing.',
        bulletPoints: [
          'DNMT1 preserves epigenetic memory through cellular mitotic divisions.',
          'TET dioxygenases (TET1-3) iteratively oxidize 5mC to 5hmC, initiating active DNA demethylation.',
          'Hypermethylation of tumor suppressor promoters (e.g., BRCA1, MLH1, CDKN2A) is a hallmark of human neoplasia.'
        ]
      },
      {
        title: '2. The Histone Code & Nucleosome Architecture',
        content: 'Human genomic DNA wraps around an octamer of core histone proteins (two copies each of H2A, H2B, H3, and H4) to form nucleosomes. The N-terminal histone tails protrude from the nucleosome core and undergo extensive covalent modifications. Histone acetyltransferases (HATs) neutralize the positive charge of lysine residues, relaxing chromatin into an open euchromatin conformation accessible to RNA Polymerase II. Conversely, histone deacetylases (HDACs) restore positive charge, condensing chromatin into transcriptionally repressed heterochromatin.',
        bulletPoints: [
          'H3K4me3 (trimethylated lysine 4 on histone H3): Marker of active gene promoters',
          'H3K27me3 (trimethylated lysine 27): Polycomb-mediated gene repression and heterochromatin',
          'H3K9me3 (trimethylated lysine 9): Constitutive heterochromatin and centromeric silencing'
        ]
      }
    ],
    terminology: [
      {
        term: 'CpG Island',
        definition: 'Regions of DNA greater than 200 base pairs with a GC content over 50% and an observed-to-expected CpG ratio greater than 0.6, frequently found near eukaryotic gene promoters.',
        clinicalSignificance: 'Aberrant promoter hypermethylation leads to gene silencing in cancer and genetic diseases.'
      },
      {
        term: 'Xist RNA',
        definition: 'A 17-kilobase non-coding RNA transcribed from the inactive X chromosome that coats the chromosome in cis, recruiting Polycomb complexes to induce chromosome-wide transcriptional silence.',
        clinicalSignificance: 'Ensures dosage compensation between mammalian XX females and XY males.'
      }
    ],
    crossDisciplineLinks: [
      {
        sourceType: 'process',
        sourceName: 'DNA Promoter Methylation',
        targetDisciplineId: 'pathology',
        targetTopicId: 'neoplasia-cancer',
        targetName: 'Tumor Suppressor Silencing',
        relationship: 'mimics genetic mutation by silencing DNA repair enzymes',
        explanation: 'Epigenetic silencing of MLH1 promoter causes mismatch repair deficiency, precipitating Lynch syndrome and microsatellite instability.'
      },
      {
        sourceType: 'molecule',
        sourceName: 'Histone Acetylation (Acetyl-CoA dependent)',
        targetDisciplineId: 'biochemistry',
        targetTopicId: 'metabolic-integration',
        targetName: 'Mitochondrial & Cytosolic Acetyl-CoA',
        relationship: 'acts as direct metabolic sensor for chromatin remodeling',
        explanation: 'Cellular Acetyl-CoA levels fluctuate with dietary energy status, directly governing the rate of HAT-mediated histone acetylation.'
      }
    ],
    reviewQuestions: [
      {
        question: 'Which of the following epigenetic modifications is characteristically associated with active gene transcription at promoter regions?',
        options: [
          'H3K9me3 (Trimethylation of Histone H3 Lysine 9)',
          'H3K4me3 (Trimethylation of Histone H3 Lysine 4)',
          'Hypermethylation of promoter CpG islands',
          'Recruitment of Histone Deacetylase 1 (HDAC1)'
        ],
        correctIndex: 1,
        explanation: 'H3K4me3 is an established hallmark of active transcription initiation, located at promoter transcription start sites and recognized by transcription factors.',
        cognitiveLevel: 'Recall'
      }
    ],
    sources: [
      'Alberts B, et al. Molecular Biology of the Cell, 7th Edition',
      'Strachan T, Read A. Human Molecular Genetics, 5th Edition'
    ],
    isVerified: true,
    lastUpdated: '2026-10-11'
  },
  {
    id: 'lesson-raas-blood-pressure',
    disciplineId: 'endocrinology',
    subdisciplineId: 'adrenal-thyroid',
    title: 'The Renin-Angiotensin-Aldosterone System (RAAS)',
    subtitle: 'Integrated Hemodynamics, Renal Tubule Transport, and Vascular Remodeling',
    difficulty: 'Clinical & Research',
    estimatedMinutes: 24,
    learningObjectives: [
      'Trace the cascade from prorenin cleavage in juxtaglomerular cells to Angiotensin II production.',
      'Explain the enzymatic actions of ACE and ACE2 in balancing vasoconstriction and vasodilation.',
      'Describe Angiotensin II actions on AT1 receptors in vascular smooth muscle and the adrenal cortex.',
      'Analyze Aldosterone-mediated genomic upregulation of ENaC and Na+/K+ ATPase in renal principal cells.'
    ],
    overview: 'The Renin-Angiotensin-Aldosterone System (RAAS) is the primary endocrine axis governing extracellular fluid volume, sodium balance, and systemic arterial blood pressure.',
    sections: [
      {
        title: '1. Juxtaglomerular Apparatus & Renin Secretion',
        content: 'Renin is an aspartyl protease synthesized and stored by granular juxtaglomerular (JG) cells in the afferent arterioles of the renal glomerulus. Renin release is stimulated by: (1) decreased renal perfusion pressure sensed by renal stretch baroreceptors, (2) decreased sodium chloride delivery to the macula densa cells of the thick ascending limb, and (3) renal sympathetic nerve activation via beta-1 adrenergic receptors. Renin cleaves circulating angiotensinogen (synthesized by the liver) to release the decapeptide Angiotensin I.',
        bulletPoints: [
          'Angiotensinogen is a large circulating alpha-2 globulin produced constitutively by the liver.',
          'Macula densa cells sense low luminal Na+ and Cl- via NKCC2 cotransporters, signaling JG cells via prostaglandin E2 (PGE2).',
          'Renin represents the rate-limiting enzyme of the entire systemic cascade.'
        ]
      },
      {
        title: '2. ACE Conversion & Angiotensin II Signaling',
        content: 'Angiotensin-Converting Enzyme (ACE), predominantly expressed on the luminal surface of pulmonary vascular endothelial cells, cleaves two amino acids from Angiotensin I to form the active octapeptide Angiotensin II. Angiotensin II acts on G-protein coupled AT1 receptors, triggering Gq-mediated phospholipase C activation, IP3/DAG generation, and intracellular calcium mobilization. This produces profound arteriolar vasoconstriction, increasing systemic vascular resistance and blood pressure.',
        bulletPoints: [
          'AT1 Receptor: Gq/11 coupled -> Vasoconstriction, aldosterone secretion, thirst stimulation, and cardiac hypertrophy',
          'ACE also degrades bradykinin, an endogenous vasodilator peptide.',
          'Counter-regulatory Axis: ACE2 cleaves Angiotensin II into Angiotensin-(1-7), which acts on Mas receptors to promote vasodilation and anti-fibrotic protection.'
        ],
        clinicalCorrelate: 'ACE inhibitors (e.g., Lisinopril, Enalapril) and ARBs (e.g., Losartan) are frontline pharmacotherapies for hypertension and heart failure, attenuating adverse ventricular remodeling.'
      },
      {
        title: '3. Aldosterone Action in the Late Distal Tubule & Collecting Duct',
        content: 'Angiotensin II directly stimulates the zona glomerulosa of the adrenal cortex to synthesize and secrete Aldosterone. Being a lipophilic steroid, aldosterone diffuses across renal principal cell membranes, binding the cytosolic mineralocorticoid receptor (MR). The ligand-receptor complex translocates to the nucleus to induce transcription of Serum and Glucocorticoid-Regulated Kinase 1 (SGK1), which prevents degradation of epithelial sodium channels (ENaC) on the apical membrane and upregulates basolateral Na+/K+ ATPase pumps, leading to net sodium reabsorption and potassium secretion.'
      }
    ],
    terminology: [
      {
        term: 'Juxtaglomerular Cells',
        definition: 'Specialized smooth muscle cells in the wall of the renal afferent arteriole that synthesize, store, and secrete the enzyme renin.',
        clinicalSignificance: 'Hyperplasia occurs in renal artery stenosis, causing secondary renovascular hypertension.'
      },
      {
        term: 'ENaC (Epithelial Sodium Channel)',
        definition: 'Apical membrane ion channel in renal principal cells responsible for the final fine-tuning of sodium reabsorption under aldosterone regulation.',
        clinicalSignificance: 'Targeted and blocked by potassium-sparing diuretics like amiloride and triamterene.'
      }
    ],
    crossDisciplineLinks: [
      {
        sourceType: 'organ',
        sourceName: 'Renal Juxtaglomerular Apparatus',
        targetDisciplineId: 'structural',
        targetTopicId: 'gross-anatomy',
        targetName: 'Renal Glomerulus & Afferent Arteriole',
        relationship: 'structural site of pressure and sodium sensing',
        explanation: 'The anatomical intimacy between the afferent arteriole and the returning thick ascending limb forms the juxtaglomerular sensor.'
      },
      {
        sourceType: 'hormone',
        sourceName: 'Aldosterone',
        targetDisciplineId: 'physiology',
        targetTopicId: 'organ-physiology',
        targetName: 'Extracellular Fluid Volume & Blood Pressure',
        relationship: 'drives osmotic water reabsorption, elevating preload',
        explanation: 'Sodium reabsorbed via ENaC drives secondary osmotic water reabsorption through aquaporin channels, expanding effective circulating arterial volume.'
      }
    ],
    reviewQuestions: [
      {
        question: 'Which molecular mechanism explains why ACE inhibitor therapy can induce a persistent dry cough in patients?',
        options: [
          'Direct stimulation of pulmonary alpha-1 adrenergic receptors',
          'Impaired breakdown and accumulation of bradykinin and substance P in bronchial mucosa',
          'Hyperkalemia-induced bronchial smooth muscle spastic contractions',
          'Downregulation of surfactant protein B in type II pneumocytes'
        ],
        correctIndex: 1,
        explanation: 'ACE is identical to kininase II, the primary enzyme responsible for degrading bradykinin. Inhibiting ACE leads to bradykinin accumulation in respiratory tissues, stimulating cough reflex pathways.',
        cognitiveLevel: 'Application'
      }
    ],
    sources: [
      'Williams Textbook of Endocrinology, 14th Edition',
      'Harrison\'s Principles of Internal Medicine, 21st Edition'
    ],
    isVerified: true,
    lastUpdated: '2026-10-11'
  },
  {
    id: 'lesson-gut-brain-microbiome',
    disciplineId: 'microbiology-host',
    subdisciplineId: 'human-microbiome',
    title: 'The Human Microbiome and Gut-Brain-Metabolic Axis',
    subtitle: 'Microbial Metabolites, Vagal Afferents, and Neuro-Immune Crosstalk',
    difficulty: 'Advanced',
    estimatedMinutes: 25,
    learningObjectives: [
      'Characterize the dominant bacterial phyla of the human gut (Bacteroidetes, Firmicutes, Actinobacteria).',
      'Explain the fermentation of non-digestible fiber into short-chain fatty acids (acetate, propionate, butyrate).',
      'Trace the bidirectional communication pathways between the enteric nervous system and the CNS via the vagus nerve.',
      'Analyze how gut dysbiosis impairs the intestinal epithelial barrier and triggers systemic metabolic endotoxemia.'
    ],
    overview: 'The human gastrointestinal tract harbors approximately 38 trillion microorganisms encoding over 3 million unique genes. This complex ecosystem functions as an integrated metabolic organ that directly influences human brain function, immune tolerance, and energy homeostasis.',
    sections: [
      {
        title: '1. Microbial Ecology & Metabolic Fermentation',
        content: 'The adult human colon is dominated by obligate anaerobes belonging primarily to the phyla Firmicutes (e.g., Clostridium, Faecalibacterium) and Bacteroidetes (e.g., Bacteroides), alongside Actinobacteria (Bifidobacterium) and Verrucomicrobia (Akkermansia muciniphila). These microbes ferment indigestible complex dietary polysaccharides and resistant starches into Short-Chain Fatty Acids (SCFAs): acetate, propionate, and butyrate. Butyrate serves as the primary energy substrate for colonocytes, while propionate and acetate enter the portal circulation to regulate hepatic gluconeogenesis and lipogenesis.',
        bulletPoints: [
          'Butyrate stimulates histone acetylation (HDAC inhibitor) in regulatory T cells, promoting immune tolerance.',
          'Propionate binds FFAR2/FFAR3 receptors in the portal vein to stimulate intestinal gluconeogenesis.',
          'Acetate crosses the blood-brain barrier to modulate hypothalamic neuronal appetite signaling.'
        ]
      },
      {
        title: '2. The Vagal & Neuroendocrine Communication Channels',
        content: 'The gut communicates with the central nervous system through three converging pathways: (1) direct neural signaling via vagal sensory afferents, (2) endocrine signaling via gut peptides (GLP-1, PYY, CCK, ghrelin) released by enteroendocrine cells in response to microbial metabolites, and (3) immune signaling via cytokine release from lamina propria macrophages. Over 90% of the body’s serotonin (5-hydroxytryptamine) is synthesized in the gut by enterochromaffin cells, heavily influenced by microbial metabolites like short-chain fatty acids and secondary bile acids.',
        bulletPoints: [
          'Vagus nerve sensory fibers express receptors for serotonin, SCFAs, and gut peptides.',
          'Subdiaphragmatic vagotomy in animal models abolishes gut-microbiota induced behavioral changes.',
          'Microbial tryptophan metabolism produces indoles and kynurenine metabolites that cross into the CNS.'
        ],
        clinicalCorrelate: 'Dysbiosis-induced breakdown of the gut mucosal barrier ("leaky gut") allows bacterial lipopolysaccharide (LPS) into systemic circulation, causing metabolic endotoxemia associated with non-alcoholic fatty liver disease and neuroinflammation.'
      }
    ],
    terminology: [
      {
        term: 'Short-Chain Fatty Acids (SCFAs)',
        definition: 'Saturated aliphatic organic acids with 1 to 6 carbon atoms (principally acetate, propionate, and butyrate) produced exclusively by microbial anaerobic fermentation of dietary fiber in the colon.',
        clinicalSignificance: 'Regulate intestinal epithelial integrity, immune tolerance, and insulin sensitivity.'
      },
      {
        term: 'Enterochromaffin Cells',
        definition: 'Specialized neuroendocrine cells of the gastrointestinal epithelium that synthesize, store, and release serotonin (5-HT) in response to luminal chemical and mechanical cues.',
        clinicalSignificance: 'Regulate intestinal motility, secretomotor reflexes, and visceral pain perception.'
      }
    ],
    crossDisciplineLinks: [
      {
        sourceType: 'molecule',
        sourceName: 'Short-Chain Fatty Acids (Butyrate)',
        targetDisciplineId: 'immunology',
        targetTopicId: 'tolerance-autoimmunity',
        targetName: 'FoxP3+ T-Regulatory Cells (Tregs)',
        relationship: 'induces Treg differentiation through HDAC inhibition',
        explanation: 'Butyrate suppresses histone deacetylation at the Foxp3 promoter locus, driving naïve CD4+ T cells into immunosuppressive regulatory T cells.'
      },
      {
        sourceType: 'organ',
        sourceName: 'Vagus Nerve (Cranial Nerve X)',
        targetDisciplineId: 'neuroscience',
        targetTopicId: 'systems-neuroanatomy',
        targetName: 'Nucleus of the Solitary Tract (NTS)',
        relationship: 'transmits gastrointestinal visceral sensory inputs to brainstem',
        explanation: 'Vagal sensory afferents terminate in the medullary NTS, relaying gut microbial signals directly to the hypothalamus, amygdala, and insular cortex.'
      }
    ],
    reviewQuestions: [
      {
        question: 'How do gut microbial short-chain fatty acids promote mucosal immune tolerance in the human colon?',
        options: [
          'By destroying secretory IgA antibodies in the mucosal lumen',
          'By functioning as Histone Deacetylase (HDAC) inhibitors that stabilize FoxP3 expression in T-regulatory cells',
          'By preventing all bacterial fermentation in the colon',
          'By stimulating natural killer (NK) cell degranulation'
        ],
        correctIndex: 1,
        explanation: 'Butyrate and propionate act as pan-HDAC inhibitors; by hyperacetylating the Foxp3 promoter and conserved non-coding sequence elements, they promote stable differentiation of immunosuppressive regulatory T cells.',
        cognitiveLevel: 'Analysis'
      }
    ],
    sources: [
      'Cryan JF, et al. The Microbiota-Gut-Brain Axis. Physiological Reviews, 2019',
      'Nature Reviews Microbiology: The Human Microbiome Project'
    ],
    isVerified: true,
    lastUpdated: '2026-10-11'
  }
];
