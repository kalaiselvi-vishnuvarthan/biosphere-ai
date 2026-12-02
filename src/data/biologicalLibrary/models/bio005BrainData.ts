import type { BiologicalModelEntry, BiologicalStructure } from '../biologicalModelTypes';

export const BRAIN_STRUCTURES: BiologicalStructure[] = [
  {
    id: 'frontal-lobe',
    name: 'Frontal Lobe',
    scientificName: 'Lobus frontalis',
    category: 'Cerebral Lobe',
    description: 'The anterior-most and largest cerebral lobe, extending from the frontal pole to the central sulcus of Rolando. Houses the prefrontal cortex, premotor cortex, and primary motor cortex.',
    function: 'Coordinates voluntary motor execution via corticospinal pyramidal tracts, executive decision-making, working memory, emotional regulation, and expressive speech production (Broca’s area in dominant hemisphere).',
    clinicalNotes: 'Lesions cause frontal lobe syndrome (disinhibition, apathy, impaired executive function). Broca’s aphasia results from inferior frontal gyrus infarction (expressive, non-fluent speech with preserved comprehension).',
    meshName: 'frontal-lobe',
    color: '#06b6d4', // vivid cyan
    explodedOffset: [0.0, 0.45, 0.85],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'parietal-lobe',
    name: 'Parietal Lobe',
    scientificName: 'Lobus parietalis',
    category: 'Cerebral Lobe',
    description: 'Positioned superior-posteriorly, bounded anteriorly by the central sulcus and inferiorly by the lateral fissure. Features the postcentral gyrus hosting the somatosensory homunculus.',
    function: 'Processes conscious somatosensory input (tactile touch, pain, temperature, proprioception) and integrates multimodal spatial attention and visuospatial orientation.',
    clinicalNotes: 'Gerstmann syndrome occurs with dominant angular gyrus lesions (agraphia, acalculia, finger agnosia, left-right disorientation). Non-dominant parietal lesions cause hemispatial sensory neglect.',
    meshName: 'parietal-lobe',
    color: '#3b82f6', // vivid royal blue
    explodedOffset: [0.0, 0.95, -0.1],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'temporal-lobe',
    name: 'Temporal Lobe',
    scientificName: 'Lobus temporalis',
    category: 'Cerebral Lobe',
    description: 'Located inferolaterally beneath the lateral sulcus of Sylvius. Houses the primary auditory cortex (Heschl’s gyri), Wernicke’s receptive language area, and medial limbic structures.',
    function: 'Decodes auditory frequencies, facilitates language comprehension, visual face and object identification (fusiform gyrus), and indexes long-term declarative memory encoding.',
    clinicalNotes: 'Wernicke’s aphasia: lesion in posterior superior temporal gyrus produces fluent, paraphasic speech with profoundly impaired comprehension. Temporal lobe epilepsy is the most common focal refractory epilepsy.',
    meshName: 'temporal-lobe',
    color: '#8b5cf6', // violet
    explodedOffset: [0.95, 0.15, 0.1],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'occipital-lobe',
    name: 'Occipital Lobe',
    scientificName: 'Lobus occipitalis',
    category: 'Cerebral Lobe',
    description: 'The posterior-most cortical lobe resting on the tentorium cerebelli. Features the calcarine fissure surrounded by primary visual cortex (Brodmann area 17 / V1) with line of Gennari.',
    function: 'Primary cortical reception and retinotopic optical processing of visual input (luminance, color, orientation, motion, spatial depth) relayed from lateral geniculate nucleus.',
    clinicalNotes: 'Bilateral posterior cerebral artery infarction causes cortical blindness with preserved pupillary light reflexes (Anton syndrome). Unilateral calcarine infarction causes contralateral homonymous hemianopia with macular sparing.',
    meshName: 'occipital-lobe',
    color: '#ec4899', // pink/magenta
    explodedOffset: [0.0, 0.35, -0.95],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'cerebellum',
    name: 'Cerebellum ("Little Brain")',
    scientificName: 'Cerebellum',
    category: 'Hindbrain Structure',
    description: 'Positioned in the posterior cranial fossa dorsal to the pons and medulla oblongata. Contains over 50% of total brain neurons despite comprising only 10% of total brain volume.',
    function: 'Coordinates the timing and sequencing of voluntary muscle contractions, computes motor error correction via climbing fibers, and preserves postural equilibrium and muscle tone.',
    clinicalNotes: 'Cerebellar hemisphere lesions cause ipsilateral intention tremor, dysmetria, dysdiadochokinesia, and scanning speech. Midline cerebellar vermis damage causes truncal ataxia and gait instability.',
    meshName: 'cerebellum',
    color: '#10b981', // emerald green
    explodedOffset: [0.0, -0.75, -0.75],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'brainstem',
    name: 'Brainstem (Trunk)',
    scientificName: 'Truncus encephali',
    category: 'Brainstem',
    description: 'The vital conduit connecting the diencephalon and cerebral hemispheres with the cervical spinal cord. Composed of the midbrain, pons, and medulla oblongata.',
    function: 'Channels all ascending sensory and descending motor pathways; contains cranial nerve nuclei (CN III–XII) and the reticular activating system (RAS) governing consciousness and vegetative life support.',
    clinicalNotes: 'Brainstem stroke (e.g. basilar artery thrombosis) can trigger "locked-in syndrome" (quadriplegia and aphonia with preserved vertical eye movements and consciousness). Brainstem herniation causes rapid fatal cardiorespiratory arrest.',
    meshName: 'brainstem',
    color: '#f59e0b', // amber
    explodedOffset: [0.0, -1.05, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'midbrain',
    name: 'Midbrain (Mesencephalon)',
    scientificName: 'Mesencephalon',
    category: 'Brainstem',
    description: 'The rostral-most segment of the brainstem traversed by the narrow cerebral aqueduct of Sylvius. Houses the tectum (superior/inferior colliculi), tegmentum, red nuclei, and substantia nigra.',
    function: 'Coordinates visual orienting reflexes (superior colliculus), auditory startle tracking (inferior colliculus), and synthesizes dopamine in substantia nigra pars compacta for basal ganglia motor loops.',
    clinicalNotes: 'Degeneration of dopaminergic neurons in the substantia nigra pars compacta causes Parkinson disease (resting tremor, cogwheel rigidity, bradykinesia, postural instability).',
    meshName: 'midbrain',
    color: '#059669', // dark green
    explodedOffset: [0.0, -0.45, 0.15],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'pons',
    name: 'Pons ("Bridge")',
    scientificName: 'Pons',
    category: 'Brainstem',
    description: 'The bulbous middle section of the brainstem lying between the midbrain and medulla, ventral to the cerebellum. Transverse pontine fibers enter the middle cerebellar peduncles.',
    function: 'Serves as the vital bridge relaying motor impulses from cerebral cortex to contralateral cerebellar hemisphere; contains pneumotaxic and apneustic respiratory rhythmicity centers.',
    clinicalNotes: 'Rapid correction of chronic hyponatremia precipitates Central Pontine Myelinolysis (osmotic demyelination syndrome), causing spastic quadriplegia and pseudobulbar palsy.',
    meshName: 'pons',
    color: '#0d9488', // teal
    explodedOffset: [0.0, -0.75, 0.25],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'medulla-oblongata',
    name: 'Medulla Oblongata',
    scientificName: 'Medulla oblongata',
    category: 'Brainstem',
    description: 'The caudal-most brainstem segment transitioning directly into the cervical spinal cord at the foramen magnum. Features ventral pyramids and lateral olivary nuclei.',
    function: 'Houses primary autonomic reflex centers governing heart rate, blood pressure (vasomotor center), and respiratory rhythm (pre-Bötzinger complex); mediates protective reflexes (vomiting, coughing, swallowing).',
    clinicalNotes: 'Site of pyramidal decussation where ~90% of lateral corticospinal motor fibers cross the midline. Medullary compression in raised ICP triggers Cushing’s triad (hypertension, bradycardia, irregular respiration).',
    meshName: 'medulla-oblongata',
    color: '#0f766e', // deep teal
    explodedOffset: [0.0, -1.15, 0.1],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'corpus-callosum',
    name: 'Corpus Callosum',
    scientificName: 'Corpus callosum',
    category: 'Commissural White Matter',
    description: 'A massive C-shaped white matter commissural tract arching over the lateral ventricles, comprising over 200 million myelinated nerve fibers connecting homologous regions of both cerebral hemispheres.',
    function: 'Enables interhemispheric communication, sensory-motor coordination, and integration of cognitive processing between left and right cerebral hemispheres.',
    clinicalNotes: 'Surgical transection (corpus callosotomy for intractable epilepsy) produces "split-brain syndrome" (alien hand, inability to name objects held in left hand despite recognizing them).',
    meshName: 'corpus-callosum',
    color: '#f8fafc', // bright white matter
    explodedOffset: [0.0, 0.65, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'thalamus',
    name: 'Thalamus',
    scientificName: 'Thalamus',
    category: 'Diencephalon',
    description: 'Large paired ovoid nuclear masses forming the superolateral walls of the third ventricle. Contains over 30 distinct nuclei interconnected with every sector of the cerebral cortex.',
    function: 'Functions as the master sensory relay switchboard and gating station of the brain; filters and gates all conscious sensory pathways (except olfaction) en route to the neocortex; regulates cortical arousal and sleep-wake cycles.',
    clinicalNotes: 'Thalamic stroke involving the posterior ventral nuclei produces Dejerine-Roussy syndrome (central thalamic pain syndrome: intractable, severe contralateral burning pain and hyperalgesia).',
    meshName: 'thalamus',
    color: '#6366f1', // royal indigo sensory relay
    explodedOffset: [0.35, 0.25, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'hypothalamus',
    name: 'Hypothalamus',
    scientificName: 'Hypothalamus',
    category: 'Diencephalon',
    description: 'Positioned ventral to the thalamus, forming the floor and lower walls of the third ventricle. Directly connected to the pituitary gland via the infundibulum (pituitary stalk).',
    function: 'Master controller of autonomic and endocrine homeostasis: regulates body temperature, osmolarity/thirst (ADH), satiety/hunger, circadian rhythms (suprachiasmatic nucleus), and commands the anterior pituitary via hypophyseal portal circulation.',
    clinicalNotes: 'Craniopharyngioma or hypothalamic tumors disrupt temperature regulation, cause diabetes insipidus (deficient vasopressin), and produce endocrine dwarfism or hyperphagic obesity.',
    meshName: 'hypothalamus',
    color: '#ca8a04', // amber yellow
    explodedOffset: [0.0, -0.05, 0.25],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'hippocampus',
    name: 'Hippocampus ("Seahorse")',
    scientificName: 'Hippocampus',
    category: 'Limbic System',
    description: 'A curved, elongated seahorse-shaped cortical structure located within the medial temporal lobe, forming the medial wall of the lateral ventricle’s inferior horn.',
    function: 'Critical for the consolidation of short-term memory into permanent long-term declarative and episodic memory via Long-Term Potentiation (LTP); provides spatial cognitive mapping via place cells.',
    clinicalNotes: 'Bilateral hippocampal sclerosis or surgical resection (as in famous patient H.M.) causes severe permanent anterograde amnesia. The hippocampus is one of the earliest structures targeted in Alzheimer disease neuropathology.',
    meshName: 'hippocampus',
    color: '#f97316', // orange
    explodedOffset: [0.65, 0.05, -0.15],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  },
  {
    id: 'amygdala',
    name: 'Amygdala ("Almond")',
    scientificName: 'Corpus amygdaloideum',
    category: 'Limbic System',
    description: 'An almond-shaped nuclear complex situated deep within the anterior medial temporal lobe, immediately rostral to the hippocampal head and ventral to the lentiform nucleus.',
    function: 'Primary coordinator of emotional salience, threat detection, and fear conditioning; triggers the autonomic fight-or-flight cascade via hypothalamic projections and stamps emotional intensity onto memory consolidation.',
    clinicalNotes: 'Bilateral amygdala destruction (Klüver-Bucy syndrome) results in complete loss of fear, hyperorality, hypersexuality, and visual agnosia. Hyperactivity of the amygdala is strongly linked to PTSD and panic anxiety disorders.',
    meshName: 'amygdala',
    color: '#ea580c', // deep orange
    explodedOffset: [0.55, 0.0, 0.2],
    hierarchyLevel: 'organ',
    oxygenation: 'oxygenated',
    circulationLoop: 'systemic'
  }
];

export const BIO_005_BRAIN_MODEL: BiologicalModelEntry = {
  id: 'BIO-005',
  name: 'Human Brain',
  scientificName: 'Encephalon',
  category: 'Organ',
  status: 'integrated',
  description: 'The master computational organ of the central nervous system, weighing ~1.4 kg and housing ~86 billion neurons interconnected by over 100 trillion synapses. Composed of two cerebral hemispheres, cerebellum, diencephalon, and brainstem.',
  keyStructures: [
    'Frontal Lobe',
    'Parietal Lobe',
    'Temporal Lobe',
    'Occipital Lobe',
    'Cerebellum',
    'Brainstem (Midbrain, Pons, Medulla)',
    'Corpus Callosum',
    'Thalamus & Limbic Core (Hippocampus, Amygdala)'
  ],
  thumbnailUrl: '/models/learning-lab/brain-preview.png',
  assetPath: '/models/learning-lab/brain-segmented-allen.glb',
  fileFormat: 'glb',
  meshCount: 14,
  supportsExplodedView: true,
  supportsSystemOpacity: true,
  supportsHierarchy: true,
  attribution: {
    source: 'Allen Brain Atlas / NIH HuBMAP & NIH 3D Biomedical Library (NIMH 3DPX-021160)',
    creator: 'Allen Institute for Brain Science & NIMH Neuroimaging Core',
    license: 'CC BY 4.0 (Allen Brain Atlas / HuBMAP) & Public Domain U.S. Gov (NIH 3D)',
    licenseUrl: 'https://portal.hubmapconsortium.org/',
    originalUrl: 'https://3d.nih.gov/entries/3DPX-021160',
    downloadUrl: '/models/learning-lab/brain-segmented-allen.glb',
    notes: 'Standalone high-resolution 3D Human Brain featuring 13 segmented anatomical structures (cerebral lobes, cerebellum, brainstem divisions, limbic core) and authentic NIH 3DPX-021160 clinical surface scan.'
  },
  hierarchy: {
    organ: {
      level: 'organ',
      name: 'Human Brain',
      scientificName: 'Encephalon',
      category: 'Organ',
      summary: 'Central computational executive organ of the central nervous system. Weighs 1.3–1.5 kg, receives 15–20% of cardiac output, and consumes 20% of total body oxygen and glucose.',
      keyFeatures: [
        'Dual Cerebral Hemispheres: Convoluted neocortex with 6 cellular layers divided into 4 major lobes',
        'Cerebellum: High-density motor coordination center containing >50 billion neurons (over half of brain total)',
        'Brainstem: Vital life-support axis (midbrain, pons, medulla) governing autonomic cardiopulmonary rhythmicity'
      ],
      physiologicalRole: 'Directs conscious cognition, voluntary locomotion, sensory perception, homeostatic regulation, memory consolidation, and neuroendocrine signaling.',
      highYieldExamNote: 'NEET/Medical Focus: Circle of Willis cerebral arterial anastomoses, primary motor (Brodmann 4) vs primary somatosensory (Brodmann 3,1,2) cortices, decussation of pyramids in medulla.'
    },
    tissue: {
      level: 'tissue',
      name: 'Cerebral Cortex & Neural Tissue',
      scientificName: 'Textus nervosus encephali',
      category: 'Tissue',
      summary: 'Differentiated into outer grey matter (neuronal perikarya, dendrites, unmyelinated axons, and synaptic neuropil) and inner white matter (dense tracts of myelinated projection, commissural, and association axons).',
      keyFeatures: [
        'Neocortex: 6 distinct horizontal laminations (molecular, external granular, external pyramidal, internal granular, internal pyramidal, multiform)',
        'Blood-Brain Barrier (BBB): Brain capillary endothelial tight junctions (claudin-5), continuous basement membrane, and perivascular astrocyte end-feet',
        'Glia-to-Neuron Ratio: ~1:1 overall, with oligodendrocytes providing myelin in white matter and astrocytes regulating ionic homeostasis'
      ],
      physiologicalRole: 'Enables high-fidelity synaptic transmission, long-range action potential propagation, and neurovascular metabolic coupling.',
      highYieldExamNote: 'NEET/Medical Focus: Layer V pyramidal cells give rise to the corticospinal (pyramidal) tract. Astrocyte foot processes express aquaporin-4 (AQP4), targeted in neuromyelitis optica.'
    },
    cell: {
      level: 'cell',
      name: 'Cortical Pyramidal Neuron',
      scientificName: 'Neuron pyramidale corticale',
      category: 'Cell',
      summary: 'The principal excitatory projection neuron of the cerebral cortex, featuring a triangular soma, single long apical dendrite ascending to layer I, multiple basal dendrites, and a descending axon.',
      keyFeatures: [
        'Dendritic Spines: Thousands of micro-protrusions serving as receptive postsynaptic sites for glutamatergic excitatory inputs',
        'Glutamate Neurotransmission: Synthesizes and releases glutamate acting on AMPA, NMDA, and kainate ionotropic receptors',
        'Long-Term Potentiation (LTP): NMDA receptor-mediated Ca2+ influx drives AMPA receptor insertion, establishing synaptic plasticity'
      ],
      physiologicalRole: 'Executes synaptic integration and fires high-frequency action potentials that coordinate cortical computation and voluntary motor output.',
      highYieldExamNote: 'NEET/Medical Focus: Pyramidal cell axons form the Betz cells of motor cortex layer V. Glutamate excitotoxicity caused by ischemic energy failure leads to massive Ca2+ overload and neuronal necrosis.'
    }
  },
  structures: BRAIN_STRUCTURES
};

