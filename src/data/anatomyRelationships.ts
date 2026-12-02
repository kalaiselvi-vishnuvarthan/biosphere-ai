/**
 * BioSphere AI — Anatomical Relationship & Connectivity Graph
 * 
 * Formal topological and luminal relationship model distinguishing
 * verified anatomical connections from mere geometric proximity.
 * Grounded in Terminologia Anatomica (TA2) and Foundational Model of Anatomy (FMA).
 */

export type ConnectionType = 
  | 'continuous_lumen'       // Continuous fluid/air conduit (e.g., Aorta to Carotid, Trachea to Bronchus)
  | 'branch_bifurcation'     // Arterial or airway division (e.g., Pulmonary trunk to pulmonary arteries)
  | 'tributary_confluence'   // Venous convergence (e.g., Iliac veins to IVC)
  | 'sphincteric_junction'   // Muscular valve connecting gastrointestinal segments (e.g., Pylorus to Duodenum)
  | 'duct_drainage'          // Glandular duct draining into hollow organ (e.g., Bile duct into Duodenum)
  | 'suspensory_attachment'  // Ligamentous structural suspension (e.g., Round ligament to Uterus)
  | 'synovial_articulation'  // Bone-to-bone joint (e.g., Femur to Tibia)
  | 'neural_tract'           // Continuous nerve axon pathway (e.g., Medulla to Spinal Cord);

export interface AnatomicalRelationship {
  id: string;
  name: string;
  conceptId: string;
  system: string;
  region: string;
  connectedStructures: {
    targetId: string;
    targetName: string;
    connectionType: ConnectionType;
    isGeometryContinuous: boolean;
    description: string;
  }[];
  source: string;
  confidence: 'verified' | 'high_confidence';
}

