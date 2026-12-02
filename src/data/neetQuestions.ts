import type { NEETQuestion } from '../types/neet';

export const NEET_QUESTION_BANK: NEETQuestion[] = [
  // Cell Biology
  {
    id: 'neet-cell-1',
    topicId: 'cell-biology',
    topicTitle: 'Cell Biology & Organelles',
    question: 'Which of the following cellular organelles is semi-autonomous and contains 70S ribosomes?',
    options: [
      { id: 0, text: 'Golgi Apparatus' },
      { id: 1, text: 'Lysosome' },
      { id: 2, text: 'Mitochondrion' },
      { id: 3, text: 'Endoplasmic Reticulum' }
    ],
    correctOptionId: 2,
    explanation: 'Mitochondria (and chloroplasts) are semi-autonomous organelles possessing their own circular double-stranded DNA and 70S prokaryotic-type ribosomes.',
    difficulty: 'Medium'
  },
  {
    id: 'neet-cell-2',
    topicId: 'cell-biology',
    topicTitle: 'Cell Biology & Organelles',
    question: 'The term "Omnis cellula-e-cellula" regarding cell division was formulated by:',
    options: [
      { id: 0, text: 'Theodor Schwann' },
      { id: 1, text: 'Matthias Schleiden' },
      { id: 2, text: 'Rudolf Virchow' },
      { id: 3, text: 'Robert Hooke' }
    ],
    correctOptionId: 2,
    explanation: 'Rudolf Virchow (1855) modified the cell theory by explaining that cells divide and new cells are formed from pre-existing cells (Omnis cellula-e-cellula).',
    difficulty: 'Easy'
  },

  // Biomolecules
  {
    id: 'neet-bio-1',
    topicId: 'biomolecules',
    topicTitle: 'Biomolecules & Enzymes',
    question: 'Which of the following is the most abundant protein in the entire biosphere?',
    options: [
      { id: 0, text: 'Collagen' },
      { id: 1, text: 'RUBISCO' },
      { id: 2, text: 'Hemoglobin' },
      { id: 3, text: 'Keratin' }
    ],
    correctOptionId: 1,
    explanation: 'Ribulose 1,5-bisphosphate carboxylase-oxygenase (RUBISCO) is the most abundant protein in the entire biosphere, while collagen is the most abundant protein in animal bodies.',
    difficulty: 'Easy'
  },
  {
    id: 'neet-bio-2',
    topicId: 'biomolecules',
    topicTitle: 'Biomolecules & Enzymes',
    question: 'In competitive inhibition of enzyme action, which parameter changes?',
    options: [
      { id: 0, text: 'Vmax decreases, Km remains constant' },
      { id: 1, text: 'Km increases, Vmax remains unchanged' },
      { id: 2, text: 'Both Vmax and Km decrease' },
      { id: 3, text: 'Both Vmax and Km increase' }
    ],
    correctOptionId: 1,
    explanation: 'Competitive inhibitors bind to the active site, increasing the apparent Km (lowering substrate affinity), but high substrate concentrations can still reach maximum velocity (Vmax remains unchanged).',
    difficulty: 'Hard'
  },

  // Genetics
  {
    id: 'neet-gen-1',
    topicId: 'genetics',
    topicTitle: 'Genetics & Inheritance',
    question: 'The F2 phenotypic ratio of 1:2:1 in Snapdragon (Antirrhinum majus) flower color is an example of:',
    options: [
      { id: 0, text: 'Complete Dominance' },
      { id: 1, text: 'Incomplete Dominance' },
      { id: 2, text: 'Codominance' },
      { id: 3, text: 'Polygenic Inheritance' }
    ],
    correctOptionId: 1,
    explanation: 'In incomplete dominance, crossing red (RR) and white (rr) flowers produces pink (Rr) F1 hybrids. Selfing F1 produces F2 with 1 Red : 2 Pink : 1 White (1:2:1 phenotypic and genotypic ratio).',
    difficulty: 'Medium'
  },

  // Human Physiology & Circulation
  {
    id: 'neet-phys-1',
    topicId: 'human-physiology',
    topicTitle: 'Human Physiology',
    question: 'The duration of one complete cardiac cycle in a healthy adult human resting at 72 bpm is:',
    options: [
      { id: 0, text: '0.1 seconds' },
      { id: 1, text: '0.3 seconds' },
      { id: 2, text: '0.8 seconds' },
      { id: 3, text: '1.2 seconds' }
    ],
    correctOptionId: 2,
    explanation: 'At 72 beats per minute, the cardiac cycle duration is 60s / 72 = 0.8 seconds (Atrial systole: 0.1s, Ventricular systole: 0.3s, Joint diastole: 0.4s).',
    difficulty: 'Easy'
  },
  {
    id: 'neet-phys-2',
    topicId: 'human-physiology',
    topicTitle: 'Human Physiology',
    question: 'Which hormone triggers the Juxtaglomerular Apparatus (JGA) to release Renin?',
    options: [
      { id: 0, text: 'High blood pressure in glomerulus' },
      { id: 1, text: 'Fall in Glomerular Filtration Rate (GFR)' },
      { id: 2, text: 'Elevated Atrial Natriuretic Factor (ANF)' },
      { id: 3, text: 'High plasma sodium levels' }
    ],
    correctOptionId: 1,
    explanation: 'A fall in glomerular blood flow / GFR activates JG cells to release Renin, which converts angiotensinogen to angiotensin I, initiating the RAAS pathway to restore GFR.',
    difficulty: 'Medium'
  },

  // Human Anatomy
  {
    id: 'neet-anat-1',
    topicId: 'human-anatomy',
    topicTitle: 'Human Anatomy',
    question: 'Which of the following ribs are classified as Floating Ribs in humans?',
    options: [
      { id: 0, text: 'Rib pairs 1 to 7' },
      { id: 1, text: 'Rib pairs 8, 9, and 10' },
      { id: 2, text: 'Rib pairs 11 and 12' },
      { id: 3, text: 'Rib pairs 1 to 5' }
    ],
    correctOptionId: 2,
    explanation: 'Rib pairs 11 and 12 are not attached sternally or to costal cartilage of upper ribs, remaining free anteriorly; hence called floating ribs.',
    difficulty: 'Easy'
  },

  // Reproduction
  {
    id: 'neet-repro-1',
    topicId: 'reproduction',
    topicTitle: 'Reproduction',
    question: 'The rapid surge of which hormone on day 14 of the human menstrual cycle triggers ovulation?',
    options: [
      { id: 0, text: 'Progesterone' },
      { id: 1, text: 'Follicle Stimulating Hormone (FSH)' },
      { id: 2, text: 'Luteinizing Hormone (LH)' },
      { id: 3, text: 'Human Chorionic Gonadotropin (hCG)' }
    ],
    correctOptionId: 2,
    explanation: 'Both LH and FSH attain peak levels in the middle of the cycle (~day 14). Rapid secretion of LH leading to LH surge induces rupture of Graafian follicle and release of secondary oocyte (ovulation).',
    difficulty: 'Medium'
  },

  // Plant Physiology
  {
    id: 'neet-plant-1',
    topicId: 'plant-physiology',
    topicTitle: 'Plant Physiology',
    question: 'In C4 plants, the primary carbon dioxide acceptor in mesophyll cells is:',
    options: [
      { id: 0, text: 'RuBP (Ribulose 1,5-bisphosphate)' },
      { id: 1, text: 'PEP (Phosphoenolpyruvate)' },
      { id: 2, text: 'OAA (Oxaloacetic acid)' },
      { id: 3, text: 'PGA (Phosphoglyceric acid)' }
    ],
    correctOptionId: 1,
    explanation: 'In C4 plants, the primary CO2 acceptor is 3-carbon Phosphoenolpyruvate (PEP) catalyzed by PEP carboxylase in mesophyll cells, forming 4-carbon Oxaloacetic acid (OAA).',
    difficulty: 'Medium'
  },

  // Evolution
  {
    id: 'neet-evo-1',
    topicId: 'evolution',
    topicTitle: 'Evolution',
    question: 'Flippers of Penguins and Dolphins are examples of:',
    options: [
      { id: 0, text: 'Homologous organs showing divergent evolution' },
      { id: 1, text: 'Analogous organs showing convergent evolution' },
      { id: 2, text: 'Vestigial structures' },
      { id: 3, text: 'Atavistic structures' }
    ],
    correctOptionId: 1,
    explanation: 'Flippers of penguins (birds) and dolphins (mammals) have different anatomical origins but perform identical swimming functions due to similar aquatic environments (convergent evolution / analogy).',
    difficulty: 'Easy'
  },

  // Ecology
  {
    id: 'neet-eco-1',
    topicId: 'ecology',
    topicTitle: 'Ecology',
    question: 'Which type of ecological pyramid is ALWAYS upright without exception?',
    options: [
      { id: 0, text: 'Pyramid of Numbers' },
      { id: 1, text: 'Pyramid of Biomass' },
      { id: 2, text: 'Pyramid of Energy' },
      { id: 3, text: 'Pyramid of Volume' }
    ],
    correctOptionId: 2,
    explanation: 'Pyramid of energy is always upright because when energy flows from a particular trophic level to the next, some energy is lost as heat at each step (Lindeman 10% rule).',
    difficulty: 'Easy'
  },

  // Biotechnology
  {
    id: 'neet-bt-1',
    topicId: 'biotechnology',
    topicTitle: 'Biotechnology',
    question: 'Thermostable DNA Polymerase (Taq Polymerase) used in PCR is isolated from:',
    options: [
      { id: 0, text: 'Escherichia coli' },
      { id: 1, text: 'Thermus aquaticus' },
      { id: 2, text: 'Bacillus thuringiensis' },
      { id: 3, text: 'Agrobacterium tumefaciens' }
    ],
    correctOptionId: 1,
    explanation: 'Taq polymerase is isolated from the thermophilic bacterium Thermus aquaticus, remaining active during high temperature denaturation steps (94°C) of PCR.',
    difficulty: 'Easy'
  }
];
