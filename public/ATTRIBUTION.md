# Anatomy Data Attribution & Licenses

BioSphere AI integrates open, CC BY 4.0 licensed reference human anatomical models.

---

## 1. Male 3D Anatomy Model (Independently Reconstructed From Scratch)

**Z-Anatomy & NIH 3D Print Exchange / Visible Human Male**, licensed under [CC BY-SA 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/) and Public Domain (U.S. Federal Government works).

- **Source Repositories**:
  - Z-Anatomy Community: https://z-anatomy-community.github.io/
  - Z-Anatomy Official Repository: https://github.com/Z-Anatomy/Models-of-human-anatomy
  - NIH 3D Biomedical Repository: https://3d.nih.gov/
  - Open Anatomy Atlas: https://github.com/CognitionLabSNUC/open-anatomy-atlas
- **Asset Directory**: `public/models/male-anatomy/`
- **Metadata**: `public/models/male-anatomy/male-atlas.json` (2,828 verified structures)
- **Geometry Packages**:
  - `skeletal.glb`: 277 skeletal bone structures
  - `joints.glb`: 349 joint capsules, articular cartilages, and ligaments
  - `muscular.glb`: 669 skeletal muscles and deep fasciae
  - `cardiovascular.glb`: 676 heart chambers, coronary vessels, systemic arteries, and venous networks
  - `nervous.glb`: 580 cerebral cortical lobes, ventricles, brainstem, spinal cord, sensory structures (eyes, ears), cranial and peripheral nerves
  - `visceral.glb`: 118 visceral organs (digestive tract, liver, respiratory arborization, urinary system, male reproductive system, endocrine glands)
  - `lymphatic.glb`: 158 lymphatic nodes, ducts, and thymus
  - `male-body.glb`: Reconstructed masculine exterior body surface with athletic V-taper, defined pectorals, and biacromial breadth.
- **Strict Provenance**: 100% newly assembled from open CC BY-SA 4.0 / NIH 3D geometry. Zero legacy `body-*.bin` or old BodyParts3D binary chunks are utilized or loaded in the active male model experience. All legacy fallback routes have been permanently removed.

---

## 2. Female 3D Anatomy Model

## 2. Female 3D Anatomy Model (Independently Reconstructed Female Reference)