export const ANATOMICAL_RELATIONSHIPS: AnatomicalRelationship[] = [
  // =========================================================================
  // 1. CIRCULATORY SYSTEM (HEART & VASCULAR NETWORK)
  // =========================================================================
  {
    id: 'left_ventricle',
    name: 'Left Ventricle of Heart',
    conceptId: 'FMA7101',
    system: 'cardiac',
    region: 'Thorax (Middle Mediastinum)',
    connectedStructures: [
      {
        targetId: 'aortic_valve',
        targetName: 'Aortic Semilunar Valve',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Left ventricular outflow tract empties directly through the aortic valve orifice.'
      },
      {
        targetId: 'ascending_aorta',
        targetName: 'Ascending Aorta',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Oxygenated stroke volume flows into the ascending aorta during ventricular systole.'
      }
    ],
    source: 'Terminologia Anatomica / FMA',
    confidence: 'verified'
  },
  {
    id: 'ascending_aorta',
    name: 'Ascending Aorta',
    conceptId: 'FMA3734',
    system: 'arterial',
    region: 'Thorax (Superior Mediastinum)',
    connectedStructures: [
      {
        targetId: 'left_coronary_artery',
        targetName: 'Left Coronary Artery',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Arises from the left aortic sinus of Valsalva to perfuse the anterior myocardium.'
      },
      {
        targetId: 'right_coronary_artery',
        targetName: 'Right Coronary Artery',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Arises from the right aortic sinus to perfuse the posterior myocardium and SA node.'
      },
      {
        targetId: 'aortic_arch',
        targetName: 'Arch of Aorta',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Ascending aorta arches posteriorly and to the left over the pulmonary trunk.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'aortic_arch',
    name: 'Arch of Aorta',
    conceptId: 'FMA3736',
    system: 'arterial',
    region: 'Superior Mediastinum',
    connectedStructures: [
      {
        targetId: 'brachiocephalic_artery',
        targetName: 'Brachiocephalic Trunk (Innominate Artery)',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'First major branch supplying right arm, head, and neck via right subclavian and common carotid.'
      },
      {
        targetId: 'left_common_carotid_artery',
        targetName: 'Left Common Carotid Artery',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Second aortic arch branch ascending to bifurcate into internal and external carotids.'
      },
      {
        targetId: 'left_subclavian_artery',
        targetName: 'Left Subclavian Artery',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Third aortic branch traversing under clavicle to supply left upper limb via axillary artery.'
      },
      {
        targetId: 'descending_thoracic_aorta',
        targetName: 'Descending Thoracic Aorta',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Aortic arch continues inferiorly along thoracic vertebrae as descending thoracic aorta.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'descending_thoracic_aorta',
    name: 'Descending Thoracic Aorta',
    conceptId: 'FMA3786',
    system: 'arterial',
    region: 'Posterior Mediastinum',
    connectedStructures: [
      {
        targetId: 'abdominal_aorta',
        targetName: 'Abdominal Aorta',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Passes through the aortic hiatus of diaphragm at T12 vertebral level to become abdominal aorta.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'abdominal_aorta',
    name: 'Abdominal Aorta',
    conceptId: 'FMA3788',
    system: 'arterial',
    region: 'Abdomen (Retroperitoneum)',
    connectedStructures: [
      {
        targetId: 'celiac_trunk',
        targetName: 'Celiac Trunk',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Unpaired branch at T12 giving off left gastric, common hepatic, and splenic arteries.'
      },
      {
        targetId: 'superior_mesenteric_artery',
        targetName: 'Superior Mesenteric Artery (SMA)',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Unpaired anterior branch at L1 supplying midgut (duodenum, jejunum, ileum, ascending colon).'
      },
      {
        targetId: 'renal_arteries',
        targetName: 'Renal Arteries (Left and Right)',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Paired lateral branches at L1-L2 supplying kidneys with 20-25% of resting cardiac output.'
      },
      {
        targetId: 'inferior_mesenteric_artery',
        targetName: 'Inferior Mesenteric Artery (IMA)',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Unpaired anterior branch at L3 supplying hindgut (descending colon, sigmoid, rectum).'
      },
      {
        targetId: 'common_iliac_arteries',
        targetName: 'Common Iliac Arteries (Left and Right)',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Aortic bifurcation at L4 vertebral level dividing into left and right common iliac arteries.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'right_ventricle',
    name: 'Right Ventricle of Heart',
    conceptId: 'FMA7098',
    system: 'cardiac',
    region: 'Thorax (Middle Mediastinum)',
    connectedStructures: [
      {
        targetId: 'pulmonary_valve',
        targetName: 'Pulmonary Valve',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Guards the right ventricular outflow tract leading into pulmonary circulation.'
      },
      {
        targetId: 'pulmonary_trunk',
        targetName: 'Pulmonary Trunk',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Carries deoxygenated blood from right ventricle toward lungs.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'pulmonary_trunk',
    name: 'Pulmonary Trunk',
    conceptId: 'FMA66324',
    system: 'arterial',
    region: 'Superior Mediastinum',
    connectedStructures: [
      {
        targetId: 'left_pulmonary_artery',
        targetName: 'Left Pulmonary Artery',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Branches under aortic arch into left pulmonary hilum to supply left lung lobes.'
      },
      {
        targetId: 'right_pulmonary_artery',
        targetName: 'Right Pulmonary Artery',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Traverses posterior to ascending aorta into right lung hilum.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'right_atrium',
    name: 'Right Atrium of Heart',
    conceptId: 'FMA7096',
    system: 'cardiac',
    region: 'Middle Mediastinum',
    connectedStructures: [
      {
        targetId: 'superior_vena_cava',
        targetName: 'Superior Vena Cava (SVC)',
        connectionType: 'tributary_confluence',
        isGeometryContinuous: true,
        description: 'Drains systemic deoxygenated venous return from head, neck, and upper extremities into right atrium.'
      },
      {
        targetId: 'inferior_vena_cava',
        targetName: 'Inferior Vena Cava (IVC)',
        connectionType: 'tributary_confluence',
        isGeometryContinuous: true,
        description: 'Drains venous return from lower limbs, pelvis, abdominal viscera into inferior aspect of right atrium.'
      },
      {
        targetId: 'coronary_sinus',
        targetName: 'Coronary Sinus',
        connectionType: 'tributary_confluence',
        isGeometryContinuous: true,
        description: 'Drains myocyte venous return from great, middle, and small cardiac veins into right atrium.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },

  // =========================================================================
  // 2. RESPIRATORY SYSTEM (AIRWAY TREE & PULMONARY CIRCULATION)
  // =========================================================================
  {
    id: 'larynx',
    name: 'Larynx (Voice Box)',
    conceptId: 'FMA55000',
    system: 'respiratory',
    region: 'Anterior Neck (C3-C6)',
    connectedStructures: [
      {
        targetId: 'trachea',
        targetName: 'Trachea (Windpipe)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Laryngeal cricoid cartilage connects directly to the first C-shaped tracheal cartilage ring.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'trachea',
    name: 'Trachea',
    conceptId: 'FMA7394',
    system: 'respiratory',
    region: 'Thorax (Superior Mediastinum)',
    connectedStructures: [
      {
        targetId: 'right_main_bronchus',
        targetName: 'Right Main Bronchus',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Trachea bifurcates at the carina (T4/T5 level) into the wider, more vertical right main bronchus.'
      },
      {
        targetId: 'left_main_bronchus',
        targetName: 'Left Main Bronchus',
        connectionType: 'branch_bifurcation',
        isGeometryContinuous: true,
        description: 'Trachea bifurcates at carina into longer, more horizontal left main bronchus traversing below aortic arch.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'right_main_bronchus',
    name: 'Right Main Bronchus',
    conceptId: 'FMA7405',
    system: 'respiratory',
    region: 'Right Hemithorax',
    connectedStructures: [
      {
        targetId: 'right_lung',
        targetName: 'Right Lung (Superior, Middle, Inferior Lobes)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Enters right pulmonary hilum and arborizes into 3 lobar bronchi and 10 segmental bronchi.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'left_main_bronchus',
    name: 'Left Main Bronchus',
    conceptId: 'FMA7406',
    system: 'respiratory',
    region: 'Left Hemithorax',
    connectedStructures: [
      {
        targetId: 'left_lung',
        targetName: 'Left Lung (Superior & Inferior Lobes)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Enters left pulmonary hilum and arborizes into 2 lobar bronchi and 8 segmental bronchi.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },

  // =========================================================================
  // 3. DIGESTIVE SYSTEM (GASTROINTESTINAL TRACT CONTINUITY)
  // =========================================================================
  {
    id: 'esophagus',
    name: 'Esophagus',
    conceptId: 'FMA7131',
    system: 'digestive',
    region: 'Posterior Mediastinum & Upper Abdomen',
    connectedStructures: [
      {
        targetId: 'stomach',
        targetName: 'Stomach (Cardia)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Traverses esophageal hiatus of diaphragm at T10 and empties into stomach cardia at gastroesophageal junction.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'stomach',
    name: 'Stomach',
    conceptId: 'FMA7148',
    system: 'digestive',
    region: 'Left Upper Quadrant of Abdomen',
    connectedStructures: [
      {
        targetId: 'duodenum',
        targetName: 'Duodenum (Superior Segment)',
        connectionType: 'sphincteric_junction',
        isGeometryContinuous: true,
        description: 'Gastric chyme empties past the pyloric sphincter into the C-loop of the duodenum.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'duodenum',
    name: 'Duodenum',
    conceptId: 'FMA7206',
    system: 'digestive',
    region: 'Retroperitoneal Abdomen',
    connectedStructures: [
      {
        targetId: 'gallbladder_bile_duct',
        targetName: 'Common Bile Duct (Hepatopancreatic Ampulla of Vater)',
        connectionType: 'duct_drainage',
        isGeometryContinuous: true,
        description: 'Bile and pancreatic juices drain at major duodenal papilla controlled by Sphincter of Oddi.'
      },
      {
        targetId: 'jejunum',
        targetName: 'Jejunum',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Duodenojejunal flexure (anchored by Ligament of Treitz) transitions into coiled jejunal loops.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'ileum',
    name: 'Ileum',
    conceptId: 'FMA7208',
    system: 'digestive',
    region: 'Lower Abdomen & Right Iliac Fossa',
    connectedStructures: [
      {
        targetId: 'cecum',
        targetName: 'Cecum & Ileocecal Valve',
        connectionType: 'sphincteric_junction',
        isGeometryContinuous: true,
        description: 'Terminal ileum empties digestive residue past ileocecal valve into the cecum.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'cecum',
    name: 'Cecum & Vermiform Appendix',
    conceptId: 'FMA14541',
    system: 'digestive',
    region: 'Right Iliac Fossa',
    connectedStructures: [
      {
        targetId: 'ascending_colon',
        targetName: 'Ascending Colon',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Cecum continues superiorly along the right paracolic gutter as ascending colon.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'ascending_colon',
    name: 'Ascending Colon',
    conceptId: 'FMA14543',
    system: 'digestive',
    region: 'Right Flank',
    connectedStructures: [
      {
        targetId: 'transverse_colon',
        targetName: 'Transverse Colon',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Turns sharply at hepatic (right colic) flexure beneath liver to become transverse colon.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'transverse_colon',
    name: 'Transverse Colon',
    conceptId: 'FMA14545',
    system: 'digestive',
    region: 'Epigastric & Umbilical Regions',
    connectedStructures: [
      {
        targetId: 'descending_colon',
        targetName: 'Descending Colon',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Bends at splenic (left colic) flexure beneath spleen to become descending colon.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'descending_colon',
    name: 'Descending Colon',
    conceptId: 'FMA14547',
    system: 'digestive',
    region: 'Left Flank',
    connectedStructures: [
      {
        targetId: 'sigmoid_colon',
        targetName: 'Sigmoid Colon',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Transitions into mobile S-shaped sigmoid colon in left iliac fossa.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'sigmoid_colon',
    name: 'Sigmoid Colon',
    conceptId: 'FMA14548',
    system: 'digestive',
    region: 'Pelvic Inlet',
    connectedStructures: [
      {
        targetId: 'rectum',
        targetName: 'Rectum & Anal Canal',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Crosses pelvic brim at S3 vertebral level to become the rectum.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },

  // =========================================================================
  // 4. URINARY SYSTEM (KIDNEYS, URETERS, BLADDER, URETHRA)
  // =========================================================================
  {
    id: 'kidney_left',
    name: 'Left Kidney',
    conceptId: 'FMA7203',
    system: 'urinary',
    region: 'Left Retroperitoneum (T12-L3)',
    connectedStructures: [
      {
        targetId: 'left_ureter',
        targetName: 'Left Ureter',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Renal calyces funnel into the renal pelvis, continuing inferiorly as the left ureter.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'kidney_right',
    name: 'Right Kidney',
    conceptId: 'FMA7204',
    system: 'urinary',
    region: 'Right Retroperitoneum (L1-L3, slightly lower due to liver)',
    connectedStructures: [
      {
        targetId: 'right_ureter',
        targetName: 'Right Ureter',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Renal calyces funnel into the renal pelvis, continuing inferiorly as the right ureter.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'ureters',
    name: 'Ureters (Left and Right)',
    conceptId: 'FMA9706',
    system: 'urinary',
    region: 'Retroperitoneum to Pelvis',
    connectedStructures: [
      {
        targetId: 'urinary_bladder',
        targetName: 'Urinary Bladder',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Traverse retroperitoneum over psoas major, piercing posterior bladder wall at trigone ureteric orifices.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'urinary_bladder',
    name: 'Urinary Bladder',
    conceptId: 'FMA15900',
    system: 'urinary',
    region: 'True Pelvis (behind pubic symphysis)',
    connectedStructures: [
      {
        targetId: 'urethra',
        targetName: 'Urethra',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Empties urine via the internal urethral orifice at the inferior apex of the bladder trigone.'
      }
    ],
    source: 'HuBMAP / BodyParts3D',
    confidence: 'verified'
  },

  // =========================================================================
  // 5. FEMALE REPRODUCTIVE SYSTEM
  // =========================================================================
  {
    id: 'ovary',
    name: 'Ovary',
    conceptId: 'FMA18641',
    system: 'reproductive',
    region: 'Female True Pelvis (Ovarian Fossa)',
    connectedStructures: [
      {
        targetId: 'fallopian_tube',
        targetName: 'Fallopian Tube (Uterine Tube / Oviduct)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Ovarian fimbriae sweep over ovarian surface to guide ovulated oocyte into infundibulum and ampulla.'
      },
      {
        targetId: 'ovarian_ligament',
        targetName: 'Ligament of Ovary & Suspensory Ligament',
        connectionType: 'suspensory_attachment',
        isGeometryContinuous: true,
        description: 'Fibrous ligament anchors ovary to uterine horn; suspensory ligament conducts ovarian neurovascular bundle.'
      }
    ],
    source: 'HuBMAP Reference Organ v1.5',
    confidence: 'verified'
  },
  {
    id: 'fallopian_tube',
    name: 'Fallopian Tube',
    conceptId: 'FMA18643',
    system: 'reproductive',
    region: 'Superior border of broad ligament',
    connectedStructures: [
      {
        targetId: 'uterus_fundus',
        targetName: 'Uterus (Fundus & Cornu)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Tubal isthmus enters the uterine wall at the uterine cornu to empty into uterine cavity.'
      }
    ],
    source: 'HuBMAP Reference Organ v1.5',
    confidence: 'verified'
  },
  {
    id: 'uterus',
    name: 'Uterus',
    conceptId: 'FMA17558',
    system: 'reproductive',
    region: 'Female True Pelvis (anteverted, anteflexed over bladder)',
    connectedStructures: [
      {
        targetId: 'cervix',
        targetName: 'Cervix of Uterus',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Uterine body narrows at internal os into cervical canal.'
      },
      {
        targetId: 'round_ligament',
        targetName: 'Round Ligament of Uterus',
        connectionType: 'suspensory_attachment',
        isGeometryContinuous: true,
        description: 'Anchors anterior uterine horn, traversing inguinal canal to attach to labia majora.'
      }
    ],
    source: 'HuBMAP Reference Organ v1.5',
    confidence: 'verified'
  },
  {
    id: 'cervix',
    name: 'Cervix of Uterus',
    conceptId: 'FMA17740',
    system: 'reproductive',
    region: 'Inferior Uterus / Upper Vagina',
    connectedStructures: [
      {
        targetId: 'vagina',
        targetName: 'Vagina (Vaginal Canal)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'External os of cervix projects into upper vagina, creating anterior, posterior, and lateral fornices.'
      }
    ],
    source: 'HuBMAP Reference Organ v1.5',
    confidence: 'verified'
  },

  // =========================================================================
  // 6. FEMALE MAMMARY GLANDS & BREAST STRUCTURE
  // =========================================================================
  {
    id: 'mammary_lobes',
    name: 'Mammary Gland Lobes',
    conceptId: 'FMA57991',
    system: 'mammary',
    region: 'Anterior Thorax (2nd to 6th rib, over pectoralis major)',
    connectedStructures: [
      {
        targetId: 'lactiferous_ducts',
        targetName: 'Lactiferous Ducts & Sinuses',
        connectionType: 'duct_drainage',
        isGeometryContinuous: true,
        description: '15-20 glandular lobes drain into lactiferous ducts, expanding into lactiferous ampullae (sinuses) beneath areola.'
      },
      {
        targetId: 'nipple',
        targetName: 'Nipple (Mammary Papilla)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Lactiferous ducts open at microscopic pores at the apex of the pigmented nipple.'
      },
      {
        targetId: 'pectoralis_major_fascia',
        targetName: 'Pectoralis Major Deep Fascia',
        connectionType: 'suspensory_attachment',
        isGeometryContinuous: true,
        description: 'Cooper’s suspensory ligaments extend from deep pectoral fascia to dermis to support breast parenchyma.'
      }
    ],
    source: 'NIH 3D 20978 / HuBMAP',
    confidence: 'verified'
  },

  // =========================================================================
  // 7. MALE REPRODUCTIVE SYSTEM
  // =========================================================================
  {
    id: 'testis',
    name: 'Testis',
    conceptId: 'FMA18247',
    system: 'reproductive',
    region: 'Scrotum',
    connectedStructures: [
      {
        targetId: 'epididymis',
        targetName: 'Epididymis',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Efferent ductules of testis conduct spermatozoa into coiled head, body, and tail of epididymis.'
      }
    ],
    source: 'BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'epididymis',
    name: 'Epididymis',
    conceptId: 'FMA18251',
    system: 'reproductive',
    region: 'Posterior Testis / Scrotum',
    connectedStructures: [
      {
        targetId: 'vas_deferens',
        targetName: 'Vas Deferens (Ductus Deferens)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Tail of epididymis turns acutely into muscular vas deferens ascending in spermatic cord.'
      }
    ],
    source: 'BodyParts3D',
    confidence: 'verified'
  },
  {
    id: 'vas_deferens',
    name: 'Vas Deferens',
    conceptId: 'FMA18254',
    system: 'reproductive',
    region: 'Pelvis / Retrovesical',
    connectedStructures: [
      {
        targetId: 'prostatic_urethra',
        targetName: 'Prostate Gland & Prostatic Urethra',
        connectionType: 'duct_drainage',
        isGeometryContinuous: true,
        description: 'Ampulla of vas deferens joins seminal vesicle duct to form ejaculatory duct piercing prostate into urethra.'
      }
    ],
    source: 'BodyParts3D',
    confidence: 'verified'
  },

  // =========================================================================
  // 8. NERVOUS SYSTEM (AXIAL NEUROANATOMY)
  // =========================================================================
  {
    id: 'brainstem',
    name: 'Brainstem (Midbrain, Pons, Medulla Oblongata)',
    conceptId: 'FMA61992',
    system: 'nervous',
    region: 'Posterior Cranial Fossa',
    connectedStructures: [
      {
        targetId: 'spinal_cord',
        targetName: 'Spinal Cord (Medulla Spinalis)',
        connectionType: 'neural_tract',
        isGeometryContinuous: true,
        description: 'Medulla oblongata continues seamlessly through foramen magnum into cervical spinal cord.'
      }
    ],
    source: 'BodyParts3D / Z-Anatomy',
    confidence: 'verified'
  },
  // =========================================================================
  // 9. FEMALE REPRODUCTIVE SYSTEM (GENITAL TRACT & LIGAMENTOUS SUSPENSION)
  // =========================================================================
  {
    id: 'uterus',
    name: 'Uterus (Organ of Gestation)',
    conceptId: 'FMA17558',
    system: 'reproductive',
    region: 'Lesser Pelvis (Between Bladder and Rectum)',
    connectedStructures: [
      {
        targetId: 'cervix',
        targetName: 'Uterine Cervix',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Uterine cavity narrows at internal os into cervical canal.'
      },
      {
        targetId: 'fallopian_tube',
        targetName: 'Fallopian Tubes (Uterine Tubes)',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Superolateral uterine horns communicate directly with fallopian tube interstitial segments.'
      },
      {
        targetId: 'broad_ligament',
        targetName: 'Broad Ligament of Uterus',
        connectionType: 'suspensory_attachment',
        isGeometryContinuous: true,
        description: 'Mesometrium peritoneal fold anchors lateral uterine margins to pelvic sidewalls.'
      },
      {
        targetId: 'cardinal_ligament',
        targetName: 'Transverse Cervical (Cardinal) Ligaments',
        connectionType: 'suspensory_attachment',
        isGeometryContinuous: true,
        description: 'Condensation of pelvic fascia transmitting uterine artery and preventing uterine prolapse.'
      }
    ],
    source: 'Human Reference Atlas (HuBMAP v1.5 / NIH 3DPX-020992)',
    confidence: 'verified'
  },
  {
    id: 'ovary',
    name: 'Ovary (Female Gonad)',
    conceptId: 'FMA7207',
    system: 'reproductive',
    region: 'Ovarian Fossa on Lateral Pelvic Wall',
    connectedStructures: [
      {
        targetId: 'fallopian_tube',
        targetName: 'Fimbriae of Fallopian Tube',
        connectionType: 'suspensory_attachment',
        isGeometryContinuous: false,
        description: 'Ovarian fimbria sweeps over ovary surface to capture ovulated secondary oocyte.'
      },
      {
        targetId: 'uterus',
        targetName: 'Uterus via Ovarian Ligament',
        connectionType: 'suspensory_attachment',
        isGeometryContinuous: true,
        description: 'Fibrous ovarian ligament connects lower pole of ovary to uterine horn below tube junction.'
      }
    ],
    source: 'Human Reference Atlas (HuBMAP v1.5 / NIH 3DPX-020992)',
    confidence: 'verified'
  },
  {
    id: 'fallopian_tube',
    name: 'Fallopian Tube (Oviduct)',
    conceptId: 'FMA18247',
    system: 'reproductive',
    region: 'Free Upper Border of Broad Ligament',
    connectedStructures: [
      {
        targetId: 'uterus',
        targetName: 'Uterine Cavity',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Conveys fertilized blastocyst into uterine cavity via ciliated peristaltic transport.'
      },
      {
        targetId: 'peritoneal_cavity',
        targetName: 'Peritoneal Cavity',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Abdominal ostium opens directly into peritoneal cavity at the tubal infundibulum.'
      }
    ],
    source: 'Human Reference Atlas (HuBMAP v1.5 / NIH 3DPX-020992)',
    confidence: 'verified'
  },
  {
    id: 'vagina',
    name: 'Vagina (Copulatory & Birth Canal)',
    conceptId: 'FMA19949',
    system: 'reproductive',
    region: 'Pelvic Cavity to Perineum',
    connectedStructures: [
      {
        targetId: 'cervix',
        targetName: 'Uterine Cervix',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Upper vagina encloses vaginal portion of cervix forming anterior, posterior, and lateral fornices.'
      },
      {
        targetId: 'vulva',
        targetName: 'Vaginal Vestibule',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Lower canal opens into vestibule posterior to external urethral orifice.'
      }
    ],
    source: 'Human Reference Atlas (HuBMAP v1.5 / NIH 3DPX-020992)',
    confidence: 'verified'
  },
  // =========================================================================
  // 10. MAMMARY ANATOMY (BREAST GLANDULAR & DUCTAL NETWORK)
  // =========================================================================
  {
    id: 'mammary_lobes',
    name: 'Mammary Gland Lobes',
    conceptId: 'FMA7166',
    system: 'mammary',
    region: 'Anterior Thoracic Wall (Ribs 2–6)',
    connectedStructures: [
      {
        targetId: 'lactiferous_ducts',
        targetName: 'Main Lactiferous Ducts',
        connectionType: 'duct_drainage',
        isGeometryContinuous: true,
        description: 'Each of the 15–20 glandular lobes drains into its own lactiferous duct.'
      },
      {
        targetId: 'suspensory_ligaments',
        targetName: 'Cooper’s Suspensory Ligaments',
        connectionType: 'suspensory_attachment',
        isGeometryContinuous: true,
        description: 'Fibrous septa pass between lobes anchoring deep fascia to overlying dermis.'
      }
    ],
    source: 'Human Reference Atlas (HuBMAP v1.5 / NIH 3DPX-020992)',
    confidence: 'verified'
  },
  {
    id: 'lactiferous_ducts',
    name: 'Main Lactiferous Ducts & Sinuses',
    conceptId: 'FMA57991',
    system: 'mammary',
    region: 'Subareolar Mammary Region',
    connectedStructures: [
      {
        targetId: 'nipple',
        targetName: 'Nipple Orifices',
        connectionType: 'continuous_lumen',
        isGeometryContinuous: true,
        description: 'Lactiferous sinuses constrict to open via minute puncta upon the tip of the nipple.'
      }
    ],
    source: 'Human Reference Atlas (HuBMAP v1.5 / NIH 3DPX-020992)',
    confidence: 'verified'
  },
  // =========================================================================
  // 11. FEMALE PELVIC SKELETON (GYNECOID ARCHITECTURE)
  // =========================================================================
  {
    id: 'female_pelvis',
    name: 'Female Bony Pelvis (Gynecoid Architecture)',
    conceptId: 'FMA9578',
    system: 'skeletal',
    region: 'Pelvic Girdle',
    connectedStructures: [
      {
        targetId: 'femur',
        targetName: 'Femoral Head (Hip Joint)',
        connectionType: 'synovial_articulation',
        isGeometryContinuous: true,
        description: 'Acetabulum articulates with femoral head in multiaxial ball-and-socket synovial joint.'
      },
      {
        targetId: 'sacrum',
        targetName: 'Sacroiliac Articulation',
        connectionType: 'synovial_articulation',
        isGeometryContinuous: true,
        description: 'Auricular surface of ilium articulates with sacrum transmitting axial loads.'
      }
    ],
    source: 'Human Reference Atlas (HuBMAP v1.5 / NIH 3DPX-020992)',
    confidence: 'verified'
  }
];

export const RELATIONSHIPS_BY_ID = new Map<string, AnatomicalRelationship>(
  ANATOMICAL_RELATIONSHIPS.map(rel => [rel.id, rel])
);

export function getConnectionsForStructure(structureId: string): AnatomicalRelationship['connectedStructures'] {
  const norm = structureId.toLowerCase();
  for (const rel of ANATOMICAL_RELATIONSHIPS) {
    if (rel.id.toLowerCase() === norm || norm.includes(rel.id.toLowerCase()) || rel.conceptId.toLowerCase() === norm) {
      return rel.connectedStructures;
    }
  }
  return [];
}
