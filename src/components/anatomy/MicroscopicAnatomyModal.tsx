import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Info,
  Microscope,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';

export interface MicroscopicSpecimen {
  id: string;
  name: string;
  organ: string;
  system: string;
  stain: string;
  magnifications: string[];
  description: string;
  layersAndCells: {
    name: string;
    description: string;
    function: string;
    neetFact: string;
    color: string;
  }[];
  physiologicalSummary: string;
  neetHighYield: string[];
}

export const MICROSCOPIC_DATA: MicroscopicSpecimen[] = [
  {
    id: 'ovary-follicle',
    name: 'Mature Graafian Follicle & Oogenesis',
    organ: 'Ovary',
    system: 'reproductive',
    stain: 'Hematoxylin & Eosin (H&E)',
    magnifications: ['100x', '400x', '1000x'],
    description: 'Pre-ovulatory dominant ovarian follicle demonstrating the secondary oocyte surrounded by stratified granulosa cells, theca layers, and the large fluid-filled follicular antrum.',
    layersAndCells: [
      {
        name: 'Secondary Oocyte',
        description: 'Large female gamete arrested in Metaphase II of Meiosis II, ready for ovulation.',
        function: 'Carries maternal haploid genome (23 chromosomes); completes meiosis II only upon sperm entry.',
        neetFact: 'Arrested in Metaphase II until fertilization by a sperm triggers release of the second polar body.',
        color: '#f43f5e'
      },
      {
        name: 'Zona Pellucida',
        description: 'Translucent, non-cellular glycoprotein coat (ZP1, ZP2, ZP3, ZP4) secreted by oocyte and granulosa cells.',
        function: 'Sperm receptor (ZP3 binds sperm head) and triggers the acrosome reaction; prevents polyspermy.',
        neetFact: 'Blocks polyspermy through cortical granule exocytosis and enzymatic cleavage of ZP2 (zona hardening).',
        color: '#ec4899'
      },
      {
        name: 'Corona Radiata',
        description: 'Innermost layer of radially arranged cumulus granulosa cells attached directly to the zona pellucida.',
        function: 'Supplies vital amino acids and nutrients to the oocyte through cytoplasmic gap junction projections.',
        neetFact: 'Remains with the ovulated oocyte as it travels through the fallopian tube ampulla.',
        color: '#d946ef'
      },
      {
        name: 'Follicular Antrum',
        description: 'Crescent-shaped central cavity filled with liquor folliculi rich in estrogens, progesterone, and growth factors.',
        function: 'Hydrostatic expansion of follicular fluid drives rupture of the ovarian cortex during ovulation.',
        neetFact: 'Liquor folliculi contains extremely high concentrations of 17β-estradiol secreted by granulosa cells.',
        color: '#06b6d4'
      },
      {
        name: 'Theca Interna & Theca Externa',
        description: 'Concentric vascularized stromal layers encapsulating the follicle outside the basement membrane.',
        function: 'Theca interna possesses LH receptors to synthesize androgens; theca externa contains contractile smooth muscle.',
        neetFact: 'Two-Cell Two-Gonadotropin Model: LH stimulates theca interna to produce androgens; FSH stimulates granulosa cells to aromatize androgens into estrogens.',
        color: '#f59e0b'
      }
    ],
    physiologicalSummary: 'Ovarian folliculogenesis is driven by pituitary gonadotropins (FSH & LH). The LH surge induces resumption of meiosis, follicular rupture, extrusion of the secondary oocyte-cumulus complex into the pelvic cavity, and luteinization of residual theca/granulosa cells into the corpus luteum.',
    neetHighYield: [
      'Primary oocytes are formed during fetal life and remain arrested in Prophase I (diplotene stage) until puberty.',
      'Ovulation occurs under the influence of the LH surge, releasing a secondary oocyte arrested in Metaphase II.',
      'The corpus luteum secretes high amounts of Progesterone essential for maintenance of the endometrium for pregnancy.'
    ]
  },
  {
    id: 'uterus-endometrium',
    name: 'Endometrium & Myometrium Micro-Architecture',
    organ: 'Uterus',
    system: 'reproductive',
    stain: 'Masson’s Trichrome & H&E',
    magnifications: ['100x', '400x', '1000x'],
    description: 'Full-thickness histological section of the uterine wall displaying the functional and basal mucosal zones, uterine tubular glands, coiled spiral arteries, and intersecting myometrial smooth muscle bundles.',
    layersAndCells: [
      {
        name: 'Stratum Functionalis',
        description: 'Superficial temporary mucosal layer composed of simple columnar ciliated/secretory cells and vascular stroma.',
        function: 'Site of blastocyst implantation and maternal placental contribution; undergoes cyclic proliferation and shedding.',
        neetFact: 'Shed cyclically during menstruation due to withdrawal of progesterone and spasmodic constriction of spiral arteries.',
        color: '#f43f5e'
      },
      {
        name: 'Stratum Basalis',
        description: 'Permanent deep mucosal layer preserved during menstruation; supplied by straight basal arteries.',
        function: 'Provides stem cells and gland remnants that regenerate the entire stratum functionalis during the proliferative phase.',
        neetFact: 'Unaffected by progesterone withdrawal; persists throughout the menstrual cycle to rebuild the lining.',
        color: '#8b5cf6'
      },
      {
        name: 'Uterine Glands',
        description: 'Simple tubular invaginations extending from the surface epithelium into the deep stroma.',
        function: 'Under progesterone influence in secretory phase, become tortuous, sacculated, and secrete glycogen-rich uterine milk.',
        neetFact: 'Secretory phase (day 15–28) is marked by tortuous, saw-toothed glands filled with glycogen for blastocyst nutrition.',
        color: '#06b6d4'
      },
      {
        name: 'Spiral Arteries',
        description: 'Specialized coiled arterioles that ascend through the stroma to vascularize the functional layer.',
        function: 'Undergo trophoblast-mediated remodeling in pregnancy into high-flow, low-resistance uteroplacental conduits.',
        neetFact: 'Failure of spiral artery remodeling is the key pathophysiological mechanism of preeclampsia.',
        color: '#ef4444'
      },
      {
        name: 'Myometrium Smooth Muscle',
        description: 'Thick muscular middle layer organized into outer longitudinal, middle criss-crossing circular, and inner longitudinal fibers.',
        function: 'Generates coordinated muscular contractions during parturition (labor) under oxytocin and prostaglandin stimulation.',
        neetFact: 'Undergoes both hypertrophy (cell enlargement) and hyperplasia (cell division) during pregnancy.',
        color: '#eab308'
      }
    ],
    physiologicalSummary: 'The uterine mucosal lining responds dynamically to ovarian steroid hormones. Estrogen secreted by maturing follicles drives the proliferative phase (days 6–14). Following ovulation, progesterone from the corpus luteum converts the endometrium into a hyper-secretory, receptive bed (days 15–28).',
    neetHighYield: [
      'Implantation of the human blastocyst typically occurs 6–7 days after fertilization in the upper posterior uterine wall.',
      'Human chorionic gonadotropin (hCG) secreted by the syncytiotrophoblast rescues the corpus luteum from degeneration.',
      'Oxytocin released from the posterior pituitary stimulates vigorous myometrial contractions via a positive feedback loop (Ferguson reflex).'
    ]
  },
  {
    id: 'mammary-alveolus',
    name: 'Lactiferous Alveolus & Secretory Lobule',
    organ: 'Mammary Gland',
    system: 'mammary',
    stain: 'Hematoxylin & Eosin (H&E)',
    magnifications: ['100x', '400x', '1000x'],
    description: 'Histological structure of the functional lactating female mammary gland showing secretory alveoli lined by lactocytes, surrounded by contractile myoepithelial basket cells and intralobular ductules.',
    layersAndCells: [
      {
        name: 'Alveolar Lactocytes (Secretory Epithelium)',
        description: 'Simple cuboidal to columnar epithelial cells lining the lumen of each mammary alveolus.',
        function: 'Synthesizes milk proteins (casein, lactalbumin) via exocytosis and milk lipids via apocrine droplet secretion.',
        neetFact: 'Prolactin from the anterior pituitary acts directly on lactocytes to stimulate the transcription of milk protein genes.',
        color: '#ec4899'
      },
      {
        name: 'Myoepithelial Cells (Basket Cells)',
        description: 'Star-shaped contractile cells situated between lactocytes and the basement membrane.',
        function: 'Express high-affinity oxytocin receptors; contract rhythmically to squeeze milk from alveoli into lactiferous ducts.',
        neetFact: 'Milk ejection (let-down reflex) is mediated by oxytocin causing contraction of these myoepithelial cells.',
        color: '#10b981'
      },
      {
        name: 'Lactiferous Ductule',
        description: 'Small conduit lined by simple cuboidal epithelium conveying milk from alveoli to main lactiferous ducts.',
        function: 'Acts as conduit and minor storage channel directing milk towards subareolar lactiferous sinuses.',
        neetFact: 'Ductal proliferation during pregnancy is stimulated by estrogen, while lobuloalveolar growth requires progesterone.',
        color: '#06b6d4'
      },
      {
        name: 'Interlobular Adipose & Stroma',
        description: 'Subcutaneous adipose tissue and dense fibrous collagen bands (Cooper’s suspensory ligaments).',
        function: 'Provides mechanical cushioning, structural architecture, and aesthetic breast projection.',
        neetFact: 'Adipose tissue contains aromatase enzyme that locally converts circulating androgens to estrogens.',
        color: '#f59e0b'
      }
    ],
    physiologicalSummary: 'During pregnancy, high levels of human placental lactogen (hPL), prolactin, progesterone, and estrogen promote terminal lobuloalveolar development. However, high progesterone blocks milk secretion. At parturition, abrupt progesterone withdrawal unblocks prolactin receptors, initiating profuse lactation.',
    neetHighYield: [
      'Colostrum: First yellowish milk produced in the first 2–3 days postpartum, rich in secretory IgA antibodies for infant passive immunity.',
      'Suckling reflex: Sensory tactile impulses from the nipple travel to the hypothalamus, stimulating oxytocin release and inhibiting dopamine (PIF).',
      'Cooper’s ligaments: Connective tissue septa running from the deep pectoral fascia to the dermis of the breast.'
    ]
  },
  {
    id: 'kidney-nephron',
    name: 'Nephron Glomerular Filtration Barrier',
    organ: 'Kidney',
    system: 'urinary',
    stain: 'Periodic Acid-Schiff (PAS) & H&E',
    magnifications: ['100x', '400x', '1000x'],
    description: 'High-resolution histological unit of the renal corpuscle illustrating fenestrated glomerular capillaries, basement membrane, and podocyte foot processes forming filtration slit diaphragms.',
    layersAndCells: [
      {
        name: 'Podocytes & Pedicels',
        description: 'Visceral epithelial cells of Bowman’s capsule wrapping interdigitating foot processes (pedicels) around capillaries.',
        function: 'Form filtration slits spanned by nephrin slit diaphragms; prevent passage of plasma proteins (albumin).',
        neetFact: 'Slit diaphragms contain nephrin and podocin proteins that restrict molecules with molecular weight >69 kDa.',
        color: '#8b5cf6'
      },
      {
        name: 'Glomerular Basement Membrane (GBM)',
        description: 'Trilaminar extracellular matrix (lamina rara interna, lamina densa, lamina rara externa) rich in heparan sulfate.',
        function: 'Provides charge-selective and size-selective molecular sieving, repelling negatively charged plasma albumin.',
        neetFact: 'Loss of negative charge on the GBM leads to minimal change disease and massive proteinuria.',
        color: '#06b6d4'
      },
      {
        name: 'Fenestrated Endothelial Cells',
        description: 'Endothelial lining of glomerular capillaries perforated by 70–100 nm transcellular pores without diaphragms.',
        function: 'Allows free passage of water, ions, glucose, and urea while strictly barring red blood cells and leukocytes.',
        neetFact: 'Glomerular capillary hydrostatic pressure (~60 mmHg) is roughly twice that of regular systemic capillaries.',
        color: '#ef4444'
      },
      {
        name: 'Proximal Convoluted Tubule (PCT)',
        description: 'Tubule lined by simple cuboidal epithelium featuring an extensive luminal microvillar brush border.',
        function: 'Obligatory reabsorption of 100% of filtered glucose and amino acids, plus 65–70% of Na+, K+, Cl-, and water.',
        neetFact: 'PCT brush border increases absorptive surface area ~20-fold and contains abundant mitochondria for active transport.',
        color: '#10b981'
      }
    ],
    physiologicalSummary: 'Glomerular ultrafiltration generates ~180 liters of primary filtrate daily in a normal adult female. Net Filtration Pressure (NFP) = Glomerular Hydrostatic Pressure (60 mmHg) – [Colloid Osmotic Pressure (32 mmHg) + Capsular Hydrostatic Pressure (18 mmHg)] = ~10 mmHg.',
    neetHighYield: [
      'Normal Glomerular Filtration Rate (GFR): ~125 mL/min or 180 Liters/day.',
      'Juxtaglomerular apparatus (JGA): Secretes renin when blood pressure or Na+ delivery to macula densa decreases.',
      'Countercurrent Multiplier: Established by the loop of Henle and vasa recta to maintain medullary hyperosmolarity.'
    ]
  },
  {
    id: 'heart-myocardium',
    name: 'Cardiac Myocytes & Intercalated Discs',
    organ: 'Heart',
    system: 'cardiac',
    stain: 'Iron Hematoxylin',
    magnifications: ['100x', '400x', '1000x'],
    description: 'Striated branching myocardial fibers connected end-to-end by stepped intercalated discs containing mechanical desmosomes and electrical gap junctions.',
    layersAndCells: [
      {
        name: 'Branching Cardiac Myocytes',
        description: 'Uninucleated striated cylindrical cells forming an interconnected 3D mechanical meshwork.',
        function: 'Synchronous cross-bridge cycling driven by calcium-induced calcium release (CICR) from the sarcoplasmic reticulum.',
        neetFact: 'Possess abundant mitochondria occupying ~40% of cytoplasmic volume to support continuous aerobic metabolism.',
        color: '#ef4444'
      },
      {
        name: 'Intercalated Discs (Gap Junctions)',
        description: 'Specialized step-like junctional complexes joining adjacent cardiomyocytes longitudinally.',
        function: 'Hexameric connexin43 channels provide low electrical resistance, allowing rapid ion flow and action potential propagation.',
        neetFact: 'Enables cardiac muscle to function as a functional syncytium obeying the all-or-none law for the whole chamber.',
        color: '#3b82f6'
      },
      {
        name: 'Fascia Adherens & Desmosomes',
        description: 'Transverse anchoring junctions anchoring actin thin filaments of terminal sarcomeres.',
        function: 'Transmits contractile tension from cell to cell without tearing cell membranes during vigorous ventricular systole.',
        neetFact: 'Desmosomes prevent myocardial separation during high-pressure ventricular contractions.',
        color: '#f59e0b'
      }
    ],
    physiologicalSummary: 'Cardiac electrical impulses generated by the SA node propagate rapidly through internodal tracts and the AV bundle to the ventricular myocardium. Prolonged plateau phase (phase 2) due to L-type Ca2+ channel opening creates a long refractory period that prevents cardiac tetanic contraction.',
    neetHighYield: [
      'Absolute refractory period of cardiac muscle is ~250 ms, preventing summation and fatigue.',
      'Frank-Starling Law: Initial sarcomere length (end-diastolic volume) determines force of contraction.',
      'Sinoatrial (SA) node is the primary pacemaker due to highest intrinsic discharge rate (~72 bpm).'
    ]
  },
  {
    id: 'lung-alveolus',
    name: 'Alveolo-Capillary Gas Exchange Unit',
    organ: 'Lungs',
    system: 'respiratory',
    stain: 'Orcein & H&E',
    magnifications: ['100x', '400x', '1000x'],
    description: 'Thin respiratory membrane separating alveolar air from pulmonary capillary blood, highlighting Type I and Type II pneumocytes and surfactant monolayer.',
    layersAndCells: [
      {
        name: 'Type I Pneumocytes',
        description: 'Extremely thin squamous epithelial cells covering ~95% of the total internal alveolar surface area.',
        function: 'Provides minimal diffusion distance (0.2–0.5 µm) for rapid passive diffusion of O2 and CO2 gases.',
        neetFact: 'Joined by tight junctions; highly vulnerable to injury and cannot divide (regenerated by Type II cells).',
        color: '#3b82f6'
      },
      {
        name: 'Type II Pneumocytes (Septal Cells)',
        description: 'Cuboidal epithelial cells containing lamellar bodies situated in alveolar corners.',
        function: 'Synthesizes and secretes pulmonary surfactant (dipalmitoylphosphatidylcholine - DPPC) to reduce surface tension.',
        neetFact: 'Surfactant prevents alveolar collapse (atelectasis) at low lung volumes and reduces the work of breathing.',
        color: '#10b981'
      },
      {
        name: 'Alveolar Macrophages (Dust Cells)',
        description: 'Resident monocyte-derived phagocytes patrolling the luminal fluid film of alveoli.',
        function: 'Phagocytoses inhaled micro-particles, pathogens, and degraded surfactant, keeping respiratory surfaces sterile.',
        neetFact: 'In chronic heart failure, phagocytose extravasated RBCs to become hemosiderin-laden "heart failure cells".',
        color: '#f59e0b'
      }
    ],
    physiologicalSummary: 'The respiratory membrane consists of: (1) surfactant fluid layer, (2) Type I pneumocyte epithelium, (3) epithelial basement membrane, (4) interstitial space, (5) capillary basement membrane, and (6) capillary endothelial cell. Total thickness is under 0.5 µm.',
    neetHighYield: [
      'Total surface area of human alveoli available for gas exchange: ~70–80 m² (equivalent to a tennis court).',
      'Diffusion capacity of CO2 is 20–25 times higher than that of O2 due to greater solubility in liquid.',
      'Infant Respiratory Distress Syndrome (IRDS) in pre-term infants is treated with exogenous surfactant therapy.'
    ]
  }
];

