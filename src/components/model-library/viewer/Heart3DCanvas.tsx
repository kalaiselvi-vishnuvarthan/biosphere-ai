import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls, Center } from '@react-three/drei';
import { useValidatedGLTF, preloadValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { HEART_STRUCTURES } from '../../../data/biologicalLibrary/models/bio001HeartData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Play, RotateCcw, Heart } from 'lucide-react';

export type HeartViewMode = 'segmented' | 'sectioned' | 'surface';

interface Heart3DCanvasProps {
  hierarchyLevel: BiologicalHierarchyLevel;
  viewMode: HeartViewMode;
  selectedStructureId: string | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  systemOpacity: number; // 0 to 1
  explodedAmount: number; // 0 to 1
  isolatedStructureId: string | null;
  showLabels: boolean;
  hiddenStructureIds: Set<string>;
  rightPanelOpen?: boolean;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
}

// ---------------------------------------------------------------------------
// 1. ORGAN LEVEL: Segmented Explodable Anatomy (heart-organui.glb)
// ---------------------------------------------------------------------------

function SegmentedHeartModel({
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
}: {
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
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/heart-organui.glb');
  const [hoveredStructureId, setHoveredStructureId] = useState<string | null>(null);

  // Map of structure ID to structure definition
  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of HEART_STRUCTURES) {
      map.set(s.id, s);
      map.set(s.meshName, s);
    }
    return map;
  }, []);

  // Pre-calculate mesh clones and materials
  const meshData = useMemo(() => {
    const list: {
      name: string;
      structure: BiologicalStructure | null;
      geometry: THREE.BufferGeometry;
      centroid: THREE.Vector3;
      originalPosition: THREE.Vector3;
      explodedOffset: THREE.Vector3;
    }[] = [];

    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const struct = structureMap.get(mesh.name) || null;
        const geom = mesh.geometry.clone();
        geom.computeBoundingBox();
        const centroid = new THREE.Vector3();
        if (geom.boundingBox) {
          geom.boundingBox.getCenter(centroid);
        }

        const explVec = struct
          ? new THREE.Vector3(...struct.explodedOffset)
          : centroid.clone().normalize().multiplyScalar(0.4);

        list.push({
          name: mesh.name,
          structure: struct,
          geometry: geom,
          centroid,
          originalPosition: mesh.position.clone(),
          explodedOffset: explVec,
        });
      }
    });

    return list;
  }, [scene, structureMap]);

  return (
    <group>
      {meshData.map((item, idx) => {
        const isSelected = selectedStructureId === item.structure?.id;
        const isHovered = hoveredStructureId === item.structure?.id;
        const isHidden = item.structure && hiddenStructureIds.has(item.structure.id);

        if (isHidden) return null;

        if (isolatedStructureId && item.structure && item.structure.id !== isolatedStructureId) {
          return null;
        }

        const currentPos = new THREE.Vector3()
          .copy(item.originalPosition)
          .addScaledVector(item.explodedOffset, explodedAmount);

        let currentOpacity = systemOpacity;
        if (selectedStructureId && item.structure) {
          if (!isSelected) {
            currentOpacity = Math.max(0.08, systemOpacity * 0.25);
          }
        }

        const baseColor = item.structure?.color || '#94a3b8';
        const emissiveColor = isSelected
          ? '#38bdf8'
          : isHovered
            ? '#facc15'
            : '#000000';
        const emissiveIntensity = isSelected ? 0.65 : isHovered ? 0.4 : 0;
        const isTransparent = currentOpacity < 0.98;

        return (
          <group key={`${item.name}-${idx}`} position={currentPos}>
            <mesh
              geometry={item.geometry}
              onClick={(e) => {
                e.stopPropagation();
                if (item.structure) {
                  onSelectStructure(isSelected ? null : item.structure);
                }
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                if (item.structure) {
                  setHoveredStructureId(item.structure.id);
                  document.body.style.cursor = 'pointer';
                }
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredStructureId(null);
                document.body.style.cursor = 'default';
              }}
            >
              <meshStandardMaterial
                color={baseColor}
                roughness={0.35}
                metalness={0.15}
                transparent={isTransparent}
                opacity={currentOpacity}
                depthWrite={!isTransparent}
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}

      {/* Dynamic 3D Leader Line Labels */}
      {showLabels && (
        <group>
          {labels
            .filter((lbl) => lbl.visible)
            .map((lbl) => {
              const struct = structureMap.get(lbl.structureId);
              if (!struct) return null;
              if (hiddenStructureIds.has(lbl.structureId)) return null;
              if (isolatedStructureId && isolatedStructureId !== lbl.structureId) return null;

              const isSelected = selectedStructureId === lbl.structureId;
              const isActive = activeLabelId === lbl.id;
              const explodedOffset: [number, number, number] = [
                struct.explodedOffset[0] * explodedAmount,
                struct.explodedOffset[1] * explodedAmount,
                struct.explodedOffset[2] * explodedAmount,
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
                    onSelectStructure(struct);
                    if (onSelectLabel) onSelectLabel(lbl);
                  }}
                />
              );
            })}
        </group>
      )}
    </group>
  );
}