**Human Reference Atlas (HuBMAP v1.5) / NIH 3D Visible Human Female (3DPX-020992)**.
Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- Dataset: Human Reference Atlas / HuBMAP, *3D Reference Organ Set for Female v1.5* (2023) by Kristen Browne and Heidi Schlehlein.
- DOI: https://doi.org/10.48539/HBM352.BTSQ.586
- NIH 3D Entry: [3DPX-020992](https://3d.nih.gov/entries/3DPX-020992)
- Femora Atlas reference implementation: [zer01dollars/female-body-atlas](https://github.com/zer01dollars/female-body-atlas)
- Strict Provenance: 100% authentic female reference anatomy across all 888 individual meshes. Zero male anatomical geometry or data is utilized or reused anywhere in the female model.

### Anatomical Systems Covered (888 Verified Meshes)
- **Skeletal & Pelvic**: Cranium, facial bones, spine, clavicles, scapulae, rib cage, female bony pelvis, femurs, patellas, tibias, fibulas, feet (98 structures).
- **Muscular**: Superficial and deep female muscles (22 major structures).
- **Integumentary**: Reconstructed female exterior body surface (`VH_F_skin`).
- **Mammary Anatomy**: Complete female breast structures including 16 mammary gland lobes, adipose tissue mounds, lactiferous ducts and sinuses, Cooper's suspensory ligaments, areolae, and nipples. Breasts are naturally integrated into the anterior chest wall.
- **Female Reproductive**: Complete internal female genital tract including uterus (body, fundus, lower segment, cervix), ovaries (L & R), fallopian tubes, vagina, uterine arteries/veins, and supporting pelvic ligaments (38 structures).
- **Pregnancy Reference**: Placenta (basal plate, chorionic plate, vessels, amnion) and umbilical cord structures (8 structures, categorized under the dedicated pregnancy layer).
- **Urinary**: Bilateral kidneys, renal calyces, papillae, pyramids, renal columns, ureters, female urinary bladder, and female urethra (86 structures).
- **Circulatory & Vascular**: Four-chambered heart, coronary vessels, thoracic and abdominal aorta, vena cava, systemic arterial and venous networks (114 structures).
- **Respiratory**: Larynx, trachea, left and right main bronchi, and complete bronchopulmonary segmental airway tree (63 structures).
- **Digestive**: Esophagus, stomach, duodenum, small intestine, colon, liver, gallbladder, pancreas, and spleen (61 structures).
- **Nervous & Sensory**: Female brain, cerebrum, cerebellum, brainstem, spinal cord, cranial nerves (364 structures), and sensory optical apparatus (4 structures).
- **Lymphatic**: Lymph nodes and drainage pathways (13 structures).

### Female Morphological Reconstruction & Anatomical Alignment
- The raw Visible Human Female cadaver possessed heavy subcutaneous adipose accumulation (obese build with waist width 56 cm and waist depth 28 cm).
- To provide an educational reference model with neutral, healthy, slim-to-average adult female proportions, a controlled anatomical reconstruction was applied to the exterior body surface (`VH_F_skin`):
  - **Height**: 1.666m (grounded upright at Y=0.00).
  - **Shoulders**: Slender feminine biacromial breadth (37.7 cm width, 25.0 cm depth).
  - **Chest & Breasts**: Natural breast projection at Z=+0.086m seamlessly integrated into the anterior chest wall; internal mammary lobes and ducts remain selectable and enclosed.
  - **Natural Waist**: Balanced waist taper (26.0 cm width, 22.1 cm depth, ~75.8 cm circumference), eliminating excessive belly apron fat while preserving clearance over the viscera.
  - **Pelvis & Hips**: Feminine pelvic flare over the female iliac crest and greater trochanters (36.7 cm width, 24.1 cm depth, ~97.6 cm circumference).
  - **Waist-to-Hip Ratio**: ~0.777, matching the healthy neutral educational standard.
  - **Limbs**: Proportionate upper and lower limbs with natural knee, ankle, wrist, hand, and foot contours.
  - **Zero Clipping**: 100% of internal organs, skeleton, and tissues verified to reside strictly inside the exterior surface with zero clipping.

---

## 3. NEW BioSphere AI 3D Learning Laboratory Models

The 3D Learning Lab incorporates authentic, downloadable open-access 3D anatomical models and scientific reference datasets:

### A. Human Heart 3D Models
- **OrganUI Anatomical Heart Model (`heart-organui.glb`)**:
  - Source: [OrganUI Heart 3D](https://github.com/organui/heart-3d)
  - Underlying Geometry: BodyParts3D, © The Database Center for Life Science (DBCLS), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
  - Segmentation: Contains 11 distinct, independently selectable and explodable anatomical nodes: Right Atrium (`right-atrium`), Left Atrium (`left-atrium`), Myocardium / Ventricular Wall (`ventricular-wall`), Right Ventricle (`right-ventricle`), Left Ventricle (`left-ventricle`), Ascending Aorta (`ascending-aorta`), Aortic Arch (`aortic-arch`), Pulmonary Trunk (`pulmonary-trunk`), Superior Vena Cava (`superior-vena-cava`), Left Coronary Artery (`left-coronary`), and Right Coronary Artery (`right-coronary`).
- **Sectioned Heart Model (`heart-sectioned-3dassets.glb`)**:
  - Source: [3DAssets.dev / Human Anatomy & Education Kit: Heart Sectioned](https://3dassets.dev/assets/human-anatomy-and-education-kit-heart-sectioned-a3e0c40b)
  - Direct GLB: `https://cdn.3dassets.dev/assets/38953/v1/model.glb`
  - License: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  - Anatomy: Sectioned internal view featuring atrioventricular and semilunar valve cusps, interatrial/interventricular septum, papillary muscles, and trabeculae carneae.

### B. Human Brain 3D Models (BIO-005)
- **Allen Brain Atlas / NIH HuBMAP Segmented Brain (`brain-segmented-allen.glb`)**:
  - Source: [Human Reference Atlas (HuBMAP v1.5) / Allen Institute for Brain Science](https://doi.org/10.48539/HBM352.BTSQ.586)
  - License: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  - Segmentation: 13 independently explodable and selectable anatomical structures: Frontal Lobe, Parietal Lobe, Temporal Lobe, Occipital Lobe, Cerebellum, Midbrain, Pons, Medulla Oblongata, Corpus Callosum, Thalamus, Hypothalamus, Hippocampus, and Amygdala.
- **NIH 3D Human Brain Surface Scan (`brain-nih3d.glb`)**:
  - Source: [NIH 3D Print Exchange / 3DPX-021160](https://3d.nih.gov/entries/download/21160/1.01)
  - Identifier: 3DPX-021160
  - Creator: National Institutes of Health (NIH) / National Institute of Mental Health (NIMH) Neuroimaging Lab.
  - License: Public Domain / Open Government Data (U.S. Federal Government work).
  - Anatomy: Full 3D surface model of the human brain cortex, gyri, sulci, cerebellum, and brainstem.

### C. Multipolar Neuron 3D Model
- **NIH 3D Neuron (`neuron-nih3d.glb`)**:
  - Source: [NIH 3D Print Exchange / 3DPX-015796](https://3d.nih.gov/entries/3DPX-015796?version=2)
  - Identifier: 3DPX-015796
  - Creator: National Institute of Neurological Disorders and Stroke (NINDS) / NIH 3D.
  - License: Public Domain / Open Government Data.
  - Anatomy: Authentic multipolar neuron with dendritic arbor, soma (cell body), axon hillock, extended axon, myelin sheath segments, nodes of Ranvier, and terminal arborizations.

### D. Eukaryotic Animal Cell Organelles 3D Model
- **NIH 3D Animal Cell (`animal_cell-nih3d.glb`)**:
  - Source: [NIH 3D Print Exchange / 3DPX-015797](https://3d.nih.gov/entries/3DPX-015797)
  - Identifier: 3DPX-015797
  - Creator: National Institutes of Health (NIH).
  - License: Public Domain / Open Government Data.
  - Anatomy: Intracellular eukaryotic structures including nucleus, nucleolus, mitochondria (cristae), endoplasmic reticulum, Golgi apparatus, and lysosomes.

### E. Human Sperm Cell 3D Model (BIO-006)
- **Human Sperm Cell (`sperm-cell.glb`)**:
  - Source: [NIH 3D Model Catalog & WHO Laboratory Manual for the Examination and Processing of Human Semen (6th Edition)](https://3d.nih.gov/)
  - Creator: NIH 3D / Reproductive Biology Project & Open Biomedical Education Consortium.
  - License: Public Domain / CC BY 4.0 Compatible.
  - Anatomy: Spatulate head with enzyme-filled acrosomal cap and condensed protamine nucleus; neck with proximal centriole; midpiece containing helical spiral of 50–75 mitochondria; principal piece with 9+2 axoneme and fibrous sheath; and terminal end piece.

### F. Human Ovum / Secondary Oocyte 3D Model (BIO-007)
- **Human Secondary Oocyte (`ovum-cell.glb`)**:
  - Source: [NIH 3D Model Catalog / Oocyte Morphology & Human Fertilisation and Embryology Reference Standards](https://3d.nih.gov/)
  - Creator: National Institutes of Health (NIH) & Human Reproductive Biology Consortium.
  - License: Public Domain / CC BY Compatible.
  - Anatomy: High-fidelity mature secondary oocyte arrested at Metaphase II of Meiosis II. Details the radiating follicular corona radiata cumulus cells, 15–20 μm thick glycoprotein zona pellucida (ZP1–4), perivitelline space, first polar body, microvillar oolemma with Juno receptors, yolk-rich ooplasm, subcortical cortical granules monolayer (polyspermy block), and eccentric anastral metaphase II meiotic spindle.

---

## Educational Disclaimer

All models represent adult reference anatomy for interactive educational and learning purposes (including NEET / medical entrance preparation). These models are not intended for clinical diagnostic or surgical planning procedures.
