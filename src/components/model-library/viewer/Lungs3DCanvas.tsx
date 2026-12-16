import React, { useRef, useMemo, useState, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls } from '@react-three/drei';
import { useValidatedGLTF, preloadValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { LUNGS_STRUCTURES } from '../../../data/biologicalLibrary/models/bio008LungsData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Wind, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';

export type LungsViewMode = 'segmented' | 'airway' | 'alveolar';

interface Lungs3DCanvasProps {
  hierarchyLevel: BiologicalHierarchyLevel;
  viewMode?: LungsViewMode;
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
// 1. ERROR BOUNDARY
// ---------------------------------------------------------------------------

interface LungsErrorBoundaryProps {
  children: React.ReactNode;
  onRetry: () => void;
}

class LungsErrorBoundary extends React.Component<LungsErrorBoundaryProps, { hasError: boolean }> {
  constructor(props: LungsErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#030712] text-slate-200">
          <div className="w-14 h-14 rounded-2xl bg-rose-950/80 border border-rose-800 flex items-center justify-center text-rose-400 mb-4 shadow-xl">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h4 className="text-base font-bold text-slate-100">3D Lungs Model Notice</h4>
          <p className="text-xs text-slate-400 max-w-md mt-1.5 leading-relaxed">
            WebGL encountered an issue initializing the 3D scene. You can retry initializing the hardware-accelerated 3D view.
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onRetry();
            }}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-2 shadow-lg shadow-cyan-950 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload 3D Lungs</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// 2. MAIN 3D LUNGS MODEL COMPONENT
// ---------------------------------------------------------------------------

function LungsOrganModel({
  viewMode,
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  isBreathing,
  breathRate,
  labels = [],
  activeLabelId = null,
  onSelectLabel,
}: {
  viewMode: LungsViewMode;
  selectedStructureId: string | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  systemOpacity: number;
  explodedAmount: number;
  isolatedStructureId: string | null;
  showLabels: boolean;
  hiddenStructureIds: Set<string>;
  isBreathing: boolean;
  breathRate: number;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/lungs-biomedical.glb');
  const groupRef = useRef<THREE.Group>(null);
  const breathTimeRef = useRef<number>(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of LUNGS_STRUCTURES) {
      map.set(s.id, s);
      if (s.meshName) map.set(s.meshName, s);
    }
    const artStruct = map.get('pulmonary-arteries');
    if (artStruct) map.set('left-pulmonary-artery', artStruct);
    const veinStruct = map.get('pulmonary-veins');
    if (veinStruct) map.set('left-superior-pulmonary-vein', veinStruct);
    return map;
  }, []);

  // Collect all relevant named meshes from scene
  const meshes = useMemo(() => {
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

  // Dynamic Tidal Respiration Simulation Frame Loop
  useFrame((_state, delta) => {
    if (groupRef.current) {
      if (isBreathing) {
        // Respiratory cycle frequency: breathRate (e.g. 15 breaths/min -> 0.25 Hz)
        const freq = (breathRate / 60) * Math.PI * 2;
        breathTimeRef.current += delta * freq;
        // Tidal volume expansion wave: 1.0 at FRC to 1.08 at end-inspiration
        const tidalWave = Math.sin(breathTimeRef.current);
        const expansion = 1.0 + tidalWave * 0.045;
        // Diaphragmatic vertical displacement
        groupRef.current.scale.set(expansion, 1.0 + tidalWave * 0.065, expansion);
        groupRef.current.position.y = -tidalWave * 0.035;
      } else {
        groupRef.current.scale.set(1, 1, 1);
        groupRef.current.position.y = 0;
      }

      // Gentle continuous turntable rotation when not exploded
      if (explodedAmount === 0 && !isolatedStructureId) {
        groupRef.current.rotation.y += delta * 0.04;
      }
    }
  });

  const getOpacity = (name: string, isLobe: boolean, _isAirway: boolean) => {
    if (hiddenStructureIds.has(name)) return 0;
    if (isolatedStructureId && isolatedStructureId !== name) return 0.05;

    // In 'airway' mode, ghost the outer lobes to highlight internal tracheobronchial arborization
    if (viewMode === 'airway') {
      if (isLobe) return 0.12;
      return 1.0;
    }

    if (selectedStructureId && selectedStructureId !== name) {
      return Math.max(0.18, systemOpacity * 0.45);
    }
    return systemOpacity;
  };

  const getEmissive = (name: string, baseColor: string) => {
    if (hoveredId === name) return '#ffffff';
    if (selectedStructureId === name) return baseColor;
    return '#000000';
  };

  const getEmissiveIntensity = (name: string) => {
    if (hoveredId === name) return 0.6;
    if (selectedStructureId === name) return 0.85;
    return 0;
  };

  return (
    <group ref={groupRef} position={[0, -0.2, 0]}>
      {meshes.map(({ name, mesh, structure }) => {
        // Filter out microscopic alveolar units in gross organ mode, and vice-versa
        const isAlveolarMesh = name.startsWith('alveol') || name === 'terminal-bronchiole';
        if (viewMode !== 'alveolar' && isAlveolarMesh) return null;
        if (viewMode === 'alveolar' && !isAlveolarMesh) return null;

        const struct = structure || structureMap.get(name);
        const isLobe = name.includes('-lobe');
        const isAirway = name.includes('bronch') || name === 'trachea' || name === 'carina';
        const baseColor = struct?.color || (mesh.material as THREE.MeshStandardMaterial)?.color?.getHexString() ? `#${(mesh.material as THREE.MeshStandardMaterial).color.getHexString()}` : '#f472b6';
        const opacity = getOpacity(name, isLobe, isAirway);

        const explodedOffset = struct?.explodedOffset || [0, 0, 0];
        const posX = (explodedOffset[0] || 0) * explodedAmount;
        const posY = (explodedOffset[1] || 0) * explodedAmount;
        const posZ = (explodedOffset[2] || 0) * explodedAmount;

        // In alveolar mode, center the microscopic unit
        const adjustedPos: [number, number, number] = viewMode === 'alveolar'
          ? [mesh.position.x, mesh.position.y + 2.5, mesh.position.z]
          : [mesh.position.x + posX, mesh.position.y + posY, mesh.position.z + posZ];

        return (
          <group
            key={name}
            position={adjustedPos}
            rotation={mesh.rotation}
            scale={mesh.scale}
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
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}

      {/* 3D Leader Line Labels */}
      {showLabels &&
        viewMode !== 'alveolar' &&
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
// 3. MAIN COMPONENT: Lungs3DCanvas
// ---------------------------------------------------------------------------

export const Lungs3DCanvas: React.FC<Lungs3DCanvasProps> = ({
  hierarchyLevel,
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
  const [isBreathing, setIsBreathing] = useState<boolean>(true);
  const [breathRate, setBreathRate] = useState<number>(15); // standard adult resting 15 breaths/min
  const [eduTab, setEduTab] = useState<'ventilation' | 'lobes' | 'gas_exchange'>('ventilation');

  // Sync hierarchy level with view mode
  const activeViewMode: LungsViewMode = hierarchyLevel === 'cell' ? 'alveolar' : viewMode;

  return (
    <div className="relative w-full h-full bg-[#030712] select-none overflow-hidden">
      <LungsErrorBoundary key={retryKey} onRetry={() => setRetryKey((k) => k + 1)}>
        {/* 3D WebGL Canvas */}
        <ResponsiveCanvas
          camera={{ position: [0, 0.0, 6.2], fov: 38 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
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
                <sphereGeometry args={[0.25, 24, 24]} />
                <meshStandardMaterial color="#f472b6" wireframe transparent opacity={0.6} />
              </mesh>
            }
          >
            <LungsOrganModel
              viewMode={activeViewMode}
              selectedStructureId={selectedStructureId}
              onSelectStructure={onSelectStructure}
              systemOpacity={systemOpacity}
              explodedAmount={explodedAmount}
              isolatedStructureId={isolatedStructureId}
              showLabels={showLabels}
              hiddenStructureIds={hiddenStructureIds}
              isBreathing={isBreathing}
              breathRate={breathRate}
              labels={labels}
              activeLabelId={activeLabelId}
              onSelectLabel={onSelectLabel}
            />
          </Suspense>

          <OrbitControls
            enableDamping
            dampingFactor={0.06}
            minDistance={1.2}
            maxDistance={12.0}
            maxPolarAngle={Math.PI / 1.05}
          />
        </ResponsiveCanvas>
      </LungsErrorBoundary>

      {/* Floating Ventilation Status Badge */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-slate-900/90 border border-slate-800 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs shadow-xl">
        <span className={`w-2 h-2 rounded-full ${isBreathing ? 'bg-cyan-400 animate-pulse' : 'bg-slate-500'}`} />
        <span className="text-slate-200 font-medium">Tidal Respiration:</span>
        <span className="text-cyan-400 font-mono font-bold">{isBreathing ? `${breathRate} BPM` : 'Paused'}</span>
        <button
          onClick={() => setIsBreathing(!isBreathing)}
          className="ml-2 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 transition-colors"
        >
          {isBreathing ? 'Pause' : 'Resume'}
        </button>
      </div>

      {/* ---------------------------------------------------------------------
          GLOBAL SIMULATION PANEL: PULMONARY DYNAMICS & RESPIRATORY PHYSIOLOGY
         --------------------------------------------------------------------- */}
      <GlobalSimulationPanel
        title="Pulmonary Ventilation & Gas Exchange"
        icon={<Wind className="w-4 h-4 text-cyan-400" />}
        accentColor="cyan"
        rightPanelOpen={rightPanelOpen}
        defaultMinimized={true}
      >
        <div className="flex flex-col gap-2 w-72 sm:w-80 text-xs">
          {/* Sub-Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setEduTab('ventilation')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                eduTab === 'ventilation' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Ventilation
            </button>
            <button
              onClick={() => setEduTab('lobes')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                eduTab === 'lobes' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Lobar Anatomy
            </button>
            <button
              onClick={() => setEduTab('gas_exchange')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                eduTab === 'gas_exchange' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Alveolar O₂/CO₂
            </button>
          </div>

          {/* TAB 1: TIDAL VENTILATION & MECHANICS */}
          {eduTab === 'ventilation' && (
            <div className="flex flex-col gap-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300 font-medium">Respiratory Rate:</span>
                <span className="text-cyan-400 font-mono font-bold">{breathRate} breaths/min</span>
              </div>
              <input
                type="range"
                min="8"
                max="32"
                step="1"
                value={breathRate}
                onChange={(e) => setBreathRate(parseInt(e.target.value, 10))}
                className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded"
              />
              <div className="flex justify-between text-[9px] text-slate-500">
                <span>Bradypnea (8)</span>
                <span>Eupnea (12–16)</span>
                <span>Tachypnea (32)</span>
              </div>

              <div className="bg-[#0b1329] p-2 rounded border border-cyan-900/60 text-[10px] space-y-1">
                <div>• <strong className="text-cyan-300">Inspiration (Active):</strong> Diaphragm descent (75% work) + external intercostals → intrapleural pressure drops to -8 cm H₂O.</div>
                <div>• <strong className="text-emerald-300">Expiration (Passive):</strong> Elastic recoil of alveolar elastin fibers returns pressure to -5 cm H₂O.</div>
                <div>• <strong className="text-amber-300">Tidal Volume (Vt):</strong> ~500 mL per normal resting breath.</div>
              </div>
            </div>
          )}

          {/* TAB 2: LOBAR ANATOMY & ASYMMETRY */}
          {eduTab === 'lobes' && (
            <div className="flex flex-col gap-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider">
                Select Lobe to Highlight
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'right-superior-lobe', name: 'Right Superior Lobe', color: 'border-pink-500/50 hover:bg-pink-950/40 text-pink-300' },
                  { id: 'right-middle-lobe', name: 'Right Middle Lobe', color: 'border-rose-500/50 hover:bg-rose-950/40 text-rose-300' },
                  { id: 'right-inferior-lobe', name: 'Right Inferior Lobe', color: 'border-red-500/50 hover:bg-red-950/40 text-red-300' },
                  { id: 'left-superior-lobe', name: 'Left Superior + Lingula', color: 'border-fuchsia-500/50 hover:bg-fuchsia-950/40 text-fuchsia-300' },
                  { id: 'left-inferior-lobe', name: 'Left Inferior Lobe', color: 'border-purple-500/50 hover:bg-purple-950/40 text-purple-300' },
                  { id: 'trachea', name: 'Trachea & Carina', color: 'border-cyan-500/50 hover:bg-cyan-950/40 text-cyan-300' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      const match = LUNGS_STRUCTURES.find((s) => s.id === item.id);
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
                Right lung has 3 lobes (horizontal + oblique fissures). Left lung has 2 lobes, Cardiac Notch, and Lingula.
              </p>
            </div>
          )}

          {/* TAB 3: ALVEOLAR O2/CO2 GAS EXCHANGE */}
          {eduTab === 'gas_exchange' && (
            <div className="flex flex-col gap-1.5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
              <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Alveolar-Capillary Diffusion Barrier
              </span>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                <strong className="text-cyan-300">Fick's Law of Diffusion:</strong> Gas transfer rate is proportional to surface area (~80 m²) and partial pressure gradient, and inversely proportional to membrane thickness (0.5 µm).
              </p>
              <div className="bg-[#0b1329] p-2 rounded border border-slate-800 text-[10px] text-slate-400 flex flex-col gap-1">
                <div>• <strong className="text-blue-400">Oxygen Influx:</strong> Alveolar PO₂ = 104 mmHg → Venous blood PO₂ = 40 mmHg (ΔP = 64 mmHg).</div>
                <div>• <strong className="text-red-400">CO₂ Efflux:</strong> Venous blood PCO₂ = 45 mmHg → Alveolar PCO₂ = 40 mmHg (ΔP = 5 mmHg). CO₂ is 20× more soluble than O₂!</div>
                <div>• <strong className="text-emerald-400">Surfactant (DPPC):</strong> Secreted by Type II pneumocytes to prevent atelectasis at low lung volume.</div>
              </div>
            </div>
          )}
        </div>
      </GlobalSimulationPanel>
    </div>
  );
};

preloadValidatedGLTF('/models/learning-lab/lungs-biomedical.glb');
