import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls, Center } from '@react-three/drei';
import { useValidatedGLTF, preloadValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { BRAIN_STRUCTURES } from '../../../data/biologicalLibrary/models/bio005BrainData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Brain, Play, Sparkles, RefreshCw, Eye, Scissors, AlertCircle } from 'lucide-react';

export type BrainViewMode = 'segmented' | 'surface';

interface Brain3DCanvasProps {
  hierarchyLevel: BiologicalHierarchyLevel;
  viewMode?: BrainViewMode;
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
// 0. SURFACE MODEL: Authentic NIH 3D Print Exchange Human Brain (3DPX-021160)
// ---------------------------------------------------------------------------

function NihBrainSurfaceModel({
  systemOpacity,
  sagittalCutaway,
}: {
  systemOpacity: number;
  sagittalCutaway: boolean;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/brain-nih3d.glb');
  const groupRef = useRef<THREE.Group>(null);

  const clipPlanes = useMemo(() => {
    if (!sagittalCutaway) return [];
    // Slice right hemisphere along longitudinal fissure (X > 0) to expose medial anatomy
    return [new THREE.Plane(new THREE.Vector3(1, 0, 0), 0.02)];
  }, [sagittalCutaway]);

  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.transparent = systemOpacity < 0.98;
          mat.opacity = systemOpacity;
          mat.side = THREE.DoubleSide;
          mat.clippingPlanes = clipPlanes;
          mat.clipShadows = true;
          mat.needsUpdate = true;
        }
      }
    });
  }, [scene, systemOpacity, clipPlanes]);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <group ref={groupRef} scale={[2.42, 2.42, 2.42]} position={[-0.005, -0.5, -0.14]}>
      <primitive object={scene} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// 1. SEGMENTED ANATOMICAL 3D BRAIN MODEL (Allen Brain Atlas / HuBMAP Reference)
// ---------------------------------------------------------------------------

