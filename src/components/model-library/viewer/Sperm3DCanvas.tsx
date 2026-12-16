import React, { useRef, useMemo, useState, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls, Center } from '@react-three/drei';
import { useValidatedGLTF, preloadValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { SPERM_STRUCTURES } from '../../../data/biologicalLibrary/models/bio006SpermData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Play, Pause, RotateCcw, Activity, Zap, Compass, Sliders, Move } from 'lucide-react';

export type SpermMotilityPattern = 'progressive' | 'hyperactivated' | 'sluggish';

interface Sperm3DCanvasProps {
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
// 1. BIOMEDICAL SPERM 3D MODEL WITH DEFORMABLE FLAGELLAR TRAVELLING WAVE
// ---------------------------------------------------------------------------

function SpermOrganModel({
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  isPlaying,
  waveSpeed,
  motilityPattern,
  swimForward,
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
  isPlaying: boolean;
  waveSpeed: number;
  motilityPattern: SpermMotilityPattern;
  swimForward: boolean;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/sperm-cell-biomedical.glb');
  const entireSpermRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const flagellumMeshRef = useRef<THREE.Mesh>(null);
  const axonemeMeshRef = useRef<THREE.Mesh>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const timeRef = useRef<number>(0);
  const forwardZRef = useRef<number>(0);

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of SPERM_STRUCTURES) {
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
    if (hoveredId === id) return 0.6;
    if (selectedStructureId === id) return 0.9;
    return 0;
  };

  // Find all head meshes from GLB
  const meshes = useMemo(() => {
    const map = new Map<string, THREE.Mesh>();
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        map.set(obj.name, obj as THREE.Mesh);
      }
    });
    return map;
  }, [scene]);

  // Number of sample segments along the flexible flagellum
  const spineSegments = 36;
  const flagellumLength = 4.8;
  const baseZ = -0.25; // neck boundary

  // Dynamic flagellar wave update
  useFrame((_state, delta) => {
    if (isPlaying) {
      const speedMultiplier =
        motilityPattern === 'sluggish' ? 0.75 : motilityPattern === 'hyperactivated' ? 3.0 : 2.0;
      timeRef.current += delta * waveSpeed * speedMultiplier;

      // Forward propulsion in response to flagellar beat
      if (swimForward && explodedAmount === 0) {
        const forwardVel = (motilityPattern === 'sluggish' ? 0.4 : motilityPattern === 'hyperactivated' ? 1.6 : 1.0) * waveSpeed;
        forwardZRef.current = (forwardZRef.current + delta * forwardVel) % 8.0;
      }
    }

    if (entireSpermRef.current) {
      if (swimForward && explodedAmount === 0) {
        entireSpermRef.current.position.z = 2.5 - forwardZRef.current;
      } else {
        entireSpermRef.current.position.z = 0.8;
      }
    }

    // Biologically informed continuous travelling wave calculation
    if (explodedAmount < 0.2) {
      const k = motilityPattern === 'hyperactivated' ? 2.6 : 1.8; // wave number along flagellum
      const maxAmp = motilityPattern === 'hyperactivated' ? 0.55 : motilityPattern === 'sluggish' ? 0.12 : 0.35;
      const omega = timeRef.current * 4.0;

      // Sample curve points along flagellar spine
      const spinePoints: THREE.Vector3[] = [];
      for (let i = 0; i <= spineSegments; i++) {
        const u = i / spineSegments; // 0 (base) to 1 (tip)
        const z = baseZ - u * flagellumLength;

        // Amplitude grows power-law from base toward tip
        const amp = Math.pow(u, 1.35) * maxAmp;
        const phase = u * k * Math.PI * 2 - omega;

        // Primary transverse wave (X)
        const x = Math.sin(phase) * amp;

        // Subtle 3D helical component (Y) for natural chiral roll
        const y = motilityPattern === 'hyperactivated'
          ? Math.cos(phase * 1.4) * amp * 0.45
          : Math.cos(phase) * amp * 0.18;

        spinePoints.push(new THREE.Vector3(x, y, z));
      }

      // Generate smooth CatmullRom spline through the spine points
      const curve = new THREE.CatmullRomCurve3(spinePoints);

      // Rebuild flagellum tube geometry
      if (flagellumMeshRef.current) {
        flagellumMeshRef.current.geometry.dispose();
        flagellumMeshRef.current.geometry = new THREE.TubeGeometry(curve, 48, 0.048, 12, false);
      }
      if (axonemeMeshRef.current) {
        axonemeMeshRef.current.geometry.dispose();
        axonemeMeshRef.current.geometry = new THREE.TubeGeometry(curve, 48, 0.022, 8, false);
      }

      // Subtle coordinated counter-yaw of the head (precession balancing flagellar bend)
      if (headGroupRef.current) {
        headGroupRef.current.rotation.y = -Math.sin(-omega) * 0.055;
        headGroupRef.current.rotation.x = Math.cos(-omega) * 0.035;
      }
    }
  });

  const renderHeadMesh = (id: string, defaultAlpha = 1.0) => {
    const mesh = meshes.get(id);
    if (!mesh || hiddenStructureIds.has(id)) return null;

    const struct = structureMap.get(id);
    const baseColor = struct?.color || '#38bdf8';
    const opacity = getOpacity(id, defaultAlpha);

    const offset = struct?.explodedOffset || [0, 0, 0];
    const posX = offset[0] * explodedAmount;
    const posY = offset[1] * explodedAmount;
    const posZ = offset[2] * explodedAmount;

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
        <mesh geometry={mesh.geometry}>
          <meshStandardMaterial
            color={baseColor}
            roughness={0.32}
            metalness={0.12}
            transparent={opacity < 0.98}
            opacity={opacity}
            emissive={getEmissive(id, baseColor)}
            emissiveIntensity={getEmissiveIntensity(id)}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    );
  };

  // Initial flagellar curve
  const initialCurve = useMemo(() => {
    const pts = [
      new THREE.Vector3(0, 0, baseZ),
      new THREE.Vector3(0, 0, baseZ - flagellumLength * 0.5),
      new THREE.Vector3(0, 0, baseZ - flagellumLength),
    ];
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  return (
    <group ref={entireSpermRef} position={[0, 0, 0.8]}>
      {/* 1. HEAD & NECK ASSEMBLY (Rigid, Preserved Geometry with Natural Precession) */}
      <group ref={headGroupRef}>
        {renderHeadMesh('acrosome')}
        {renderHeadMesh('nucleus')}
        {renderHeadMesh('plasma-membrane', 0.45)}
        {renderHeadMesh('connecting-piece')}
      </group>

      {/* 2. MIDPIECE & CONTINUOUS DEFORMABLE FLAGELLUM */}
      {/* Midpiece Mitochondrial Sheath & Core */}
      {renderHeadMesh('midpiece')}
      {renderHeadMesh('mitochondrial-sheath')}

      {/* Dynamic travelling-wave flagellum tube (Principal piece & End piece) */}
      {!hiddenStructureIds.has('principal-piece') && (
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelectStructure(structureMap.get('principal-piece') || null);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId('principal-piece');
          }}
          onPointerOut={() => setHoveredId(null)}
        >
          <mesh ref={flagellumMeshRef}>
            <tubeGeometry args={[initialCurve, 48, 0.048, 12, false]} />
            <meshStandardMaterial
              color="#06b6d4"
              roughness={0.3}
              metalness={0.15}
              transparent={getOpacity('principal-piece') < 0.98}
              opacity={getOpacity('principal-piece')}
              emissive={getEmissive('principal-piece', '#06b6d4')}
              emissiveIntensity={getEmissiveIntensity('principal-piece')}
            />
          </mesh>
        </group>
      )}

      {/* Central 9+2 Axoneme core */}
      {!hiddenStructureIds.has('axoneme') && (
        <mesh ref={axonemeMeshRef}>
          <tubeGeometry args={[initialCurve, 48, 0.022, 8, false]} />
          <meshStandardMaterial
            color="#10b981"
            roughness={0.35}
            metalness={0.2}
            transparent={getOpacity('axoneme') < 0.98}
            opacity={getOpacity('axoneme')}
            emissive={getEmissive('axoneme', '#10b981')}
            emissiveIntensity={getEmissiveIntensity('axoneme')}
          />
        </mesh>
      )}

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
// 2. MAIN COMPONENT: Sperm3DCanvas
// ---------------------------------------------------------------------------

export const Sperm3DCanvas: React.FC<Sperm3DCanvasProps> = ({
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
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [waveSpeed, setWaveSpeed] = useState<number>(1.0);
  const [motilityPattern, setMotilityPattern] = useState<SpermMotilityPattern>('progressive');
  const [swimForward, setSwimForward] = useState<boolean>(false);
  const [simTab, setSimTab] = useState<'motility' | 'transit'>('motility');
  const [transitStep, setTransitStep] = useState<number>(1);

  const transitSteps = [
    {
      step: 1,
      title: 'Vaginal Deposition & Coagulation',
      ph: 'pH 4.0 (acidic)',
      desc: '200–300 million sperm deposited in posterior fornix. Seminal plasma buffers acidic vaginal secretions; semenogelin coagulum liquefies via PSA within 20–30 minutes.',
    },
    {
      step: 2,
      title: 'Cervical Mucus Filtration',
      ph: 'pH 7.0–8.5',
      desc: 'Mid-cycle estrogen creates watery, threadable mucus (Spinnbarkeit). Parallel micellar channels filter abnormal/sluggish sperm; only progressive sperm penetrate.',
    },
    {
      step: 3,
      title: 'Uterine Cavity Transit',
      ph: 'Chemo-attractive',
      desc: 'Myometrial contractions stimulated by seminal prostaglandins propel sperm across the uterine lumen. Maternal leukocytes phagocytose excess sperm.',
    },
    {
      step: 4,
      title: 'Uterotubal Junction (UTJ) Gating',
      ph: 'Strict barrier',
      desc: 'Narrow anatomical and immunological sphincter selects highest-quality sperm expressing ADAM3 and GPI-anchored surface proteins.',
    },
    {
      step: 5,
      title: 'Tubal Isthmus Reservoir & Capacitation',
      ph: 'Oviduct fluid',
      desc: 'Sperm bind to oviductal epithelial cilia. Cholesterol efflux and protein kinase A (PKA) activation trigger hyperactivation and acrosomal priming.',
    },
    {
      step: 6,
      title: 'Ampullary Fertilisation Site',
      ph: 'Progesterone gradient',
      desc: 'Progesterone released by cumulus cells chemoattracts sperm into the ampulla; CatSper calcium channels open, inducing whiplash hyperactivation to pierce the zona pellucida.',
    },
  ];

  return (
    <div className="relative w-full h-full bg-[#030712] select-none overflow-hidden">
      {/* 3D WebGL Canvas */}
      <ResponsiveCanvas
        camera={{ position: [0, 2.2, 5.2], fov: 42 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#030712']} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />
        <directionalLight position={[-5, -4, -4]} intensity={0.65} color="#38bdf8" />
        <pointLight position={[0, 3, 0]} intensity={0.7} color="#ffffff" />

        <Suspense
          fallback={
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.2, 16, 16]} />
              <meshBasicMaterial color="#38bdf8" wireframe />
            </mesh>
          }
        >
          <Center>
            <SpermOrganModel
              selectedStructureId={selectedStructureId}
              onSelectStructure={onSelectStructure}
              systemOpacity={systemOpacity}
              explodedAmount={explodedAmount}
              isolatedStructureId={isolatedStructureId}
              showLabels={showLabels}
              hiddenStructureIds={hiddenStructureIds}
              isPlaying={isPlaying}
              waveSpeed={waveSpeed}
              motilityPattern={motilityPattern}
              swimForward={swimForward}
              labels={labels}
              activeLabelId={activeLabelId}
              onSelectLabel={onSelectLabel}
            />
          </Center>
        </Suspense>

        <OrbitControls
          enableDamping
          dampingFactor={0.06}
          minDistance={1.0}
          maxDistance={8.5}
          maxPolarAngle={Math.PI / 1.05}
        />
      </ResponsiveCanvas>

      {/* Floating Swimming Mode Toggle (Stationary vs Forward Swimming) */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-slate-900/90 border border-slate-800 backdrop-blur-md p-1 rounded-full shadow-xl">
        <button
          onClick={() => setSwimForward(false)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            !swimForward
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/40'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Inspect stationary sperm with continuous travelling wave flagellar motility"
        >
          <span>Stationary View</span>
        </button>
        <button
          onClick={() => setSwimForward(true)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            swimForward
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/40'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Propel sperm forward through fluid medium via flagellar thrust"
        >
          <Move className="w-3.5 h-3.5" />
          <span>Forward Propulsion</span>
        </button>
      </div>

      {/* ---------------------------------------------------------------------
          GLOBAL SIMULATION PANEL: SPERM DYNAMICS & FERTILISATION LAB
         --------------------------------------------------------------------- */}
      <GlobalSimulationPanel
        title="Sperm Dynamics & Reproductive Transit"
        icon={<Activity className="w-4 h-4 text-cyan-400" />}
        accentColor="cyan"
        rightPanelOpen={rightPanelOpen}
        defaultMinimized={false}
      >
        <div className="flex flex-col gap-2 w-72 sm:w-80 text-xs">
          {/* Sub-Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setSimTab('motility')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                simTab === 'motility' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Flagellar Motility
            </button>
            <button
              onClick={() => setSimTab('transit')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                simTab === 'transit' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tract Transit (1–6)
            </button>
          </div>

          {/* TAB 1: FLAGELLAR MOTILITY CONTROLS */}
          {simTab === 'motility' && (
            <div className="flex flex-col gap-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400" />
                  Travelling Wave Engine
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                    title={isPlaying ? 'Pause Wave' : 'Start Wave'}
                  >
                    {isPlaying ? <Pause className="w-3 h-3 text-amber-400" /> : <Play className="w-3 h-3 text-emerald-400" />}
                  </button>
                  <button
                    onClick={() => {
                      setIsPlaying(true);
                      setWaveSpeed(1.0);
                      setMotilityPattern('progressive');
                    }}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    title="Reset to Normal Motility"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Motility Pattern Selector */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400">Clinical Motility Classification (WHO 6th):</span>
                <div className="grid grid-cols-3 gap-1">
                  {[
                    { id: 'progressive', label: 'Progressive', desc: 'Forward swimming' },
                    { id: 'hyperactivated', label: 'Hyperactivated', desc: 'Capacitated whiplash' },
                    { id: 'sluggish', label: 'Sluggish', desc: 'Asthenozoospermia' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setMotilityPattern(p.id as SpermMotilityPattern)}
                      className={`py-1 px-1 rounded text-[10px] font-medium border text-center transition-all ${
                        motilityPattern === p.id
                          ? 'bg-cyan-600/90 text-white border-cyan-400'
                          : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wave Speed Slider */}
              <div className="flex flex-col gap-1 pt-1 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Sliders className="w-3 h-3 text-cyan-400" />
                    Beat Frequency:
                  </span>
                  <span className="font-mono text-cyan-300">{(waveSpeed * 28).toFixed(0)} Hz</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="2.5"
                  step="0.1"
                  value={waveSpeed}
                  onChange={(e) => setWaveSpeed(parseFloat(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-800 h-1 rounded cursor-pointer"
                />
              </div>

              {/* Travelling wave description */}
              <div className="bg-[#0b1329] p-2 rounded border border-slate-800 text-[10px] text-slate-300 leading-relaxed">
                <strong className="text-amber-300">Propulsive Wave Mechanics:</strong> A sinusoidal travelling bend originates at the neck/midpiece transition and propagates toward the tip, with amplitude growing from base ($5\%$) to end piece ($100\%$). Viscous drag produces forward propulsion.
              </div>
            </div>
          )}

          {/* TAB 2: TRACT TRANSIT SIMULATION */}
          {simTab === 'transit' && (
            <div className="flex flex-col gap-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider flex items-center gap-1">
                  <Compass className="w-3 h-3 text-cyan-400" />
                  Stage {transitStep} of 6: Transit
                </span>
                <span className="text-[10px] text-amber-300 font-mono">{transitSteps[transitStep - 1].ph}</span>
              </div>

              {/* Step Card */}
              <div className="bg-[#0b1329] p-2 rounded border border-cyan-900/60">
                <div className="font-semibold text-cyan-300 text-xs flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-cyan-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {transitStep}
                  </span>
                  {transitSteps[transitStep - 1].title}
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                  {transitSteps[transitStep - 1].desc}
                </p>
              </div>

              {/* Step Navigation Controls */}
              <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-800">
                <button
                  disabled={transitStep <= 1}
                  onClick={() => setTransitStep((prev) => Math.max(1, prev - 1))}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[10px] text-slate-300 font-medium"
                >
                  Previous
                </button>
                <div className="flex gap-1">
                  {transitSteps.map((s) => (
                    <button
                      key={s.step}
                      onClick={() => setTransitStep(s.step)}
                      className={`w-4 h-4 rounded-full text-[9px] font-bold ${
                        transitStep === s.step
                          ? 'bg-cyan-500 text-black'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {s.step}
                    </button>
                  ))}
                </div>
                <button
                  disabled={transitStep >= 6}
                  onClick={() => setTransitStep((prev) => Math.min(6, prev + 1))}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[10px] text-slate-300 font-medium"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </GlobalSimulationPanel>
    </div>
  );
};

preloadValidatedGLTF('/models/learning-lab/sperm-cell-biomedical.glb');
