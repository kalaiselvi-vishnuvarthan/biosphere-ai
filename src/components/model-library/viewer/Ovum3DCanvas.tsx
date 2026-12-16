import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls, Center } from '@react-three/drei';
import { useValidatedGLTF, preloadValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { OVUM_STRUCTURES } from '../../../data/biologicalLibrary/models/bio007OvumData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Play, RotateCcw, Sparkles, ShieldCheck, Eye, Layers } from 'lucide-react';

interface Ovum3DCanvasProps {
  hierarchyLevel: BiologicalHierarchyLevel;
  selectedStructureId: string | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  systemOpacity: number;
  explodedAmount: number;
  isolatedStructureId: string | null;
  showLabels: boolean;
  hiddenStructureIds: Set<string>;
  rightPanelOpen?: boolean;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
}

// ---------------------------------------------------------------------------
// 1. BIOMEDICAL OVUM 3D MODEL WITH METAPHASE II MEIOTIC ARREST
// ---------------------------------------------------------------------------

function OvumOrganModel({
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  cutawayActive,
  fertilizationStage,
  labels = [],
  activeLabelId = null,
  onSelectLabel,
}: {
  selectedStructureId: string | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  systemOpacity: number;
  explodedAmount: number;
  isolatedStructureId: string | null;
  showLabels: boolean;
  hiddenStructureIds: Set<string>;
  cutawayActive: boolean;
  fertilizationStage: number; // 1 to 5
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/ovum-cell-biomedical.glb');
  const groupRef = useRef<THREE.Group>(null);
  const spermRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Smooth medical section plane (slices anterior hemisphere cleanly when cutawayActive is true)
  const clippingPlanes = useMemo(() => {
    if (!cutawayActive) return [];
    // Clip along coronal plane (Z > 0.05) to expose internal stratification
    return [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.05)];
  }, [cutawayActive]);

  useFrame((_state, delta) => {
    if (groupRef.current && explodedAmount === 0) {
      groupRef.current.rotation.y += delta * 0.035;
    }

    // Animate fertilizing sperm progress towards oolemma
    if (spermRef.current) {
      const targetDist =
        fertilizationStage === 1
          ? 2.1
          : fertilizationStage === 2
          ? 1.48
          : fertilizationStage === 3
          ? 1.10
          : fertilizationStage === 4
          ? 0.95
          : 0.65;
      spermRef.current.position.x = THREE.MathUtils.lerp(spermRef.current.position.x, targetDist, 0.06);
    }
  });

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of OVUM_STRUCTURES) {
      map.set(s.id, s);
    }
    return map;
  }, []);

  const getOpacity = (id: string, defaultAlpha = 1.0) => {
    if (hiddenStructureIds.has(id)) return 0;
    if (isolatedStructureId && isolatedStructureId !== id) return 0.05;
    if (selectedStructureId && selectedStructureId !== id) {
      return Math.max(0.12, systemOpacity * defaultAlpha * 0.35);
    }
    return systemOpacity * defaultAlpha;
  };

  const getEmissive = (id: string, baseColor: string) => {
    if (hoveredId === id) return '#ffffff';
    if (selectedStructureId === id) return baseColor;
    return '#000000';
  };

  const getEmissiveIntensity = (id: string) => {
    if (hoveredId === id) return 0.55;
    if (selectedStructureId === id) return 0.85;
    return 0;
  };

  // Find all meshes and groups from GLB
  const elements = useMemo(() => {
    const map = new Map<string, THREE.Object3D>();
    scene.traverse((obj) => {
      if (obj.name && (obj.name === 'corona-radiata' || obj.name === 'cortical-granules' || obj.name === 'metaphase-ii-spindle' || (obj as THREE.Mesh).isMesh)) {
        map.set(obj.name, obj);
      }
    });
    return map;
  }, [scene]);

  const renderStructure = (id: string, defaultAlpha = 1.0) => {
    const obj = elements.get(id);
    if (!obj || hiddenStructureIds.has(id)) return null;

    const struct = structureMap.get(id);
    const baseColor = struct?.color || '#ec4899';
    const opacity = getOpacity(id, defaultAlpha);

    const offset = struct?.explodedOffset || [0, 0, 0];
    const posX = offset[0] * explodedAmount;
    const posY = offset[1] * explodedAmount;
    const posZ = offset[2] * explodedAmount;

    // Apply clipping planes to outer concentric shells when cutaway is active
    const shouldClip = cutawayActive && (id === 'corona-radiata' || id === 'zona-pellucida' || id === 'perivitelline-space' || id === 'oolemma');

    return (
      <group
        key={id}
        position={[posX, posY, posZ]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStructure(struct || null);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(id);
        }}
        onPointerOut={() => setHoveredId(null)}
      >
        {obj instanceof THREE.Mesh ? (
          <mesh geometry={obj.geometry}>
            <meshStandardMaterial
              color={baseColor}
              roughness={0.35}
              metalness={0.08}
              transparent={opacity < 0.98}
              opacity={opacity}
              emissive={getEmissive(id, baseColor)}
              emissiveIntensity={getEmissiveIntensity(id)}
              clippingPlanes={shouldClip ? clippingPlanes : []}
              clipShadows={true}
              side={THREE.DoubleSide}
            />
          </mesh>
        ) : (
          <primitive object={obj.clone(true)} />
        )}
      </group>
    );
  };

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 1. CORONA RADIATA (Follicular Cumulus Granulosa Mantle) */}
      {renderStructure('corona-radiata', 0.88)}

      {/* 2. ZONA PELLUCIDA (Thick Glycoprotein Coat) */}
      {renderStructure('zona-pellucida', 0.52)}

      {/* 3. PERIVITELLINE SPACE & FIRST POLAR BODY */}
      {renderStructure('perivitelline-space', 0.25)}
      {renderStructure('first-polar-body')}

      {/* 4. OOLEMMA & CORTICAL GRANULES */}
      {renderStructure('oolemma', 0.78)}
      {renderStructure('cortical-granules')}

      {/* 5. OOPLASM & METAPHASE II SPINDLE */}
      {renderStructure('ooplasm', 0.90)}
      {renderStructure('metaphase-ii-spindle')}

      {/* 6. FERTILIZING SPERM DEMONSTRATOR */}
      <group ref={spermRef} position={[2.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh scale={[0.12, 0.08, 0.18]}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.25, 12]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.65, 0]}>
          <cylinderGeometry args={[0.03, 0.01, 0.65, 12]} />
          <meshStandardMaterial color="#06b6d4" roughness={0.3} />
        </mesh>
      </group>

      {/* 3D Leader Line Labels */}
      {showLabels &&
        labels.map((lbl) => {
          if (!lbl.visible) return null;
          if (isolatedStructureId && isolatedStructureId !== lbl.structureId) return null;
          if (hiddenStructureIds.has(lbl.structureId)) return null;

          const struct = structureMap.get(lbl.structureId);
          const offset = struct?.explodedOffset || [0, 0, 0];
          const dynamicAnchor: [number, number, number] = [
            lbl.anchorPosition[0] + offset[0] * explodedAmount,
            lbl.anchorPosition[1] + offset[1] * explodedAmount,
            lbl.anchorPosition[2] + offset[2] * explodedAmount,
          ];

          return (
            <Global3DLeaderLineLabel
              key={lbl.id}
              label={{ ...lbl, anchorPosition: dynamicAnchor }}
              isActive={activeLabelId === lbl.id}
              onClick={() => onSelectLabel && onSelectLabel(lbl)}
            />
          );
        })}
    </group>
  );
}