function BrainSegmentedModel({
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  sagittalCutaway,
  activePathwayStep: _activePathwayStep = 1,
  isPlayingCircuit: _isPlayingCircuit = false,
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
  sagittalCutaway: boolean;
  activePathwayStep: number;
  isPlayingCircuit?: boolean;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/brain-segmented-allen.glb');
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of BRAIN_STRUCTURES) {
      map.set(s.id, s);
    }
    return map;
  }, []);

  const clipPlanes = useMemo(() => {
    if (!sagittalCutaway) return [];
    return [new THREE.Plane(new THREE.Vector3(1, 0, 0), 0.02)];
  }, [sagittalCutaway]);

  useFrame((_state, delta) => {
    if (groupRef.current && explodedAmount === 0) {
      groupRef.current.rotation.y += delta * 0.045;
    }
  });

  const getOpacity = (id: string) => {
    if (hiddenStructureIds.has(id)) return 0;
    if (isolatedStructureId && isolatedStructureId !== id) return 0.05;
    if (selectedStructureId && selectedStructureId !== id) {
      return Math.max(0.12, systemOpacity * 0.35);
    }
    return systemOpacity;
  };

  const getEmissive = (id: string, baseColor: string) => {
    if (hoveredId === id) return '#ffffff';
    if (selectedStructureId === id) return baseColor;
    return '#000000';
  };

  const getEmissiveIntensity = (id: string) => {
    if (hoveredId === id) return 0.6;
    if (selectedStructureId === id) return 0.85;
    return 0;
  };

  // Find all meshes in the scene and attach interactive properties
  const structureMeshes = useMemo(() => {
    const list: { name: string; mesh: THREE.Mesh; structure?: BiologicalStructure }[] = [];
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        const struct = structureMap.get(m.name);
        list.push({ name: m.name, mesh: m, structure: struct });
      }
    });
    return list;
  }, [scene, structureMap]);

  return (
    <group ref={groupRef} position={[0, -0.15, 0]}>
      {structureMeshes.map(({ name, mesh, structure }) => {
        if (hiddenStructureIds.has(name)) return null;
        const struct = structure || structureMap.get(name);
        const baseColor = struct?.color || '#94a3b8';
        const opacity = getOpacity(name);

        const explodedOffset = struct?.explodedOffset || [0, 0, 0];
        const posX = explodedOffset[0] * explodedAmount;
        const posY = explodedOffset[1] * explodedAmount;
        const posZ = explodedOffset[2] * explodedAmount;

        // Clip outer cortical lobes when sagittal cutaway is enabled
        const isCortical = name === 'frontal-lobe' || name === 'parietal-lobe' || name === 'temporal-lobe' || name === 'occipital-lobe';
        const meshClipPlanes = sagittalCutaway && isCortical ? clipPlanes : [];

        return (
          <group
            key={name}
            position={[posX, posY, posZ]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectStructure(struct || null);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId(name);
            }}
            onPointerOut={() => setHoveredId(null)}
          >
            <mesh geometry={mesh.geometry}>
              <meshStandardMaterial
                color={baseColor}
                roughness={0.38}
                metalness={0.12}
                transparent={opacity < 0.98}
                opacity={opacity}
                emissive={getEmissive(name, baseColor)}
                emissiveIntensity={getEmissiveIntensity(name)}
                clippingPlanes={meshClipPlanes}
                clipShadows={true}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}

      {/* 3D Leader Line Labels */}
      {showLabels &&
        labels.map((lbl) => {
          if (!lbl.visible) return null;
          if (isolatedStructureId && isolatedStructureId !== lbl.structureId) return null;
          if (hiddenStructureIds.has(lbl.structureId)) return null;

          const struct = structureMap.get(lbl.structureId);
          const isSelected = selectedStructureId === lbl.structureId;
          const isActive = activeLabelId === lbl.id;
          const offset = struct?.explodedOffset || [0, 0, 0];
          const explodedOffset: [number, number, number] = [
            offset[0] * explodedAmount,
            offset[1] * explodedAmount,
            offset[2] * explodedAmount,
          ];

          return (
            <Global3DLeaderLineLabel
              key={lbl.id}
              label={lbl}
              structure={struct}
              isSelected={isSelected}
              isActive={isActive}
              explodedOffset={explodedOffset}
              onClick={() => {
                if (struct) onSelectStructure(struct);
                if (onSelectLabel) onSelectLabel(lbl);
              }}
            />
          );
        })}
    </group>
  );
}

// ---------------------------------------------------------------------------
// 2. ERROR BOUNDARY & RECOVERABLE FALLBACK
// ---------------------------------------------------------------------------

interface BrainErrorBoundaryProps {
  children: React.ReactNode;
  onRetry: () => void;
}

interface BrainErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class BrainErrorBoundary extends React.Component<BrainErrorBoundaryProps, BrainErrorBoundaryState> {
  constructor(props: BrainErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: any): BrainErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || '3D WebGL rendering error' };
  }

  componentDidCatch(error: any, info: any) {
    console.error('[BioSphere 3D Brain] Rendering Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#030712] text-slate-200">
          <div className="w-14 h-14 rounded-2xl bg-rose-950/80 border border-rose-800 flex items-center justify-center text-rose-400 mb-4 shadow-xl">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h4 className="text-base font-bold text-slate-100">3D Brain Model Notice</h4>
          <p className="text-xs text-slate-400 max-w-md mt-1.5 leading-relaxed">
            WebGL encountered an issue initializing the 3D scene. You can retry initializing the hardware-accelerated 3D view.
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, errorMessage: '' });
              this.props.onRetry();
            }}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-2 shadow-lg shadow-cyan-950 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload 3D Brain</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// 3. MAIN COMPONENT: Brain3DCanvas
// ---------------------------------------------------------------------------

