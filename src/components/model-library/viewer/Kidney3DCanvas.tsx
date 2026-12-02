import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { KIDNEY_STRUCTURES } from '../../../data/biologicalLibrary/models/bio010KidneyData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Activity, Scissors, Filter, Droplet } from 'lucide-react';

export type KidneyViewMode = 'coronal_section' | 'external' | 'nephron';

interface Kidney3DCanvasProps {
  hierarchyLevel: BiologicalHierarchyLevel;
  viewMode?: KidneyViewMode;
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
// 1. KIDNEY 3D MODEL COMPONENT
// ---------------------------------------------------------------------------

function KidneyMeshModel({
  viewMode = 'coronal_section',
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  labels = [],
  activeLabelId = null,
  onSelectLabel,
  isCoronalCutaway = true,
}: {
  viewMode?: KidneyViewMode;
  selectedStructureId: string | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  systemOpacity: number;
  explodedAmount: number;
  isolatedStructureId: string | null;
  showLabels: boolean;
  hiddenStructureIds: Set<string>;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
  isCoronalCutaway?: boolean;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/kidney-biomedical.glb');
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of KIDNEY_STRUCTURES) {
      map.set(s.id, s);
    }
    return map;
  }, []);

  // Idle gentle rotation
  useFrame((_state, delta) => {
    if (groupRef.current && explodedAmount === 0) {
      groupRef.current.rotation.y += delta * 0.045;
    }
  });

  // Coronal section clipping plane (Z > 0) to cut away the anterior half and reveal internal pyramids
  const clipPlanes = useMemo(() => {
    if (viewMode === 'external') return [];
    if (!isCoronalCutaway && viewMode !== 'coronal_section') return [];
    // Clip positive Z to expose interior coronal face
    return [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.12)];
  }, [viewMode, isCoronalCutaway]);

  const getOpacity = (id: string) => {
    if (hiddenStructureIds.has(id)) return 0;
    if (isolatedStructureId && isolatedStructureId !== id) return 0.05;

    // View mode specific transparency
    if (viewMode === 'external') {
      if (id === 'renal-capsule') return Math.min(systemOpacity, 0.85);
      if (['renal-medulla', 'renal-papillae', 'major-calyces'].includes(id)) {
        return 0; // Hide deep internal structures in external mode
      }
    } else if (viewMode === 'nephron') {
      // In nephron mode, ghost gross kidney to emphasize microscopic unit
      if (id !== 'nephron-unit') {
        return Math.min(systemOpacity, 0.15);
      }
    } else {
      // In coronal_section mode, ghost the capsule so internal cortex & pyramids shine
      if (id === 'renal-capsule') return Math.min(systemOpacity, 0.15);
    }

    if (selectedStructureId && selectedStructureId !== id) {
      return Math.max(0.15, systemOpacity * 0.4);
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
    <group ref={groupRef} position={[0, 0, 0]}>
      {structureMeshes.map(({ name, mesh, structure }) => {
        if (hiddenStructureIds.has(name)) return null;
        const struct = structure || structureMap.get(name);
        const baseColor = struct?.color || '#991b1b';
        const opacity = getOpacity(name);

        const explodedOffset = struct?.explodedOffset || [0, 0, 0];
        const posX = explodedOffset[0] * explodedAmount;
        const posY = explodedOffset[1] * explodedAmount;
        const posZ = explodedOffset[2] * explodedAmount;

        // Apply coronal cutaway clipping plane only to the outer cortex and capsule
        const isCuttable = name === 'renal-cortex' || name === 'renal-capsule';
        const activeClip = isCuttable ? clipPlanes : [];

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
                roughness={0.4}
                metalness={0.1}
                transparent={opacity < 0.98}
                opacity={opacity}
                emissive={getEmissive(name, baseColor)}
                emissiveIntensity={getEmissiveIntensity(name)}
                clippingPlanes={activeClip}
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
// 2. MAIN KIDNEY 3D CANVAS COMPONENT
// ---------------------------------------------------------------------------

export const Kidney3DCanvas: React.FC<Kidney3DCanvasProps> = ({
  hierarchyLevel: _hierarchyLevel,
  viewMode = 'coronal_section',
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  rightPanelOpen = true,
  labels = [],
  activeLabelId = null,
  onSelectLabel,
}) => {
  const [activeTab, setActiveTab] = useState<'filtration' | 'countercurrent' | 'raas'>('filtration');
  const [isCoronalCutaway, setIsCoronalCutaway] = useState(true);

  return (
    <div className="relative w-full h-full bg-[#030712] overflow-hidden select-none">
      <Canvas
        camera={{ position: [0.0, 0.0, 5.8], fov: 38 }}
        gl={{ antialias: true, alpha: true, localClippingEnabled: true }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />
        <directionalLight position={[-5, 4, -5]} intensity={0.8} />
        <pointLight position={[0, -2, 2]} intensity={0.65} />

        <Suspense fallback={null}>
          <KidneyMeshModel
            viewMode={viewMode}
            selectedStructureId={selectedStructureId}
            onSelectStructure={onSelectStructure}
            systemOpacity={systemOpacity}
            explodedAmount={explodedAmount}
            isolatedStructureId={isolatedStructureId}
            showLabels={showLabels}
            hiddenStructureIds={hiddenStructureIds}
            labels={labels}
            activeLabelId={activeLabelId}
            onSelectLabel={onSelectLabel}
            isCoronalCutaway={isCoronalCutaway}
          />
        </Suspense>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={1.2}
          maxDistance={12.0}
          maxPolarAngle={Math.PI / 1.05}
        />
      </Canvas>

      {/* Floating Status & Physiological Badge */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="flex items-center gap-2 bg-[#090e1f]/90 backdrop-blur-md border border-cyan-800/60 p-2 px-3 rounded-xl shadow-xl text-xs">
          <Filter className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-semibold text-cyan-200">Glomerular Filtration Rate (GFR)</span>
          <span className="font-mono text-cyan-400 font-bold ml-1.5">125 mL/min</span>
          <span className="text-[10px] text-slate-400 border-l border-slate-700 pl-2 ml-1">
            180 L/day Ultrafiltered
          </span>
        </div>

        <div className="flex items-center gap-2 bg-[#090e1f]/90 backdrop-blur-md border border-amber-800/60 p-2 px-3 rounded-xl shadow-xl text-xs">
          <Droplet className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-semibold text-amber-200">Daily Urine Volume</span>
          <span className="font-mono text-amber-400 font-bold ml-1.5">1.5 L/day</span>
          <span className="text-[10px] text-emerald-400 border-l border-slate-700 pl-2 ml-1">
            99.2% Reabsorbed
          </span>
        </div>

        {/* Coronal Cutaway Toggle */}
        <button
          onClick={() => setIsCoronalCutaway((prev) => !prev)}
          className={`flex items-center gap-2 p-2 px-3 rounded-xl text-xs font-semibold backdrop-blur-md border shadow-xl transition-all cursor-pointer ${
            isCoronalCutaway
              ? 'bg-rose-950/80 border-rose-500/60 text-rose-200'
              : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:text-white'
          }`}
        >
          <Scissors className="w-3.5 h-3.5" />
          <span>{isCoronalCutaway ? 'Coronal Cutaway Active' : 'Enable Coronal Cutaway'}</span>
        </button>
      </div>

      {/* Global Simulation Panel */}
      <GlobalSimulationPanel
        title="Renal Physiology & Nephron Simulator"
        icon={<Activity className="w-4 h-4 text-emerald-400" />}
        accentColor="emerald"
        rightPanelOpen={rightPanelOpen}
        defaultMinimized={true}
      >
        <div className="flex flex-col gap-2 w-72 sm:w-80 text-xs">
          {/* Sub-Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setActiveTab('filtration')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                activeTab === 'filtration' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Glomerular GFR
            </button>
            <button
              onClick={() => setActiveTab('countercurrent')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                activeTab === 'countercurrent' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Countercurrent
            </button>
            <button
              onClick={() => setActiveTab('raas')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                activeTab === 'raas' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              RAAS Endocrine
            </button>
          </div>

          {activeTab === 'filtration' && (
            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="bg-cyan-950/40 border border-cyan-800/50 p-2.5 rounded-xl">
                <span className="font-bold text-cyan-300 block mb-1">Net Filtration Pressure (NFP = 10 mmHg):</span>
                <div className="space-y-1 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Glomerular Hydrostatic (P_GC):</span>
                    <span className="text-cyan-400 font-bold">+55 mmHg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Bowman's Hydrostatic (P_BS):</span>
                    <span className="text-rose-400 font-bold">-15 mmHg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Glomerular Oncotic (π_GC):</span>
                    <span className="text-rose-400 font-bold">-30 mmHg</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-800">
                    <span className="text-emerald-300 font-bold font-sans">NFP = 55 - (15 + 30):</span>
                    <span className="text-emerald-400 font-bold">+10 mmHg</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl text-[11px] space-y-1">
                <div className="font-semibold text-slate-200">Tubular Reabsorption Breakdown:</div>
                <ul className="list-disc list-inside space-y-0.5 text-[10px] text-slate-400">
                  <li><strong className="text-slate-200">PCT:</strong> 65% H2O, 65% Na+, 100% Glucose & Amino Acids.</li>
                  <li><strong className="text-slate-200">Loop of Henle:</strong> 15% H2O, 25% Na+ (Countercurrent).</li>
                  <li><strong className="text-slate-200">DCT & Collecting Duct:</strong> Hormonally tuned by Aldosterone & ADH.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'countercurrent' && (
            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="bg-purple-950/40 border border-purple-800/50 p-2.5 rounded-xl">
                <span className="font-bold text-purple-300 block mb-1">Corticomedullary Osmotic Gradient:</span>
                <p className="text-[11px] leading-relaxed">
                  Maintains an osmotic gradient from <strong>300 mOsm/kg</strong> in the outer cortex up to <strong>1,200 mOsm/kg</strong> at the medullary hairpin papilla.
                </p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl text-[11px] space-y-1.5">
                <div>
                  <span className="text-blue-400 font-bold">Descending Thin Limb:</span>
                  <p className="text-[10px] text-slate-400">Permeable to water via AQP1, impermeable to solutes. Tubular fluid concentrates to 1200 mOsm/kg.</p>
                </div>
                <div>
                  <span className="text-amber-400 font-bold">Ascending Thick Limb (TAL):</span>
                  <p className="text-[10px] text-slate-400">Impermeable to water. Active Na+-K+-2Cl- (NKCC2) cotransport pumps salt into interstitium (diluting segment, 100 mOsm/kg).</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'raas' && (
            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="bg-rose-950/40 border border-rose-800/50 p-2.5 rounded-xl">
                <span className="font-bold text-rose-300 block mb-1">Renin-Angiotensin-Aldosterone System:</span>
                <p className="text-[11px] leading-relaxed">
                  Juxtaglomerular Apparatus (JGA) senses reduced perfusion or tubular NaCl, releasing <strong>Renin</strong> to convert Angiotensinogen → Angiotensin I → Angiotensin II.
                </p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl text-[11px] space-y-1 text-[10px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Angiotensin II:</span>
                  <span className="text-slate-200">Eff. arteriolar constriction, ↑ Na+</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Aldosterone:</span>
                  <span className="text-slate-200">Principle cells: ↑ Na+ reabsorb, ↑ K+ secret</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">ADH (Vasopressin):</span>
                  <span className="text-slate-200">Aquaporin-2 insertion in Collecting Duct</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </GlobalSimulationPanel>
    </div>
  );
};