// ---------------------------------------------------------------------------
// 2. MAIN COMPONENT: Ovum3DCanvas
// ---------------------------------------------------------------------------

export const Ovum3DCanvas: React.FC<Ovum3DCanvasProps> = ({
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  rightPanelOpen = false,
  labels = [],
  activeLabelId = null,
  onSelectLabel,
}) => {
  const [cutawayActive, setCutawayActive] = useState<boolean>(false);
  const [fertilizationStage, setFertilizationStage] = useState<number>(1);
  const [isPlayingFertilization, setIsPlayingFertilization] = useState<boolean>(false);
  const [simTab, setSimTab] = useState<'fertilization' | 'polyspermy'>('fertilization');

  // Auto-play fertilization sequence
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isPlayingFertilization) {
      timer = setInterval(() => {
        setFertilizationStage((prev) => (prev >= 5 ? 1 : prev + 1));
      }, 2200);
    }
    return () => clearInterval(timer);
  }, [isPlayingFertilization]);

  const fertilizationStages = [
    {
      stage: 1,
      title: '1. Corona Radiata Dispersal',
      mechanism: 'Hyaluronidase Action',
      desc: 'Capacitated hyperactivated sperm uses surface hyaluronidase (PH-20) to dissolve the extracellular hyaluronic acid cement linking cumulus cells.',
    },
    {
      stage: 2,
      title: '2. Zona Pellucida Binding & Acrosome Reaction',
      mechanism: 'ZP3 / ZP4 Receptor Engagement',
      desc: 'Sperm plasma membrane binds to ZP3 and ZP4 glycoproteins, triggering calcium influx and exocytosis of acrosin to digest a focal pathway through the zona.',
    },
    {
      stage: 3,
      title: '3. Oolemma Binding & Fusion',
      mechanism: 'Izumo1 (Sperm) – Juno (Oocyte) Lock',
      desc: 'Equatorial segment of sperm binds Juno receptor and CD9 tetraspanins on the oolemma. Plasma membranes fuse; sperm nucleus and centriole enter the ooplasm.',
    },
    {
      stage: 4,
      title: '4. Cortical Reaction (Polyspermy Block)',
      mechanism: 'Calcium Wave & Ovoperoxidase Hardening',
      desc: 'PLC-zeta from sperm causes intracellular calcium oscillations. 130+ cortical granules exocytose into perivitelline space, cleaving ZP2 and destroying ZP3 (zona hardening).',
    },
    {
      stage: 5,
      title: '5. Meiosis II Resumption & Syngamy',
      mechanism: 'Second Polar Body Extrusion',
      desc: 'Metaphase II arrest broken via MPF destruction. Chromatids separate, extruding the 2nd Polar Body. Male and female pronuclei replicate DNA and unite.',
    },
  ];

  return (
    <div className="relative w-full h-full bg-[#030712] select-none overflow-hidden">
      {/* 3D WebGL Canvas */}
      <ResponsiveCanvas
        camera={{ position: [0, 2.2, 4.8], fov: 42 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          localClippingEnabled: true,
        }}
      >
        <color attach="background" args={['#030712']} />
        <ambientLight intensity={0.95} />
        <directionalLight position={[6, 8, 5]} intensity={1.6} castShadow />
        <directionalLight position={[-6, -4, -4]} intensity={0.7} color="#ec4899" />
        <pointLight position={[0, 4, 0]} intensity={0.8} color="#ffffff" />

        <Suspense
          fallback={
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.2, 16, 16]} />
              <meshBasicMaterial color="#ec4899" wireframe />
            </mesh>
          }
        >
          <Center>
            <OvumOrganModel
              selectedStructureId={selectedStructureId}
              onSelectStructure={onSelectStructure}
              systemOpacity={systemOpacity}
              explodedAmount={explodedAmount}
              isolatedStructureId={isolatedStructureId}
              showLabels={showLabels}
              hiddenStructureIds={hiddenStructureIds}
              cutawayActive={cutawayActive}
              fertilizationStage={fertilizationStage}
              labels={labels}
              activeLabelId={activeLabelId}
              onSelectLabel={onSelectLabel}
            />
          </Center>
        </Suspense>

        <OrbitControls
          enableDamping
          dampingFactor={0.06}
          minDistance={1.2}
          maxDistance={8.5}
          maxPolarAngle={Math.PI / 1.05}
        />
      </ResponsiveCanvas>

      {/* Floating Anatomical View Mode Selector */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-slate-900/90 border border-slate-800 backdrop-blur-md p-1 rounded-full shadow-xl">
        <button
          onClick={() => setCutawayActive(false)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            !cutawayActive
              ? 'bg-pink-600 text-white shadow-md shadow-pink-900/40'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Inspect intact cellular ovum with complete follicular corona radiata"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Intact Ovum</span>
        </button>
        <button
          onClick={() => setCutawayActive(true)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            cutawayActive
              ? 'bg-pink-600 text-white shadow-md shadow-pink-900/40'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Open controlled anatomical section to reveal concentric internal layers and Metaphase II spindle"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Anatomical Section</span>
        </button>
      </div>

      {/* ---------------------------------------------------------------------
          GLOBAL SIMULATION PANEL: HUMAN OVUM & FERTILISATION LAB
         --------------------------------------------------------------------- */}
      <GlobalSimulationPanel
        title="Human Ovum & Fertilisation Sequence"
        icon={<Sparkles className="w-4 h-4 text-pink-400" />}
        accentColor="rose"
        rightPanelOpen={rightPanelOpen}
        defaultMinimized={false}
      >
        <div className="flex flex-col gap-2 w-72 sm:w-80 text-xs">
          {/* Sub-Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setSimTab('fertilization')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                simTab === 'fertilization' ? 'bg-pink-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Fertilisation (1–5)
            </button>
            <button
              onClick={() => setSimTab('polyspermy')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                simTab === 'polyspermy' ? 'bg-pink-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Polyspermy Defense
            </button>
          </div>

          {/* TAB 1: 5-STAGE FERTILISATION SEQUENCE */}
          {simTab === 'fertilization' && (
            <div className="flex flex-col gap-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-pink-400 font-mono uppercase tracking-wider">
                  Stage {fertilizationStage} of 5
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setIsPlayingFertilization(!isPlayingFertilization)}
                    className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-pink-700/80 hover:bg-pink-600 text-white font-medium transition-colors"
                  >
                    <Play className={`w-3 h-3 ${isPlayingFertilization ? 'animate-pulse text-amber-300' : ''}`} />
                    {isPlayingFertilization ? 'Pause' : 'Auto-Play'}
                  </button>
                  <button
                    onClick={() => {
                      setIsPlayingFertilization(false);
                      setFertilizationStage(1);
                    }}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    title="Reset to Stage 1"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Stage Detail Card */}
              <div className="bg-[#140b19] p-2 rounded border border-pink-900/60">
                <div className="font-semibold text-pink-300 text-xs">
                  {fertilizationStages[fertilizationStage - 1].title}
                </div>
                <div className="text-[10px] text-amber-300 font-mono mt-0.5">
                  Mechanism: {fertilizationStages[fertilizationStage - 1].mechanism}
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                  {fertilizationStages[fertilizationStage - 1].desc}
                </p>
              </div>

              {/* Step Navigation Controls */}
              <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-800">
                <button
                  disabled={fertilizationStage <= 1}
                  onClick={() => setFertilizationStage((prev) => Math.max(1, prev - 1))}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[10px] text-slate-300 font-medium"
                >
                  Previous
                </button>
                <div className="flex gap-1">
                  {fertilizationStages.map((s) => (
                    <button
                      key={s.stage}
                      onClick={() => setFertilizationStage(s.stage)}
                      className={`w-4 h-4 rounded-full text-[9px] font-bold ${
                        fertilizationStage === s.stage
                          ? 'bg-pink-500 text-white'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {s.stage}
                    </button>
                  ))}
                </div>
                <button
                  disabled={fertilizationStage >= 5}
                  onClick={() => setFertilizationStage((prev) => Math.min(5, prev + 1))}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[10px] text-slate-300 font-medium"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: POLYSPERMY BLOCK & MEIOTIC ARREST */}
          {simTab === 'polyspermy' && (
            <div className="flex flex-col gap-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-pink-400 font-mono uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Dual Block to Polyspermy
              </span>
              <div className="bg-[#140b19] p-2 rounded border border-slate-800 text-[11px] text-slate-300 leading-relaxed flex flex-col gap-1.5">
                <div>
                  <strong className="text-cyan-300">1. Fast Block (Transient):</strong> In marine models, membrane depolarisation from -70 mV to +20 mV prevents second sperm fusion. In humans, rapid membrane shedding of Juno receptors within 30–45 minutes prevents subsequent sperm docking.
                </div>
                <div>
                  <strong className="text-pink-300">2. Slow Block (Cortical Reaction):</strong> Wave of IP3-mediated calcium release prompts 130+ cortical granules to exocytose ovoperoxidase and protease enzymes into the perivitelline space, permanently cleaving ZP2 and crosslinking the zona matrix (zona pellucida hardening).
                </div>
              </div>
              <div className="p-1.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400">
                <strong className="text-amber-300">Developmental Status:</strong> Arrested at <span className="text-white font-medium">Metaphase II</span> by maturation promoting factor (MPF). Completes meiosis only after fertilisation!
              </div>
            </div>
          )}
        </div>
      </GlobalSimulationPanel>
    </div>
  );
};

preloadValidatedGLTF('/models/learning-lab/ovum-cell-biomedical.glb');
