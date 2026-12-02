import type { BiologicalModelEntry, BiologicalStructure } from '../biologicalModelTypes';

export const NEURON_STRUCTURES: BiologicalStructure[] = [
  {
    id: 'dendrites',
    name: 'Dendrites',
    scientificName: 'Dendritae',
    category: 'Neuronal Process',
    description: 'Highly branched, tapering cytoplasmic extensions that radiate from the cell body (soma) and form the primary receptive field of the neuron.',
    function: 'Receive incoming electrochemical signals (post-synaptic potentials) from presynaptic neurons via dendritic spines and propagate graded potentials toward the soma.',
    clinicalNotes: 'Dendritic spine loss is a hallmark of neurodegenerative diseases such as Alzheimer disease (amyloid-β plaques) and is correlated with cognitive decline and memory impairment.',
    meshName: 'dendrites',
    color: '#a78bfa', // soft violet
    explodedOffset: [-1.2, 0.8, 0.3],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'soma',
    name: 'Soma (Cell Body)',
    scientificName: 'Perikaryon',
    category: 'Neuronal Body',
    description: 'The metabolic center of the neuron containing the nucleus, rough endoplasmic reticulum (Nissl bodies), Golgi apparatus, and abundant mitochondria.',
    function: 'Integrates excitatory (EPSP) and inhibitory (IPSP) post-synaptic potentials and maintains biosynthetic activity for neurotransmitter precursors, receptors, and structural proteins.',
    clinicalNotes: 'Nissl bodies (rough ER) are prominent in motor neurons and undergo chromatolysis (dissolution) following axonal injury, a key diagnostic indicator in neuropathology.',
    meshName: 'soma',
    color: '#c084fc', // bright violet
    explodedOffset: [-0.6, 0.0, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'nucleus',
    name: 'Nucleus',
    scientificName: 'Nucleus neuronalis',
    category: 'Organelle',
    description: 'A large, centrally positioned, euchromatic nucleus with a prominent nucleolus, reflecting the high transcriptional activity required for neuronal maintenance.',
    function: 'Houses genomic DNA and directs transcription of mRNAs encoding ion channels, neurotransmitter enzymes, synaptic vesicle proteins, and cytoskeletal elements.',
    clinicalNotes: 'Accumulation of intranuclear inclusions (e.g., polyglutamine aggregates in Huntington disease) disrupts transcriptional regulation and triggers neuronal apoptosis.',
    meshName: 'nucleus',
    color: '#4c1d95', // deep indigo
    explodedOffset: [-0.3, -0.4, 0.2],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'axon-hillock',
    name: 'Axon Hillock',
    scientificName: 'Colliculus axonis',
    category: 'Integration Zone',
    description: 'The cone-shaped junction between the soma and axon, containing the highest density of voltage-gated Na⁺ channels in the neuron.',
    function: 'Functions as the trigger zone (initial segment) where the summated post-synaptic potentials reach threshold (~-55 mV) to initiate an all-or-none action potential.',
    clinicalNotes: 'The axon initial segment is a critical site for action potential generation. Disruption of its ankyrin-G scaffold is implicated in epilepsy and bipolar disorder.',
    meshName: 'axon-hillock',
    color: '#7c3aed', // vivid purple
    explodedOffset: [0.1, -0.3, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'axon',
    name: 'Axon',
    scientificName: 'Neurites / Axon',
    category: 'Neuronal Process',
    description: 'A single, long cylindrical projection extending from the axon hillock that conducts action potentials unidirectionally toward the synaptic terminals.',
    function: 'Propagates action potentials via saltatory conduction (in myelinated axons) at velocities up to 120 m/s. Transports organelles and vesicles via anterograde (kinesin) and retrograde (dynein) axonal transport.',
    clinicalNotes: 'Wallerian degeneration occurs distal to axonal transection. Axonal transport deficits are central to amyotrophic lateral sclerosis (ALS) and Charcot-Marie-Tooth disease.',
    meshName: 'axon',
    color: '#8b5cf6', // medium violet
    explodedOffset: [0.5, -0.1, 0.0],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'myelin-sheath',
    name: 'Myelin Sheath',
    scientificName: 'Vagina myelini',
    category: 'Glial Structure',
    description: 'Concentric lipid-rich membrane wrappings formed by oligodendrocytes (CNS) or Schwann cells (PNS) that electrically insulate axonal internodes.',
    function: 'Increases membrane resistance and decreases capacitance, enabling high-speed saltatory conduction by confining ion flux to the Nodes of Ranvier.',
    clinicalNotes: 'Demyelination is the pathological hallmark of Multiple Sclerosis (autoimmune CNS) and Guillain-Barré Syndrome (autoimmune PNS), causing conduction block and neurological deficits.',
    meshName: 'myelin-sheath',
    color: '#fbbf24', // gold/yellow for myelin
    explodedOffset: [0.7, 0.5, 0.3],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'nodes-of-ranvier',
    name: 'Nodes of Ranvier',
    scientificName: 'Nodi Ranvieri',
    category: 'Axonal Gap',
    description: 'Periodic 1 μm gaps in the myelin sheath where the axolemma is exposed and densely packed with voltage-gated Na⁺ channels.',
    function: 'Enable saltatory conduction by allowing regeneration of action potentials at each node, dramatically increasing conduction velocity while minimizing metabolic cost.',
    clinicalNotes: 'Anti-neurofascin and anti-contactin antibodies target nodal proteins in autoimmune neuropathies (CIDP), disrupting nodal architecture and causing conduction failure.',
    meshName: 'nodes-of-ranvier',
    color: '#f97316', // orange for exposed gaps
    explodedOffset: [0.9, 0.2, -0.3],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'axon-terminals',
    name: 'Axon Terminals',
    scientificName: 'Terminationes axonum',
    category: 'Synaptic Structure',
    description: 'The distal branching arborization of the axon that forms presynaptic boutons at synaptic junctions with target neurons, muscles, or glands.',
    function: 'House synaptic vesicles loaded with neurotransmitters (e.g., acetylcholine, glutamate, GABA). Action potential arrival triggers Ca²⁺-dependent exocytosis via SNARE complex fusion.',
    clinicalNotes: 'Botulinum toxin (Clostridium botulinum) cleaves SNARE proteins at the neuromuscular junction, preventing acetylcholine release and causing flaccid paralysis.',
    meshName: 'axon-terminals',
    color: '#06b6d4', // cyan for terminals
    explodedOffset: [1.3, -0.5, 0.2],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  },
  {
    id: 'synaptic-boutons',
    name: 'Synaptic Boutons',
    scientificName: 'Boutons synaptiques',
    category: 'Synaptic Structure',
    description: 'Enlarged presynaptic terminal specializations containing clusters of synaptic vesicles, active zones, and mitochondria at the synaptic cleft interface.',
    function: 'Mediate neurotransmitter release into the 20–40 nm synaptic cleft. Vesicle docking, priming, and Ca²⁺-triggered fusion occur at the active zone presynaptic membrane.',
    clinicalNotes: 'Lambert-Eaton Myasthenic Syndrome involves autoantibodies against presynaptic P/Q-type voltage-gated Ca²⁺ channels, reducing vesicle exocytosis and causing proximal weakness.',
    meshName: 'synaptic-boutons',
    color: '#14b8a6', // teal for boutons
    explodedOffset: [1.5, -0.8, -0.2],
    hierarchyLevel: 'organ',
    oxygenation: 'not_applicable',
    circulationLoop: 'general'
  }
];

export const BIO_002_NEURON_MODEL: BiologicalModelEntry = {
  id: 'BIO-002',
  name: 'Neuron',
  scientificName: 'Neuron multipolare',
  category: 'Cell',
  status: 'integrated',
  description: 'An electrically excitable multipolar nerve cell specialized for receiving, processing, and propagating electro-chemical action potentials across dendritic and axonal networks. Features independently selectable dendrites, soma, nucleus, axon, myelin sheath, nodes of Ranvier, and synaptic terminals.',
  keyStructures: [
    'Dendrites',
    'Soma (Cell Body)',
    'Nucleus',
    'Axon Hillock',
    'Axon',
    'Myelin Sheath',
    'Nodes of Ranvier',
    'Axon Terminals',
    'Synaptic Boutons'
  ],
  thumbnailUrl: '/models/learning-lab/neuron-nih3d.glb',
  assetPath: '/models/learning-lab/neuron-nih3d.glb',
  fileFormat: 'glb',
  meshCount: 9,
  supportsExplodedView: true,
  supportsSystemOpacity: true,
  supportsHierarchy: true,
  attribution: {
    source: 'NIH 3D Model Catalog / 3DPX-015796',
    creator: 'National Institutes of Health (NIH) / NINDS',
    license: 'Public Domain / Open Scientific Education (U.S. Federal Government Work)',
    licenseUrl: 'https://3d.nih.gov/faqs',
    originalUrl: 'https://3d.nih.gov/entries/3DPX-015796?version=2',
    downloadUrl: '/models/learning-lab/neuron-nih3d.glb',
    notes: 'Authentic multipolar neuron with dendritic arbor, soma, axon hillock, myelinated internodes, and synaptic terminals. Rendered with procedural geometry for educational clarity.'
  },
  hierarchy: {
    organ: {
      level: 'organ',
      name: 'Nervous System Neuron',
      scientificName: 'Neuron multipolare',
      category: 'Cell',
      summary: 'The fundamental functional unit of the nervous system. The human brain contains ~86 billion neurons forming an estimated 100 trillion synaptic connections.',
      keyFeatures: [
        'Multipolar architecture: multiple dendrites + single axon for unidirectional signal flow',
        'Resting membrane potential: -70 mV maintained by Na⁺/K⁺-ATPase pump (3 Na⁺ out, 2 K⁺ in)',
        'Action potential: All-or-none depolarization (+30 mV) propagated via voltage-gated Na⁺ channels'
      ],
      physiologicalRole: 'Receives, integrates, and transmits electrochemical signals enabling sensory perception, motor control, cognition, memory, and autonomic regulation.',
      highYieldExamNote: 'NEET/Medical Focus: Saltatory conduction in myelinated fibers (120 m/s) vs continuous conduction in unmyelinated fibers (0.5–2 m/s). Refractory periods: absolute (Na⁺ channel inactivation) and relative (K⁺ channel open).'
    },
    tissue: {
      level: 'tissue',
      name: 'Nervous Tissue',
      scientificName: 'Textus nervosus',
      category: 'Tissue',
      summary: 'Composed of neurons (signal conduction) and glial cells (support, insulation, nutrition). Glial cells outnumber neurons and include astrocytes, oligodendrocytes, microglia, and Schwann cells.',
      keyFeatures: [
        'Astrocytes: Form the blood-brain barrier, regulate K⁺ and glutamate in extracellular fluid',
        'Oligodendrocytes (CNS): Each cell myelinates up to 50 axonal segments',
        'Schwann cells (PNS): Each cell myelinates one internode of a single axon'
      ],
      physiologicalRole: 'Provides the structural, metabolic, and immunological support network for neuronal signaling. Maintains ionic homeostasis and participates in synaptic modulation.',
      highYieldExamNote: 'NEET/Medical Focus: Microglia are the resident macrophages of the CNS (mesoderm origin). Multiple Sclerosis = CNS demyelination (oligodendrocyte loss); Guillain-Barré = PNS demyelination (Schwann cell attack).'
    },
    cell: {
      level: 'cell',
      name: 'Multipolar Neuron',
      scientificName: 'Neuron multipolare',
      category: 'Cell',
      summary: 'The most common neuronal type in the CNS. Features multiple dendrites radiating from a large soma and a single axon. Examples include motor neurons, pyramidal cells, and Purkinje cells.',
      keyFeatures: [
        'Large euchromatic nucleus with prominent nucleolus reflecting high transcriptional activity',
        'Nissl bodies (rough ER): Extensive for protein synthesis of ion channels and neurotransmitter enzymes',
        'Axon hillock: Trigger zone with highest density of voltage-gated Na⁺ channels'
      ],
      physiologicalRole: 'Integrates thousands of synaptic inputs at the soma and axon hillock, generates action potentials, and releases neurotransmitters at synaptic terminals to communicate with post-synaptic targets.',
      highYieldExamNote: 'NEET/Medical Focus: Neuronal classification by polarity: Unipolar (dorsal root ganglion sensory), Bipolar (retina, olfactory), Multipolar (motor neurons, interneurons). Neurons are post-mitotic (cannot divide after differentiation).'
    }
  },
  structures: NEURON_STRUCTURES
};