interface MicroscopicAnatomyModalProps {
  initialSpecimenId?: string;
  onClose: () => void;
  onAskAiTutor: (prompt: string) => void;
}

export const MicroscopicAnatomyModal: React.FC<MicroscopicAnatomyModalProps> = ({
  initialSpecimenId,
  onClose,
  onAskAiTutor
}) => {
  const [selectedSpecimenId, setSelectedSpecimenId] = useState<string>(
    initialSpecimenId || 'ovary-follicle'
  );
  const [magnification, setMagnification] = useState<'100x' | '400x' | '1000x'>('400x');
  const [activeCellIndex, setActiveCellIndex] = useState<number>(0);

  const specimen = MICROSCOPIC_DATA.find(s => s.id === selectedSpecimenId) || MICROSCOPIC_DATA[0];
  const activeCell = specimen.layersAndCells[activeCellIndex] || specimen.layersAndCells[0];

  const handleAskTutor = () => {
    const prompt = `Can you explain the microscopic histology and NEET-level physiology of ${specimen.name} (${activeCell.name}) in the female human body? Include cellular structure, staining, and clinical correlations.`;
    onAskAiTutor(prompt);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0b101e] border border-cyan-500/50 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl shadow-cyan-950/80 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Microscope className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Microscopic & Histological Anatomy
                <span className="text-xs px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-300 border border-pink-500/30">
                  Female Cellular Architecture
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                High-magnification tissue cross-sections, histological stains, and cellular physiology
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Specimen Navigation Bar */}
        <div className="px-5 py-2.5 bg-slate-900/40 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto scrollbar-thin">
          {MICROSCOPIC_DATA.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setSelectedSpecimenId(item.id);
                setActiveCellIndex(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                selectedSpecimenId === item.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-sm shadow-cyan-500/20'
                  : 'bg-slate-800/40 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {item.organ}: {item.name.split('&')[0].trim()}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto">
          {/* Left Canvas & Diagram (7 cols) */}
          <div className="lg:col-span-7 p-5 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800">
            {/* View Controls */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-white">{specimen.name}</h3>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                  <span>Organ: <strong className="text-slate-200">{specimen.organ}</strong></span>
                  <span>•</span>
                  <span>Stain: <strong className="text-slate-300">{specimen.stain}</strong></span>
                </div>
              </div>

              {/* Magnification pills */}
              <div className="flex items-center gap-1 bg-slate-800/60 p-1 rounded-lg border border-slate-700/60 text-xs">
                {(['100x', '400x', '1000x'] as const).map(mag => (
                  <button
                    key={mag}
                    onClick={() => setMagnification(mag)}
                    className={`px-2.5 py-1 rounded font-semibold transition ${
                      magnification === mag
                        ? 'bg-cyan-500 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {mag}
                  </button>
                ))}
              </div>
            </div>

            {/* Microscopic Slide Viewport Canvas */}
            <div className="relative flex-1 min-h-[280px] bg-[#070b14] border border-cyan-900/60 rounded-xl overflow-hidden flex flex-col items-center justify-center p-4 shadow-inner">
              {/* Microscope Circular Reticle Overlay */}
              <div className="absolute inset-0 pointer-events-none border-[16px] border-[#060a12]/80 rounded-full scale-110 opacity-70" />
              <div className="absolute top-3 left-3 text-[10px] font-mono text-cyan-500/80 bg-slate-900/80 px-2 py-0.5 rounded border border-cyan-500/20">
                MAG: {magnification} | FIELD: 0.45mm | FOCUS: AUTO
              </div>

              {/* Schematic Histological Representation */}
              <div className="w-full max-w-md flex flex-col items-center justify-center my-auto transition-transform duration-300"
                style={{
                  transform: magnification === '100x' ? 'scale(0.85)' : magnification === '1000x' ? 'scale(1.15)' : 'scale(1.0)'
                }}
              >
                {/* Dynamic Specimen SVG Diagram */}
                <svg viewBox="0 0 400 240" className="w-full h-auto drop-shadow-md">
                  <defs>
                    <radialGradient id="grad-cell" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.9" />
                      <stop offset="70%" stopColor="#ec4899" stopOpacity="0.7" />
                      <stop offset="100%" stopColor="#881337" stopOpacity="0.4" />
                    </radialGradient>
                    <radialGradient id="grad-antrum" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#0891b2" stopOpacity="0.1" />
                    </radialGradient>
                  </defs>

                  {/* Outer Stroma / Capsule */}
                  <rect x="10" y="10" width="380" height="220" rx="20" fill="#0d1527" stroke="#1e293b" strokeWidth="2" />

                  {/* Cellular regions according to active specimen */}
                  {specimen.id === 'ovary-follicle' && (
                    <>
                      {/* Theca Layer */}
                      <circle cx="200" cy="120" r="95" fill="none" stroke="#f59e0b" strokeWidth="6" strokeDasharray="4 2" opacity="0.6" />
                      {/* Granulosa Layer */}
                      <circle cx="200" cy="120" r="88" fill="none" stroke="#d946ef" strokeWidth="12" opacity="0.5" />
                      {/* Antrum Cavity */}
                      <ellipse cx="200" cy="120" rx="75" ry="60" fill="url(#grad-antrum)" stroke="#06b6d4" strokeWidth="1.5" />
                      {/* Cumulus Oophorus Hillock */}
                      <path d="M 120 120 Q 140 100 160 120 Q 140 140 120 120" fill="#ec4899" opacity="0.5" />
                      {/* Corona Radiata */}
                      <circle cx="150" cy="120" r="28" fill="none" stroke="#d946ef" strokeWidth="4" strokeDasharray="3 2" />
                      {/* Zona Pellucida */}
                      <circle cx="150" cy="120" r="23" fill="none" stroke="#f43f5e" strokeWidth="3" />
                      {/* Secondary Oocyte with nucleus */}
                      <circle cx="150" cy="120" r="20" fill="url(#grad-cell)" />
                      <circle cx="152" cy="118" r="7" fill="#ffe4e6" stroke="#9f1239" strokeWidth="1" />
                      <circle cx="153" cy="117" r="2.5" fill="#881337" />
                    </>
                  )}

                  {specimen.id === 'uterus-endometrium' && (
                    <>
                      {/* Functional Layer */}
                      <rect x="25" y="25" width="350" height="80" rx="6" fill="#f43f5e" fillOpacity="0.25" stroke="#f43f5e" strokeWidth="1.5" />
                      {/* Basal Layer */}
                      <rect x="25" y="110" width="350" height="50" rx="6" fill="#8b5cf6" fillOpacity="0.25" stroke="#8b5cf6" strokeWidth="1.5" />
                      {/* Myometrium */}
                      <rect x="25" y="165" width="350" height="50" rx="6" fill="#eab308" fillOpacity="0.25" stroke="#eab308" strokeWidth="1.5" />
                      {/* Tubular glands */}
                      <path d="M 60 25 C 60 60 80 80 80 120 M 140 25 C 130 70 160 90 150 130 M 240 25 C 250 60 220 90 230 135 M 320 25 C 310 70 330 90 325 125" fill="none" stroke="#06b6d4" strokeWidth="3" />
                      {/* Spiral arteries */}
                      <path d="M 100 160 Q 110 130 95 100 Q 110 70 95 35 M 280 160 Q 290 130 275 100 Q 290 70 275 35" fill="none" stroke="#ef4444" strokeWidth="2.5" />
                    </>
                  )}

                  {specimen.id === 'mammary-alveolus' && (
                    <>
                      {/* Alveolar clusters */}
                      <circle cx="140" cy="90" r="50" fill="#ec4899" fillOpacity="0.2" stroke="#ec4899" strokeWidth="2" />
                      <circle cx="260" cy="90" r="50" fill="#ec4899" fillOpacity="0.2" stroke="#ec4899" strokeWidth="2" />
                      <circle cx="200" cy="165" r="45" fill="#ec4899" fillOpacity="0.2" stroke="#ec4899" strokeWidth="2" />
                      {/* Myoepithelial fibers */}
                      <path d="M 100 80 Q 140 40 180 80 Q 140 130 100 80 M 220 80 Q 260 40 300 80 Q 260 130 220 80 M 160 160 Q 200 125 240 160 Q 200 205 160 160" fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="4 2" />
                      {/* Central draining ductules */}
                      <path d="M 140 130 Q 170 140 190 145 M 260 130 Q 230 140 210 145 M 200 165 L 200 225" fill="none" stroke="#06b6d4" strokeWidth="4" />
                    </>
                  )}

                  {specimen.id !== 'ovary-follicle' && specimen.id !== 'uterus-endometrium' && specimen.id !== 'mammary-alveolus' && (
                    <>
                      {/* General cellular units */}
                      <circle cx="130" cy="120" r="60" fill="#3b82f6" fillOpacity="0.2" stroke="#3b82f6" strokeWidth="2" />
                      <circle cx="270" cy="120" r="60" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="2" />
                      <circle cx="130" cy="120" r="20" fill="#ef4444" fillOpacity="0.4" />
                      <circle cx="270" cy="120" r="20" fill="#f59e0b" fillOpacity="0.4" />
                      <path d="M 130 60 L 270 180 M 130 180 L 270 60" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 2" />
                    </>
                  )}
                </svg>

                <p className="text-[11px] text-slate-400 mt-2 text-center">
                  Active cellular target: <strong className="text-cyan-300">{activeCell.name}</strong>
                </p>
              </div>
            </div>

            {/* Cellular Layers & Components Selector */}
            <div className="mt-3">
              <label className="text-xs font-semibold text-slate-400 block mb-1.5 uppercase tracking-wider">
                Select Cellular Layer / Structure:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {specimen.layersAndCells.map((cell, idx) => (
                  <button
                    key={cell.name}
                    onClick={() => setActiveCellIndex(idx)}
                    className={`flex items-center gap-2 p-2 rounded-lg text-xs font-medium text-left transition border ${
                      activeCellIndex === idx
                        ? 'bg-cyan-500/15 border-cyan-500/60 text-cyan-200'
                        : 'bg-slate-800/40 border-slate-700/40 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: cell.color }}
                    />
                    <span className="truncate">{cell.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Educational Details & NEET Highlights (5 cols) */}
          <div className="lg:col-span-5 p-5 flex flex-col justify-between overflow-y-auto space-y-4">
            <div>
              {/* Active Cell Focus Card */}
              <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-3 h-3 rounded-full shadow-sm"
                    style={{ backgroundColor: activeCell.color }}
                  />
                  <h4 className="text-sm font-bold text-white">{activeCell.name}</h4>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {activeCell.description}
                </p>

                <div className="space-y-2 text-xs">
                  <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                    <span className="font-semibold text-cyan-400 block mb-0.5">Cellular Function:</span>
                    <p className="text-slate-300">{activeCell.function}</p>
                  </div>

                  <div className="bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/25">
                    <span className="font-semibold text-amber-300 flex items-center gap-1.5 mb-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      NEET High-Yield Insight:
                    </span>
                    <p className="text-amber-100/90">{activeCell.neetFact}</p>
                  </div>
                </div>
              </div>

              {/* Physiological Summary */}
              <div className="mt-4">
                <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-cyan-400" />
                  Tissue Physiology:
                </h5>
                <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/40 p-3 rounded-lg border border-slate-800">
                  {specimen.physiologicalSummary}
                </p>
              </div>

              {/* Key Exam Checklist */}
              <div className="mt-4">
                <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Core NEET Curriculum Facts:
                </h5>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {specimen.neetHighYield.map((fact, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2 bg-slate-900/40 p-2 rounded border border-slate-800/80">
                      <ChevronRight className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bottom Tutor CTA */}
            <div className="pt-2">
              <button
                onClick={handleAskTutor}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs shadow-lg shadow-cyan-900/40 transition"
              >
                <Sparkles className="w-4 h-4" />
                Ask AI Tutor About This Microscopic Structure
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