export const Brain3DCanvas: React.FC<Brain3DCanvasProps> = ({
  viewMode = 'segmented',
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
  const [retryKey, setRetryKey] = useState<number>(0);
  const [sagittalCutaway, setSagittalCutaway] = useState<boolean>(false);
  const [eduTab, setEduTab] = useState<'lobes' | 'circuit' | 'memory'>('lobes');
  const [pathwayStep, setPathwayStep] = useState<number>(1);
  const [isPlayingCircuit, setIsPlayingCircuit] = useState<boolean>(false);

  // Auto-step circuit simulation
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (isPlayingCircuit) {
      timer = setInterval(() => {
        setPathwayStep((prev) => (prev >= 6 ? 1 : prev + 1));
      }, 1600);
    }
    return () => clearInterval(timer);
  }, [isPlayingCircuit]);

  const circuitSteps = [
    {
      step: 1,
      name: 'Sensory Input & Thalamic Gating',
      structureId: 'thalamus',
      desc: 'All conscious sensory inputs (tactile, visual, auditory) arrive at the thalamus for filtering before reaching the neocortex.',
    },
    {
      step: 2,
      name: 'Primary Sensory Processing',
      structureId: 'parietal-lobe',
      desc: 'Somatic sensation reaches postcentral gyrus (S1); visual cues decode in occipital V1; auditory signals map in temporal Heschl’s gyri.',
    },
    {
      step: 3,
      name: 'Limbic Appraisal & Memory Context',
      structureId: 'hippocampus',
      desc: 'Hippocampus compares input against stored episodic memories; amygdala stamps emotional salience and threat detection.',
    },
    {
      step: 4,
      name: 'Prefrontal Executive Decision-Making',
      structureId: 'frontal-lobe',
      desc: 'Prefrontal cortex evaluates behavioral context, formulates goal-directed motor strategies, and coordinates working memory.',
    },
    {
      step: 5,
      name: 'Cerebellar Timing & Precision Tuning',
      structureId: 'cerebellum',
      desc: 'Cerebellum computes motor error prediction via climbing fibers, fine-tuning timing, force, and muscular synergy.',
    },
    {
      step: 6,
      name: 'Pyramidal Motor Execution via Brainstem',
      structureId: 'brainstem',
      desc: 'Upper motor neurons descend through internal capsule, decussate in medullary pyramids, and execute voluntary movement.',
    },
  ];

  return (
    <div className="relative w-full h-full bg-[#030712] select-none overflow-hidden">
      <BrainErrorBoundary key={retryKey} onRetry={() => setRetryKey((k) => k + 1)}>
        {/* 3D WebGL Canvas */}
        <ResponsiveCanvas
          camera={{ position: [0, 1.2, 3.8], fov: 45 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            localClippingEnabled: true,
          }}
        >
        <color attach="background" args={['#030712']} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[6, 8, 5]} intensity={1.6} castShadow />
        <directionalLight position={[-6, -4, -4]} intensity={0.7} color="#38bdf8" />
        <pointLight position={[0, 4, 0]} intensity={0.8} color="#ffffff" />

        <Suspense
          fallback={
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.2, 16, 16]} />
              <meshBasicMaterial color="#06b6d4" wireframe />
            </mesh>
          }
        >
          <Center>
            {viewMode === 'surface' ? (
              <NihBrainSurfaceModel
                systemOpacity={systemOpacity}
                sagittalCutaway={sagittalCutaway}
              />
            ) : (
              <BrainSegmentedModel
                selectedStructureId={selectedStructureId}
                onSelectStructure={onSelectStructure}
                systemOpacity={systemOpacity}
                explodedAmount={explodedAmount}
                isolatedStructureId={isolatedStructureId}
                showLabels={showLabels}
                hiddenStructureIds={hiddenStructureIds}
                sagittalCutaway={sagittalCutaway}
                activePathwayStep={pathwayStep}
                isPlayingCircuit={isPlayingCircuit}
                labels={labels}
                activeLabelId={activeLabelId}
                onSelectLabel={onSelectLabel}
              />
            )}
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
    </BrainErrorBoundary>

      {/* Floating Sagittal Section / Medial Cutaway Toggle */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-slate-900/90 border border-slate-800 backdrop-blur-md p-1 rounded-full shadow-xl">
        <button
          onClick={() => setSagittalCutaway(false)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            !sagittalCutaway
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/40'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Inspect intact bilateral brain hemispheres and cortex"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Intact Brain</span>
        </button>
        <button
          onClick={() => setSagittalCutaway(true)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            sagittalCutaway
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/40'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Open sagittal midline section to expose medial face, corpus callosum, thalamus, and ventricles"
        >
          <Scissors className="w-3.5 h-3.5" />
          <span>Sagittal Midline Section</span>
        </button>
      </div>

      {/* ---------------------------------------------------------------------
          GLOBAL SIMULATION PANEL: BRAIN NEURAL FUNCTION & LOBE EXPLORER
         --------------------------------------------------------------------- */}
      <GlobalSimulationPanel
        title="Brain Neural Function & Lobe Explorer"
        icon={<Brain className="w-4 h-4 text-cyan-400" />}
        accentColor="cyan"
        rightPanelOpen={rightPanelOpen}
        defaultMinimized={false}
      >
        <div className="flex flex-col gap-2 w-72 sm:w-80 text-xs">
          {/* Sub-Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setEduTab('lobes')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                eduTab === 'lobes' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Major Lobes
            </button>
            <button
              onClick={() => setEduTab('circuit')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                eduTab === 'circuit' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Neural Circuit
            </button>
            <button
              onClick={() => setEduTab('memory')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                eduTab === 'memory' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              LTP & Memory
            </button>
          </div>

          {/* TAB 1: MAJOR LOBES & REGIONS */}
          {eduTab === 'lobes' && (
            <div className="flex flex-col gap-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider">
                Select Structure to Inspect
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'frontal-lobe', name: 'Frontal Lobe', color: 'border-cyan-500/50 hover:bg-cyan-950/40 text-cyan-300' },
                  { id: 'parietal-lobe', name: 'Parietal Lobe', color: 'border-blue-500/50 hover:bg-blue-950/40 text-blue-300' },
                  { id: 'temporal-lobe', name: 'Temporal Lobe', color: 'border-violet-500/50 hover:bg-violet-950/40 text-violet-300' },
                  { id: 'occipital-lobe', name: 'Occipital Lobe', color: 'border-pink-500/50 hover:bg-pink-950/40 text-pink-300' },
                  { id: 'cerebellum', name: 'Cerebellum', color: 'border-emerald-500/50 hover:bg-emerald-950/40 text-emerald-300' },
                  { id: 'brainstem', name: 'Brainstem', color: 'border-amber-500/50 hover:bg-amber-950/40 text-amber-300' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      const match = BRAIN_STRUCTURES.find((s) => s.id === item.id);
                      if (match) onSelectStructure(match);
                    }}
                    className={`py-1 px-2 text-[11px] rounded border text-left font-medium transition-all ${item.color} ${
                      selectedStructureId === item.id ? 'ring-1 ring-white bg-slate-800' : 'bg-slate-900/80'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                Click any lobe above or directly tap the 3D model to highlight structures and view high-yield medical notes.
              </p>
            </div>
          )}

          {/* TAB 2: SENSORY-MOTOR CIRCUIT */}
          {eduTab === 'circuit' && (
            <div className="flex flex-col gap-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider">
                  Step {pathwayStep} of 6: Signal Pathway
                </span>
                <button
                  onClick={() => setIsPlayingCircuit(!isPlayingCircuit)}
                  className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-cyan-700/80 hover:bg-cyan-600 text-white font-medium transition-colors"
                >
                  <Play className={`w-3 h-3 ${isPlayingCircuit ? 'animate-pulse text-amber-300' : ''}`} />
                  {isPlayingCircuit ? 'Pause' : 'Auto-Play'}
                </button>
              </div>

              {/* Step Detail Card */}
              <div className="bg-[#0b1329] p-2 rounded border border-cyan-900/60">
                <div className="font-semibold text-cyan-300 text-xs flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-cyan-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {pathwayStep}
                  </span>
                  {circuitSteps[pathwayStep - 1].name}
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                  {circuitSteps[pathwayStep - 1].desc}
                </p>
              </div>

              {/* Step Navigation Controls */}
              <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-800">
                <button
                  disabled={pathwayStep <= 1}
                  onClick={() => setPathwayStep((prev) => Math.max(1, prev - 1))}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[10px] text-slate-300 font-medium"
                >
                  Previous
                </button>
                <div className="flex gap-1">
                  {circuitSteps.map((s) => (
                    <button
                      key={s.step}
                      onClick={() => setPathwayStep(s.step)}
                      className={`w-4 h-4 rounded-full text-[9px] font-bold ${
                        pathwayStep === s.step
                          ? 'bg-cyan-500 text-black'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {s.step}
                    </button>
                  ))}
                </div>
                <button
                  disabled={pathwayStep >= 6}
                  onClick={() => setPathwayStep((prev) => Math.min(6, prev + 1))}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[10px] text-slate-300 font-medium"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: LONG-TERM POTENTIATION & MEMORY */}
          {eduTab === 'memory' && (
            <div className="flex flex-col gap-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Hippocampus & Synaptic Plasticity
              </span>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                <strong className="text-amber-300">Long-Term Potentiation (LTP):</strong> Persistent strengthening of synapses based on recent patterns of activity. High-frequency stimulation of Schaffer collaterals expels Mg²⁺ from NMDA receptors, driving Ca²⁺ influx and exocytosis of extra AMPA receptors into the postsynaptic membrane.
              </p>
              <div className="bg-[#0b1329] p-2 rounded border border-slate-800 text-[10px] text-slate-400 flex flex-col gap-1">
                <div>• <strong className="text-cyan-300">Declarative Memory:</strong> Hippocampus and entorhinal cortex.</div>
                <div>• <strong className="text-emerald-300">Procedural Motor Memory:</strong> Cerebellum and basal ganglia.</div>
                <div>• <strong className="text-orange-300">Emotional Fear Memory:</strong> Basolateral amygdala.</div>
              </div>
            </div>
          )}
        </div>
      </GlobalSimulationPanel>
    </div>
  );
};

preloadValidatedGLTF('/models/learning-lab/brain-segmented-allen.glb');
preloadValidatedGLTF('/models/learning-lab/brain-nih3d.glb');
