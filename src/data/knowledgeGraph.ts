import type { KnowledgeEntity } from '../types/curriculum';

export const HUMAN_BIOLOGY_KNOWLEDGE_GRAPH: KnowledgeEntity[] = [
  // HORMONE ENTITY: Insulin
  {
    id: 'entity-insulin',
    name: 'Insulin',
    scientificName: 'Human Proinsulin Gene Product (INS)',
    entityType: 'hormone',
    primaryDisciplineId: 'endocrinology',
    summary: 'Anabolic peptide hormone synthesized by pancreatic beta cells that regulates systemic glucose, lipid, and protein metabolism.',
    mechanisms: [
      'Synthesized as preproinsulin in pancreatic beta cell rough ER, cleaved to proinsulin, and packaged into secretase vesicles with C-peptide.',
      'Released via ATP-sensitive K+ channel closure, membrane depolarization, and Cav channel calcium influx.',
      'Binds the tetrameric Insulin Receptor Tyrosine Kinase (IR), triggering autophosphorylation of beta subunits.',
      'Recruits Insulin Receptor Substrates (IRS-1/2), activating the Phosphatidylinositol 3-Kinase (PI3K) / Akt (PKB) cascade.',
      'Phosphorylates AS160 (TBC1D4), releasing Rab GTPase inhibition and inducing GLUT4 glucose transporter vesicle translocation to plasma membrane in skeletal muscle and adipocytes.',
      'Dephosphorylates Glycogen Synthase Kinase-3 (GSK3), activating glycogen synthase and stimulating hepatic glycogenesis.',
      'Inhibits Hormone-Sensitive Lipase (HSL), suppressing lipolysis while activating Lipoprotein Lipase (LPL) to promote triglyceride storage.'
    ],
    connections: [
      { targetId: 'entity-pancreas-islet', targetName: 'Pancreatic Islets of Langerhans (Beta Cells)', targetType: 'organ', disciplineId: 'structural', relationship: 'synthesized and secreted by' },
      { targetId: 'entity-insulin-receptor', targetName: 'Insulin Receptor (INSR / RTK)', targetType: 'protein', disciplineId: 'molecular-cellular', relationship: 'binds and autophosphorylates' },
      { targetId: 'entity-glut4', targetName: 'Glucose Transporter 4 (GLUT4)', targetType: 'protein', disciplineId: 'physiology', relationship: 'stimulates plasma membrane translocation of' },
      { targetId: 'entity-glycogen-synthesis', targetName: 'Hepatic Glycogen Synthesis', targetType: 'pathway', disciplineId: 'biochemistry', relationship: 'allosterically activates via PP1' },
      { targetId: 'entity-type2-diabetes', targetName: 'Type 2 Diabetes Mellitus & Insulin Resistance', targetType: 'disease', disciplineId: 'pathology', relationship: 'impaired signaling causes' }
    ],
    sources: ['Goodman & Gilman’s The Pharmacological Basis of Therapeutics, 14th Ed', 'NCBI Gene: INS (Homo sapiens)'],
    verified: true
  },

  // GENE ENTITY: TP53
  {
    id: 'entity-tp53',
    name: 'TP53 (Tumor Protein p53)',
    scientificName: 'Cellular Tumor Antigen p53 (Guardian of the Genome)',
    entityType: 'gene',
    primaryDisciplineId: 'genetics-genomics',
    summary: 'Master tumor suppressor gene encoding a sequence-specific transcription factor that orchestrates DNA repair, cell cycle arrest, senescence, and apoptosis.',
    mechanisms: [
      'Located on chromosome 17p13.1, encoding a 393-amino acid homotetrameric nuclear transcription factor.',
      'In unstressed cells, maintained at basal low levels via rapid ubiquitin-mediated proteasomal degradation by the E3 ligase MDM2.',
      'DNA double-strand breaks activate sensor kinases ATM and ATR, which phosphorylate p53 (Ser15/Ser20), disrupting MDM2 binding.',
      'Stabilized p53 binds p53 response elements (p53RE), upregulating CDKN1A (p21/CIP1), which inhibits Cyclin E-CDK2 and Cyclin D-CDK4 complexes to enforce G1/S cell cycle arrest.',
      'In cases of irreparable DNA damage, p53 transactivates pro-apoptotic BH3-only genes (BAX, PUMA, NOXA) while repressing BCL2, triggering mitochondrial outer membrane permeabilization (MOMP).'
    ],
    connections: [
      { targetId: 'entity-cdkn1a', targetName: 'Cyclin-Dependent Kinase Inhibitor 1A (p21)', targetType: 'protein', disciplineId: 'molecular-cellular', relationship: 'transactivates to cause G1 arrest' },
      { targetId: 'entity-apoptosis-intrinsic', targetName: 'Mitochondrial Apoptosis (MOMP)', targetType: 'process', disciplineId: 'molecular-cellular', relationship: 'induces via BAX/PUMA transactivation' },
      { targetId: 'entity-li-fraumeni', targetName: 'Li-Fraumeni Syndrome', targetType: 'disease', disciplineId: 'genetics-genomics', relationship: 'germline heterozygous mutations cause' },
      { targetId: 'entity-carcinogenesis', targetName: 'Somatic Malignant Transformation', targetType: 'disease', disciplineId: 'pathology', relationship: 'mutated or deleted in >50% of human cancers' }
    ],
    sources: ['Nature Reviews Cancer: 40 Years of p53 Research', 'Vogelstein B, et al. Surfing the p53 network. Nature 2000'],
    verified: true
  },

  // NEURON ENTITY: Cortical Pyramidal Neuron
  {
    id: 'entity-pyramidal-neuron',
    name: 'Cortical Pyramidal Neuron',
    scientificName: 'Layer V Projection Pyramidal Cell',
    entityType: 'neuron',
    primaryDisciplineId: 'neuroscience',
    summary: 'Primary excitatory projection neuron of the human cerebral cortex, crucial for conscious motor planning, executive cognition, and associative learning.',
    mechanisms: [
      'Characterized by a conical soma, a long apical dendrite ascending toward cortical Layer I, and extensive basal dendritic tufts with high dendritic spine density.',
      'Synthesizes and packages the excitatory neurotransmitter L-Glutamate into synaptic vesicles via vesicular glutamate transporters (VGLUT1).',
      'Integrates thousands of incoming EPSPs and IPSPs across its dendritic arbor, generating all-or-none action potentials at the axon initial segment (AIS) packed with Nav1.6 channels.',
      'Undergoes NMDAR-dependent Long-Term Potentiation (LTP) through calcium influx and CaMKII-mediated AMPA receptor insertion into postsynaptic densities.'
    ],
    connections: [
      { targetId: 'entity-cortex-cerebral', targetName: 'Human Cerebral Cortex (Layers III & V)', targetType: 'organ', disciplineId: 'structural', relationship: 'anatomically located in' },
      { targetId: 'entity-glutamate', targetName: 'Glutamate & NMDA/AMPA Receptors', targetType: 'molecule', disciplineId: 'molecular-cellular', relationship: 'releases as primary neurotransmitter' },
      { targetId: 'entity-synaptic-plasticity', targetName: 'Long-Term Potentiation (LTP)', targetType: 'process', disciplineId: 'neuroscience', relationship: 'molecular substrate for cortical memory' },
      { targetId: 'entity-corticospinal-tract', targetName: 'Corticospinal Motor Tract (Upper Motor Neurons)', targetType: 'structure', disciplineId: 'physiology', relationship: 'projects axon to spinal cord motor neurons' }
    ],
    sources: ['Kandel ER, et al. Principles of Neural Science, 6th Ed', 'Cajal SR. Histology of the Nervous System'],
    verified: true
  },

  // ORGAN ENTITY: Human Liver
  {
    id: 'entity-human-liver',
    name: 'Human Liver',
    scientificName: 'Hepar (Lobular Architecture)',
    entityType: 'organ',
    primaryDisciplineId: 'structural',
    summary: 'The largest metabolic and endocrine viscera in the human body, performing carbohydrate/lipid/protein metabolism, xenobiotic detoxification, and bile production.',
    mechanisms: [
      'Dual vascular supply: 75-80% portal venous blood (nutrient-rich, venous drainage from gut) and 20-25% hepatic arterial blood (oxygenated).',
      'Structural unit is the hepatic lobule with central veins and peripheral portal triads (portal venule, hepatic arteriole, bile ductule).',
      'Hepatocytes synthesize plasma proteins (albumin, clotting factors I/II/V/VII/IX/X/XI, transferrin, ceruloplasmin).',
      'Converts toxic ammonia to urea via the multi-compartment mitochondrial and cytosolic urea cycle.',
      'Performs Phase I functionalization (Cytochrome P450 enzymes) and Phase II conjugation (glucuronidation, sulfation, glutathione conjugation) of xenobiotics and endogenous metabolites.'
    ],
    connections: [
      { targetId: 'entity-urea-cycle', targetName: 'Hepatic Urea Cycle', targetType: 'pathway', disciplineId: 'biochemistry', relationship: 'exclusive anatomical site of ammonia detoxification' },
      { targetId: 'entity-clotting-factors', targetName: 'Hemostatic Coagulation Factors', targetType: 'protein', disciplineId: 'hematology-cardiovascular', relationship: 'synthesizes Vitamin K-dependent factors' },
      { targetId: 'entity-bile-acids', targetName: 'Primary Bile Acid Synthesis (Cholic/Chenodeoxycholic)', targetType: 'molecule', disciplineId: 'nutrition-metabolic', relationship: 'secretes into biliary tree for dietary fat emulsification' },
      { targetId: 'entity-cirrhosis', targetName: 'Hepatic Cirrhosis & Portal Hypertension', targetType: 'disease', disciplineId: 'pathology', relationship: 'stellate cell myofibroblast activation causes fibrosis' }
    ],
    sources: ['Robbins & Cotran Pathologic Basis of Disease, 10th Ed', 'Gray’s Anatomy, 42nd Ed'],
    verified: true
  },

  // NUTRIENT ENTITY: Vitamin B12 (Cobalamin)
  {
    id: 'entity-vitamin-b12',
    name: 'Vitamin B12 (Cobalamin)',
    scientificName: 'Cyanocobalamin / Methylcobalamin / Adenosylcobalamin',
    entityType: 'nutrient',
    primaryDisciplineId: 'nutrition-metabolic',
    summary: 'Essential water-soluble cobalt-containing micronutrient required for DNA synthesis, erythropoiesis, and myelin sheath maintenance.',
    mechanisms: [
      'Ingested bound to dietary animal proteins; cleaved by gastric pepsin and bound by haptocorrin (R-protein) in stomach acid.',
      'Pancreatic proteases cleave haptocorrin in the duodenum; free cobalamin binds Intrinsic Factor (IF) secreted by gastric parietal cells.',
      'The IF-B12 complex resists digestion and binds Cubilin-Amnionless receptors in the terminal ileum, entering enterocytes via receptor-mediated endocytosis.',
      'Absorbed into portal blood bound to Transcobalamin II (TC-II) and stored in large amounts in hepatocytes (sufficient for 3-5 years).',
      'Acts as coenzyme for: (1) Methionine synthase (remethylates homocysteine to methionine alongside 5-MTHF), and (2) Methylmalonyl-CoA mutase (converts methylmalonyl-CoA to succinyl-CoA for myelin fatty acid stability).'
    ],
    connections: [
      { targetId: 'entity-parietal-cells', targetName: 'Gastric Parietal Cells & Intrinsic Factor', targetType: 'cell', disciplineId: 'structural', relationship: 'requires intrinsic factor for ileal absorption' },
      { targetId: 'entity-erythropoiesis', targetName: 'DNA Synthesis in Hematopoietic Stem Cells', targetType: 'process', disciplineId: 'hematology-cardiovascular', relationship: 'essential cofactor; deficiency causes megaloblastic anemia' },
      { targetId: 'entity-myelin-maintenance', targetName: 'Myelin Sheath Oligodendrocyte Biology', targetType: 'cell', disciplineId: 'neuroscience', relationship: 'deficiency causes subacute combined degeneration of the spinal cord' },
      { targetId: 'entity-pernicious-anemia', targetName: 'Pernicious Anemia (Anti-IF Autoantibodies)', targetType: 'disease', disciplineId: 'immunology', relationship: 'autoimmune attack against parietal cells abolishes B12 uptake' }
    ],
    sources: ['Modern Nutrition in Health and Disease, 11th Ed', 'Stipanuk MH. Biochemical, Physiological, and Molecular Aspects of Human Nutrition'],
    verified: true
  },

  // PATHWAY ENTITY: Renin-Angiotensin-Aldosterone Cascade
  {
    id: 'entity-raas-pathway',
    name: 'RAAS Hemodynamic Feedback Loop',
    scientificName: 'Systemic Neuro-Humoral Volume & Pressure Loop',
    entityType: 'pathway',
    primaryDisciplineId: 'physiology',
    summary: 'Endocrine and hemodynamic circuit regulating arterial pressure, renal glomerular filtration rate, and body sodium-water balance.',
    mechanisms: [
      'Renin released from renal juxtaglomerular cells cleaves circulating Angiotensinogen into Angiotensin I.',
      'Angiotensin-Converting Enzyme (ACE) on pulmonary and renal endothelium converts Ang I to Angiotensin II.',
      'Angiotensin II stimulates vascular AT1 receptors (vasoconstriction), hypothalamic thirst centers, and adrenal cortex aldosterone synthesis.',
      'Aldosterone upregulates ENaC and Na+/K+ pumps in the late distal convoluted tubule and cortical collecting duct, promoting sodium-water retention.',
      'Elevated arterial blood pressure and sodium delivery feed back negatively to suppress renal renin exocytosis.'
    ],
    connections: [
      { targetId: 'entity-adrenal-gland', targetName: 'Adrenal Cortex (Zona Glomerulosa)', targetType: 'organ', disciplineId: 'endocrinology', relationship: 'stimulated by Ang II to synthesize aldosterone' },
      { targetId: 'entity-nephron-collecting-duct', targetName: 'Cortical Collecting Duct Principal Cells', targetType: 'cell', disciplineId: 'structural', relationship: 'target site of aldosterone sodium reabsorption' },
      { targetId: 'entity-hypertension', targetName: 'Essential & Renovascular Hypertension', targetType: 'disease', disciplineId: 'pathology', relationship: 'chronic hyperactivation drives sustained vascular remodeling' }
    ],
    sources: ['Guyton and Hall Textbook of Medical Physiology, 14th Ed'],
    verified: true
  }
];