// ---------------------------------------------------------------------------
// 2. INTERNAL CROSS-SECTION VIEW (heart-sectioned-3dassets.glb)
// ---------------------------------------------------------------------------

function SectionedHeartModel({
  systemOpacity,
}: {
  systemOpacity: number;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/heart-sectioned-3dassets.glb');
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = new THREE.MeshStandardMaterial({
          color: '#e11d48',
          roughness: 0.35,
          metalness: 0.1,
          transparent: systemOpacity < 0.98,
          opacity: systemOpacity,
          side: THREE.DoubleSide,
        });
      }
    });
  }, [scene, systemOpacity]);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef} scale={[0.85, 0.85, 0.85]}>
      <primitive object={scene} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// 3. WHOLE SURFACE ANATOMY (heart-nih3d.glb)
// ---------------------------------------------------------------------------

function SurfaceHeartModel({
  systemOpacity,
}: {
  systemOpacity: number;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/heart-nih3d.glb');
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = new THREE.MeshStandardMaterial({
          color: '#be123c',
          roughness: 0.3,
          metalness: 0.15,
          transparent: systemOpacity < 0.98,
          opacity: systemOpacity,
          side: THREE.DoubleSide,
        });
      }
    });
  }, [scene, systemOpacity]);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={groupRef} scale={[0.75, 0.75, 0.75]}>
      <primitive object={scene} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// 4. TISSUE LEVEL: Cardiac Muscle Fibers & Intercalated Discs
// ---------------------------------------------------------------------------

function CardiacTissue3DModel({ systemOpacity }: { systemOpacity: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef} scale={[1.1, 1.1, 1.1]}>
      {/* 3 Parallel Striated Myocardial Fiber Bundles */}
      <mesh position={[0, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 3.2, 32]} />
        <meshStandardMaterial
          color="#be185d"
          roughness={0.4}
          transparent={systemOpacity < 0.98}
          opacity={systemOpacity}
        />
      </mesh>

      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.26, 0.26, 3.4, 32]} />
        <meshStandardMaterial
          color="#9d174d"
          roughness={0.4}
          transparent={systemOpacity < 0.98}
          opacity={systemOpacity}
        />
      </mesh>

      <mesh position={[0, -0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.23, 0.23, 3.2, 32]} />
        <meshStandardMaterial
          color="#be185d"
          roughness={0.4}
          transparent={systemOpacity < 0.98}
          opacity={systemOpacity}
        />
      </mesh>

      {/* Intercalated Discs (Transverse Bands with Gap Junctions) */}
      {[-0.8, -0.1, 0.6, 1.2].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.25, 0.25, 0.04, 32]} />
            <meshStandardMaterial color="#4c0519" emissive="#f43f5e" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[x + 0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.27, 0.27, 0.04, 32]} />
            <meshStandardMaterial color="#4c0519" emissive="#f43f5e" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[x - 0.2, -0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.04, 32]} />
            <meshStandardMaterial color="#4c0519" emissive="#f43f5e" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}

      {/* Branching Bridge connecting top and middle fibers */}
      <mesh position={[0.5, 0.3, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.22, 0.22, 1.1, 24]} />
        <meshStandardMaterial color="#be185d" roughness={0.4} />
      </mesh>

      {/* Branching Bridge connecting middle and bottom fibers */}
      <mesh position={[-0.4, -0.4, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <cylinderGeometry args={[0.22, 0.22, 1.1, 24]} />
        <meshStandardMaterial color="#be185d" roughness={0.4} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// 5. CELL LEVEL: Cardiomyocyte (Single Muscle Cell with Organelles)
// ---------------------------------------------------------------------------

function Cardiomyocyte3DModel({ systemOpacity }: { systemOpacity: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Branched Cardiomyocyte Cell Body */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.45, 2.2, 16, 32]} />
        <meshStandardMaterial
          color="#db2777"
          roughness={0.35}
          transparent={systemOpacity < 0.98}
          opacity={systemOpacity}
        />
      </mesh>

      {/* Single Oval Central Nucleus */}
      <mesh position={[0, 0, 0]} scale={[1.4, 0.9, 0.9]}>
        <sphereGeometry args={[0.26, 32, 32]} />
        <meshStandardMaterial color="#1e1b4b" emissive="#3730a3" emissiveIntensity={0.5} roughness={0.3} />
      </mesh>

      {/* Mitochondria Clusters (40% cellular volume) */}
      {[
        [-0.7, 0.2, 0.2],
        [-0.5, -0.2, 0.2],
        [0.5, 0.2, -0.2],
        [0.7, -0.15, -0.2],
        [-0.3, 0.25, -0.2],
        [0.3, -0.25, 0.2],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]} scale={[1.3, 0.7, 0.7]}>
          <capsuleGeometry args={[0.07, 0.15, 8, 16]} />
          <meshStandardMaterial color="#d97706" emissive="#f59e0b" emissiveIntensity={0.4} />
        </mesh>
      ))}

      {/* Intercalated Disc Step Edge */}
      <mesh position={[1.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.46, 0.46, 0.08, 32]} />
        <meshStandardMaterial color="#4c0519" emissive="#f43f5e" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// 6. MAIN 3D CANVAS EXPORT
