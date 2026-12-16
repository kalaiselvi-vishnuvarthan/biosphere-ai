import React, { useRef, useMemo, useState, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls } from '@react-three/drei';
import { useValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { LIVER_STRUCTURES } from '../../../data/biologicalLibrary/models/bio009LiverData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Droplet, Waves } from 'lucide-react';

export type LiverViewMode = 'segmented' | 'vascular' | 'lobule';

interface Liver3DCanvasProps {
  hierarchyLevel: BiologicalHierarchyLevel;
  viewMode?: LiverViewMode;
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
// 1. LIVER 3D MODEL COMPONENT
// ---------------------------------------------------------------------------

function LiverMeshModel({
  viewMode = 'segmented',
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
  isSimulatingBile: _isSimulatingBile = true,
  isSimulatingCirculation = true,
}: {
  viewMode?: LiverViewMode;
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
  isSimulatingBile?: boolean;
  isSimulatingCirculation?: boolean;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/liver-biomedical.glb');
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of LIVER_STRUCTURES) {
      map.set(s.id, s);
    }
    return map;
  }, []);

  // Subtle metabolic pulse simulation
  useFrame((state) => {
    if (groupRef.current && explodedAmount === 0 && isSimulatingCirculation) {
      const pulse = Math.sin(state.clock.elapsedTime * 1.5) * 0.008;
      groupRef.current.scale.set(1 + pulse, 1 + pulse, 1 + pulse);
    }
  });

  const getOpacity = (id: string) => {
    if (hiddenStructureIds.has(id)) return 0;
    if (isolatedStructureId && isolatedStructureId !== id) return 0.05;

    // View mode specific transparency
    if (viewMode === 'vascular') {
      // In vascular mode, ghost the lobes so deep portal triad & IVC shine
      if (['right-lobe', 'left-lobe', 'falciform-ligament', 'bare-area'].includes(id)) {
        return Math.min(systemOpacity, 0.22);
      }
    } else if (viewMode === 'lobule') {
      // In lobule mode, ghost gross liver to highlight the microscopic unit
      if (id !== 'hepatic-lobule') {
        return Math.min(systemOpacity, 0.18);
      }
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
    <group ref={groupRef} position={[0, -0.05, 0]}>
      {structureMeshes.map(({ name, mesh, structure }) => {
        if (hiddenStructureIds.has(name)) return null;

        // Never render microscopic lobule geometry during gross organ views (eliminating blocks/intersections)
        const isLobulePart = name.startsWith('hepatic-lobule') || name === 'central-vein' || name.startsWith('mesh_');
        if (viewMode !== 'lobule' && isLobulePart) return null;
        if (viewMode === 'lobule' && !isLobulePart) return null;

        const struct = structure || structureMap.get(name);
        const baseColor = struct?.color || '#9a3412';
        const rawOpacity = getOpacity(name);

        // Falciform ligament is a thin, delicate, translucent peritoneal fold
        const isFalciform = name === 'falciform-ligament';
        const opacity = isFalciform ? Math.min(rawOpacity, 0.62) : rawOpacity;

        const explodedOffset = struct?.explodedOffset || [0, 0, 0];
        const posX = explodedOffset[0] * explodedAmount;
        const posY = explodedOffset[1] * explodedAmount;
        const posZ = explodedOffset[2] * explodedAmount;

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
                color={isFalciform ? '#f1f5f9' : baseColor}
                roughness={isFalciform ? 0.2 : 0.38}
                metalness={isFalciform ? 0.02 : 0.08}
                transparent={isFalciform || opacity < 0.98}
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
// 2. MAIN LIVER 3D CANVAS COMPONENT
// ---------------------------------------------------------------------------

export const Liver3DCanvas: React.FC<Liver3DCanvasProps> = ({
  hierarchyLevel: _hierarchyLevel,
  viewMode = 'segmented',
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
  const [activeTab, setActiveTab] = useState<'circulation' | 'biliary' | 'zonation'>('circulation');
  const [isSimulatingBile] = useState(true);
  const [isSimulatingCirculation] = useState(true);

  return (
    <div className="relative w-full h-full bg-[#030712] overflow-hidden select-none">
      <ResponsiveCanvas
        camera={{ position: [0.0, 0.1, 7.0], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />
        <directionalLight position={[-5, 4, -5]} intensity={0.8} />
        <pointLight position={[0, -3, 2]} intensity={0.65} />

        <Suspense fallback={null}>
          <LiverMeshModel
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
            isSimulatingBile={isSimulatingBile}
            isSimulatingCirculation={isSimulatingCirculation}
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
      </ResponsiveCanvas>

      {/* Floating Status & Physiological Badge */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="flex items-center gap-2 bg-[#090e1f]/90 backdrop-blur-md border border-amber-800/60 p-2 px-3 rounded-xl shadow-xl text-xs">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
          <span className="font-semibold text-amber-200">Hepatic Portal Inflow</span>
          <span className="font-mono text-amber-400 font-bold ml-1.5">1,350 mL/min</span>
          <span className="text-[10px] text-slate-400 border-l border-slate-700 pl-2 ml-1">
            75% Portal / 25% Arterial
          </span>
        </div>

        <div className="flex items-center gap-2 bg-[#090e1f]/90 backdrop-blur-md border border-emerald-800/60 p-2 px-3 rounded-xl shadow-xl text-xs">
          <Droplet className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-semibold text-emerald-200">Daily Bile Output</span>
          <span className="font-mono text-emerald-400 font-bold ml-1.5">800–1,000 mL/day</span>
        </div>
      </div>

      {/* Global Simulation Panel */}
      <GlobalSimulationPanel
        title="Hepatic Physiology & Metabolic Simulator"
        icon={<Waves className="w-4 h-4 text-amber-400" />}
        accentColor="amber"
        rightPanelOpen={rightPanelOpen}
        defaultMinimized={true}
      >
        <div className="flex flex-col gap-2 w-72 sm:w-80 text-xs">
          {/* Sub-Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setActiveTab('circulation')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                activeTab === 'circulation' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Dual Inflow
            </button>
            <button
              onClick={() => setActiveTab('biliary')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                activeTab === 'biliary' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Bile Secretion
            </button>
            <button
              onClick={() => setActiveTab('zonation')}
              className={`flex-1 py-1 px-1.5 rounded text-[11px] font-medium transition-colors ${
                activeTab === 'zonation' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Acinus Zonation
            </button>
          </div>

          {activeTab === 'circulation' && (
              <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                <div className="bg-amber-950/40 border border-amber-800/50 p-2.5 rounded-xl">
                  <span className="font-bold text-amber-300 block mb-1">Double Blood Supply Architecture:</span>
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-blue-400 font-semibold">Hepatic Portal Vein:</span>
                      <span className="font-mono text-blue-200 font-bold">~1,000 mL/min (75%)</span>
                    </div>
                    <p className="text-[10px] text-slate-400">Nutrient-rich, deoxygenated blood from gut & spleen via superior mesenteric and splenic veins.</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-rose-400 font-semibold">Proper Hepatic Artery:</span>
                      <span className="font-mono text-rose-200 font-bold">~350 mL/min (25%)</span>
                    </div>
                    <p className="text-[10px] text-slate-400">High-pressure, oxygen-rich blood from celiac trunk delivering 50% of hepatic oxygen needs.</p>
                  </div>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl text-[11px] space-y-1">
                  <div className="font-semibold text-slate-200">Hepatic Microcirculatory Pressure:</div>
                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                    <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-400 block">Portal Pressure:</span>
                      <span className="text-blue-400 font-bold">7–10 mmHg</span>
                    </div>
                    <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-400 block">Sinusoidal Pressure:</span>
                      <span className="text-emerald-400 font-bold">2–4 mmHg</span>
                    </div>
                  </div>
                </div>
              </div>
          )}

          {activeTab === 'biliary' && (
            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="bg-emerald-950/40 border border-emerald-800/50 p-2.5 rounded-xl">
                <span className="font-bold text-emerald-300 block mb-1">Biliary Secretion & Storage:</span>
                <p className="text-[11px] leading-relaxed">
                  Bile is secreted continuously by hepatocytes into bile canaliculi, concentrated up to 10× in the gallbladder, and propelled by CCK into duodenum during fatty meals.
                </p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl text-[11px] space-y-1.5">
                <div className="font-semibold text-slate-200">Key Bile Constituents (NO Enzymes):</div>
                <ul className="list-disc list-inside space-y-1 text-[10px] text-slate-400">
                  <li><strong className="text-slate-200">Bile Salts:</strong> Sodium glycocholate and taurocholate (emulsification).</li>
                  <li><strong className="text-slate-200">Bile Pigments:</strong> Bilirubin and biliverdin (heme breakdown products).</li>
                  <li><strong className="text-slate-200">Enterohepatic Circulation:</strong> 95% of bile salts reabsorbed in terminal ileum.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'zonation' && (
            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="bg-purple-950/40 border border-purple-800/50 p-2.5 rounded-xl">
                <span className="font-bold text-purple-300 block mb-1">Rappaport Hepatic Acinus Zonation:</span>
                <div className="space-y-1.5 text-[11px]">
                  <div>
                    <span className="text-emerald-400 font-bold">Zone 1 (Periportal):</span>
                    <p className="text-[10px] text-slate-400">Highest O2 & nutrients. Prime site for gluconeogenesis, beta-oxidation, urea cycle. Most resistant to ischemia.</p>
                  </div>
                  <div>
                    <span className="text-rose-400 font-bold">Zone 3 (Centrilobular):</span>
                    <p className="text-[10px] text-slate-400">Lowest O2. Prime site for CYP450 detoxification, glycolysis, lipogenesis. Highly vulnerable to ischemia (shock liver) & acetaminophen (NAPQI) toxicity.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </GlobalSimulationPanel>
    </div>
  );
};