// ---------------------------------------------------------------------------

export const Heart3DCanvas: React.FC<Heart3DCanvasProps> = ({
  hierarchyLevel,
  viewMode,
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
  const controlsRef = useRef<any>(null);
  const [bpm, setBpm] = useState<number>(72);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  return (
    <div className="relative w-full h-full select-none bg-radial from-[#13070b] via-[#090306] to-[#020102]">
      {/* SIMULATION PANEL */}
      {hierarchyLevel === 'organ' && (
        <GlobalSimulationPanel
          title="Cardiac Cycle"
          icon={<Heart className="w-3.5 h-3.5 text-rose-400" />}
          accentColor="rose"
          rightPanelOpen={rightPanelOpen}
          minimizedStatus={`${bpm} BPM`}
        >
          {/* Heart Rate Slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Heart Rate:</span>
              <span className="font-mono font-bold text-rose-400">{bpm} BPM</span>
            </div>
            <input
              type="range"
              min="40"
              max="180"
              value={bpm}
              onChange={(e) => setBpm(parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
          </div>

          {/* Cardiac Cycle Phase Indicator */}
          <div className="bg-[#050811] p-1.5 rounded-xl border border-slate-800 space-y-0.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Phase:</span>
              <span className="font-semibold text-rose-300">Ventricular Systole</span>
            </div>
            <div className="text-[10px] text-slate-400 flex items-center justify-between">
              <span>Stroke Vol: ~70 mL</span>
              <span>CO: {(bpm * 0.07).toFixed(1)} L/min</span>
            </div>
          </div>

          {/* Play/Pause & Reset Controls */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex-1 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>{isPlaying ? 'Pause' : 'Resume'}</span>
            </button>
            <button
              onClick={() => {
                setBpm(72);
                setIsPlaying(true);
              }}
              className="p-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors"
              title="Reset Cardiac Cycle to 72 BPM"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </GlobalSimulationPanel>
      )}

      <ResponsiveCanvas
        style={{ width: '100%', height: '100%', display: 'block' }}
        camera={{ position: [0, 0, 4.6], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => onSelectStructure(null)}
      >
        <color attach="background" args={['#090306']} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[6, 8, 7]} intensity={1.3} castShadow />
        <directionalLight position={[-6, -4, -5]} intensity={0.6} color="#38bdf8" />
        <pointLight position={[0, 4, 3]} intensity={0.6} color="#ffffff" />

        <Suspense
          fallback={
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.35, 16, 16]} />
              <meshBasicMaterial color="#fb7185" wireframe />
            </mesh>
          }
        >
          <Center top={false}>
            {hierarchyLevel === 'organ' && viewMode === 'segmented' && (
              <SegmentedHeartModel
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
              />
            )}

            {hierarchyLevel === 'organ' && viewMode === 'sectioned' && (
              <SectionedHeartModel systemOpacity={systemOpacity} />
            )}

            {hierarchyLevel === 'organ' && viewMode === 'surface' && (
              <SurfaceHeartModel systemOpacity={systemOpacity} />
            )}

            {hierarchyLevel === 'tissue' && (
              <CardiacTissue3DModel systemOpacity={systemOpacity} />
            )}

            {hierarchyLevel === 'cell' && (
              <Cardiomyocyte3DModel systemOpacity={systemOpacity} />
            )}
          </Center>
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={1.8}
          maxDistance={9.0}
        />
      </ResponsiveCanvas>
    </div>
  );
};

// Preload models for immediate responsiveness
preloadValidatedGLTF('/models/learning-lab/heart-organui.glb');
preloadValidatedGLTF('/models/learning-lab/heart-sectioned-3dassets.glb');
preloadValidatedGLTF('/models/learning-lab/heart-nih3d.glb');
