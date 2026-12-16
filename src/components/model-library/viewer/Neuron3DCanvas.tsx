import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls, Html, Center } from '@react-three/drei';
import { useValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { NEURON_STRUCTURES } from '../../../data/biologicalLibrary/models/bio002NeuronData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import type { Neuron3DLabel } from '../../../data/biologicalLibrary/models/bio002NeuronLabels';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Zap, Play, RotateCcw, Activity } from 'lucide-react';

export type NeuronViewMode = 'segmented' | 'surface';

interface Neuron3DCanvasProps {
  hierarchyLevel: BiologicalHierarchyLevel;
  viewMode?: NeuronViewMode;
  selectedStructureId: string | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  systemOpacity: number;
  explodedAmount: number;
  isolatedStructureId: string | null;
  showLabels: boolean;
  hiddenStructureIds: Set<string>;
  actionPotentialActive?: boolean;
  labels?: (Biological3DLabel | Neuron3DLabel)[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: (Biological3DLabel | Neuron3DLabel) | null) => void;
  rightPanelOpen?: boolean;
}

// ---------------------------------------------------------------------------
// 0. SURFACE MODEL: Genuine NIH 3D Print Exchange Neuron Geometry
// (Clean presentation - unwanted floating badge removed)
// ---------------------------------------------------------------------------

function NihNeuronSurfaceModel({
  systemOpacity,
}: {
  systemOpacity: number;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/neuron-nih3d.glb');
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = new THREE.MeshStandardMaterial({
          color: '#a855f7',
          roughness: 0.35,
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
      groupRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <group ref={groupRef} scale={[0.4, 0.4, 0.4]}>
      <primitive object={scene} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Helper: 3D Leader Line & Interactive Billboard Label
// ---------------------------------------------------------------------------

function NeuronLeaderLineLabel({
  label,
  structure,
  isSelected,
  isActive,
  explodedOffset,
  onClick,
}: {
  label: Neuron3DLabel;
  structure?: BiologicalStructure;
  isSelected: boolean;
  isActive: boolean;
  explodedOffset: [number, number, number];
  onClick: () => void;
}) {
  const anchorPos = useMemo<[number, number, number]>(
    () => [
      label.anchorPosition[0] + explodedOffset[0],
      label.anchorPosition[1] + explodedOffset[1],
      label.anchorPosition[2] + explodedOffset[2],
    ],
    [label.anchorPosition, explodedOffset]
  );

  const targetPos = useMemo<[number, number, number]>(
    () => [
      anchorPos[0] + label.labelOffset[0],
      anchorPos[1] + label.labelOffset[1],
      anchorPos[2] + label.labelOffset[2],
    ],
    [anchorPos, label.labelOffset]
  );

  const lineGeo = useMemo(() => {
    const points = [
      new THREE.Vector3(...anchorPos),
      new THREE.Vector3(...targetPos),
    ];
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [anchorPos, targetPos]);

  const lineObj = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(structure?.color || '#38bdf8'),
      transparent: true,
      opacity: isActive || isSelected ? 0.95 : 0.6,
      linewidth: 1.5,
    });
    return new THREE.Line(lineGeo, mat);
  }, [lineGeo, structure?.color, isActive, isSelected]);

  const color = structure?.color || '#38bdf8';

  return (
    <group>
      {/* Anchor Pinpoint on Structure Mesh */}
      <mesh position={anchorPos}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isActive || isSelected ? 1.6 : 0.7}
        />
      </mesh>

      {/* Subtly Pulsing Anchor Ring */}
      <mesh position={anchorPos} rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[0.06, 0.085, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>

      {/* 3D Leader Line */}
      <primitive object={lineObj} />

      {/* Billboarded HTML Badge */}
      <Html position={targetPos} center distanceFactor={8} style={{ pointerEvents: 'auto' }}>
        <div
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className={`cursor-pointer px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shadow-xl backdrop-blur-md border transition-all flex items-center gap-1.5 ${
            isActive || isSelected
              ? 'bg-cyan-950/95 text-cyan-100 border-cyan-400 ring-2 ring-cyan-500/50 scale-105'
              : 'bg-slate-900/90 text-slate-200 border-slate-700/80 hover:border-slate-500 hover:bg-slate-800/90'
          }`}
          data-testid={`canvas-label-${label.id}`}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: color }}
          />
          <div className="flex flex-col text-left">
            <span className="leading-tight">{label.text}</span>
            {label.scientificName && (
              <span className="text-[9px] text-slate-400 italic font-serif leading-tight">
                {label.scientificName}
              </span>
            )}
          </div>
        </div>
      </Html>
    </group>
  );
}

// ---------------------------------------------------------------------------
// 1. ORGAN LEVEL: High-Fidelity Scientific Multipolar Neuron
// ---------------------------------------------------------------------------

function NeuronOrganModel({
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  pulseProgress,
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
  pulseProgress: number; // 0 to 1
  labels?: Neuron3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Neuron3DLabel | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Gentle idle rotation when resting
  useFrame((_state, delta) => {
    if (groupRef.current && explodedAmount === 0 && pulseProgress === 0) {
      groupRef.current.rotation.y += delta * 0.035;
    }
  });

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of NEURON_STRUCTURES) {
      map.set(s.id, s);
    }
    return map;
  }, []);

  const getOpacity = (id: string) => {
    if (selectedStructureId && selectedStructureId !== id) {
      return Math.max(0.08, systemOpacity * 0.35);
    }
    return Math.max(0.08, systemOpacity);
  };

  const getEmissive = (id: string) => {
    if (selectedStructureId === id) return { color: '#38bdf8', intensity: 0.65 };
    if (hoveredId === id) return { color: '#facc15', intensity: 0.45 };
    return { color: '#000000', intensity: 0 };
  };

  // Helper to create curved CatmullRom tube
  const createTube = (points: [number, number, number][], radius: number, segments = 24) => {
    const vPoints = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const curve = new THREE.CatmullRomCurve3(vPoints, false, 'centripetal');
    return new THREE.TubeGeometry(curve, segments, radius, 10, false);
  };

  // 1. Dendritic Arborization Geometries (Realistic curving and branching)
  const dendriticGeos = useMemo(() => {
    return [
      // Primary dorsal trunk
      createTube([[-0.55, 0.4, 0.1], [-1.3, 0.85, 0.15], [-2.1, 1.35, 0.1], [-2.85, 1.75, 0.2]], 0.075),
      // Dorsal bifurcation branch A
      createTube([[-1.3, 0.85, 0.15], [-1.9, 1.25, -0.3], [-2.55, 1.55, -0.45]], 0.05),
      // Dorsal bifurcation branch B
      createTube([[-2.1, 1.35, 0.1], [-2.5, 1.8, 0.4], [-3.05, 2.05, 0.5]], 0.038),

      // Primary anterior trunk
      createTube([[-0.65, 0.05, 0.3], [-1.5, 0.25, 0.5], [-2.3, 0.35, 0.6], [-3.1, 0.45, 0.7]], 0.075),
      // Anterior bifurcation
      createTube([[-1.5, 0.25, 0.5], [-2.2, -0.15, 0.65], [-2.85, -0.35, 0.85]], 0.048),

      // Primary ventral trunk
      createTube([[-0.55, -0.4, 0.1], [-1.25, -0.85, 0.15], [-2.05, -1.25, 0.1], [-2.8, -1.6, 0.2]], 0.075),
      // Ventral bifurcation branch A
      createTube([[-1.25, -0.85, 0.15], [-1.85, -1.15, -0.3], [-2.45, -1.45, -0.45]], 0.048),
      // Ventral bifurcation branch B
      createTube([[-2.05, -1.25, 0.1], [-2.5, -1.65, 0.35], [-3.0, -1.9, 0.45]], 0.038),

      // Primary posterior trunk
      createTube([[-0.65, 0.0, -0.25], [-1.45, 0.1, -0.55], [-2.25, 0.1, -0.75], [-2.95, 0.15, -0.95]], 0.07),
      // Posterior sub-branch
      createTube([[-1.45, 0.1, -0.55], [-2.1, 0.45, -0.7], [-2.65, 0.7, -0.85]], 0.042),
    ];
  }, []);

  // Dendritic spines (mushroom and thin post-synaptic gemmules)
  const spinePositions: [number, number, number][] = useMemo(
    () => [
      [-1.6, 1.1, 0.18], [-2.0, 1.4, 0.15], [-2.4, 1.6, 0.22], [-2.7, 1.85, 0.25],
      [-1.7, 1.35, -0.32], [-2.3, 1.65, -0.46],
      [-1.8, 0.35, 0.55], [-2.2, 0.42, 0.62], [-2.6, 0.5, 0.72], [-2.95, 0.52, 0.78],
      [-1.5, -0.95, 0.18], [-1.9, -1.25, 0.16], [-2.3, -1.45, 0.22], [-2.65, -1.7, 0.24],
      [-1.6, -1.25, -0.32], [-2.2, -1.5, -0.46],
      [-1.7, 0.15, -0.62], [-2.1, 0.18, -0.82], [-2.7, 0.2, -0.98],
    ],
    []
  );

  // 2. Axon Terminals Geometries (Telodendria branching)
  const telodendriaGeos = useMemo(() => {
    return [
      createTube([[4.6, 0.0, 0.0], [4.95, 0.3, 0.15], [5.4, 0.55, 0.2]], 0.045),
      createTube([[4.6, 0.0, 0.0], [4.95, -0.3, 0.15], [5.4, -0.55, 0.2]], 0.045),
      createTube([[4.6, 0.0, 0.0], [4.95, 0.15, -0.35], [5.4, 0.28, -0.55]], 0.042),
      createTube([[4.6, 0.0, 0.0], [4.95, -0.15, -0.35], [5.4, -0.28, -0.55]], 0.042),
      createTube([[4.6, 0.0, 0.0], [5.05, 0.0, 0.4], [5.45, 0.0, 0.6]], 0.042),
    ];
  }, []);

  // Synaptic Bouton positions
  const boutonPositions: [number, number, number][] = useMemo(
    () => [
      [5.55, 0.65, 0.2],
      [5.55, -0.65, 0.2],
      [5.55, 0.32, -0.62],
      [5.55, -0.32, -0.62],
      [5.65, 0.0, 0.7],
    ],
    []
  );

  const renderPart = (id: string, children: React.ReactNode) => {
    const struct = structureMap.get(id);
    if (!struct) return null;
    if (hiddenStructureIds.has(id)) return null;
    if (isolatedStructureId && isolatedStructureId !== id) return null;

    const offset = struct.explodedOffset;
    const pos: [number, number, number] = [
      offset[0] * explodedAmount,
      offset[1] * explodedAmount,
      offset[2] * explodedAmount,
    ];

    const isSelected = selectedStructureId === id;

    return (
      <group key={id} position={pos}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelectStructure(isSelected ? null : struct);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId(id);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredId(null);
            document.body.style.cursor = 'default';
          }}
        >
          {children}
        </group>
      </group>
    );
  };

  // Action potential current X position: from x=0.85 (axon hillock) to x=5.6 (synaptic terminals)
  const pulseX = 0.85 + pulseProgress * 4.75;

  return (
    <group ref={groupRef}>
      {/* =========================================================================
          ACTION POTENTIAL TRAVELING ELECTRICAL WAVE
         ========================================================================= */}
      {pulseProgress > 0 && pulseProgress < 1 && (
        <group position={[pulseX, 0, 0]}>
          <mesh>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#00f0ff"
              emissiveIntensity={2.5}
              transparent
              opacity={0.92}
            />
          </mesh>
          <pointLight color="#00f0ff" intensity={3.5} distance={2.8} />
          {/* Saltatory conduction ionization wave ring */}
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <ringGeometry args={[0.22, 0.42, 24]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {/* =========================================================================
          1. DENDRITES: Organic Curving Arborization & Spines
         ========================================================================= */}
      {renderPart(
        'dendrites',
        <group>
          {dendriticGeos.map((geo, i) => {
            const em = getEmissive('dendrites');
            const op = getOpacity('dendrites');
            return (
              <mesh key={`dendrite-${i}`} geometry={geo}>
                <meshStandardMaterial
                  color="#a78bfa"
                  roughness={0.32}
                  transparent={op < 0.98}
                  opacity={op}
                  emissive={em.color}
                  emissiveIntensity={em.intensity}
                />
              </mesh>
            );
          })}

          {/* Dendritic Spines (gemmules) with slender necks and bulbous heads */}
          {spinePositions.map((pos, i) => (
            <group key={`spine-${i}`} position={pos}>
              {/* Spine head */}
              <mesh>
                <sphereGeometry args={[0.038, 10, 10]} />
                <meshStandardMaterial
                  color="#c4b5fd"
                  roughness={0.28}
                  emissive={getEmissive('dendrites').color || '#8b5cf6'}
                  emissiveIntensity={getEmissive('dendrites').intensity ? 0.6 : 0.2}
                />
              </mesh>
              {/* Spine neck */}
              <mesh position={[0, -0.03, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.05, 6]} />
                <meshStandardMaterial color="#a78bfa" roughness={0.4} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* =========================================================================
          2. SOMA (Cell Body / Perikaryon): Multipolar Flowing Morphology
         ========================================================================= */}
      {renderPart(
        'soma',
        <group>
          {/* Main perikaryon organic central body */}
          <mesh scale={[1.2, 0.95, 0.95]}>
            <sphereGeometry args={[0.72, 36, 36]} />
            <meshStandardMaterial
              color="#c084fc"
              roughness={0.28}
              transparent
              opacity={getOpacity('soma') * 0.9}
              emissive={getEmissive('soma').color}
              emissiveIntensity={getEmissive('soma').intensity}
            />
          </mesh>

          {/* Dendritic outflow transition contours */}
          <mesh position={[-0.45, 0.35, 0.1]} rotation={[0, 0, Math.PI / 6]} scale={[0.3, 0.22, 0.22]}>
            <coneGeometry args={[0.5, 0.9, 16]} />
            <meshStandardMaterial color="#c084fc" roughness={0.3} transparent opacity={getOpacity('soma')} />
          </mesh>
          <mesh position={[-0.45, -0.35, 0.1]} rotation={[0, 0, -Math.PI / 6]} scale={[0.3, 0.22, 0.22]}>
            <coneGeometry args={[0.5, 0.9, 16]} />
            <meshStandardMaterial color="#c084fc" roughness={0.3} transparent opacity={getOpacity('soma')} />
          </mesh>

          {/* Nissl Bodies (Rough ER & Polyribosomes in cytoplasm) */}
          {[
            [-0.3, 0.3, 0.2], [-0.2, -0.3, 0.2], [0.2, 0.25, 0.25],
            [0.1, -0.25, 0.25], [-0.3, 0.0, -0.3], [0.2, 0.1, -0.3]
          ].map((pos, i) => (
            <mesh key={`nissl-${i}`} position={pos as [number, number, number]} scale={[1.1, 0.6, 0.6]}>
              <boxGeometry args={[0.1, 0.06, 0.08]} />
              <meshStandardMaterial
                color="#7c3aed"
                roughness={0.3}
                emissive="#8b5cf6"
                emissiveIntensity={0.35}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* =========================================================================
          3. NUCLEUS & NUCLEOLUS
         ========================================================================= */}
      {renderPart(
        'nucleus',
        <group>
          {/* Euchromatic Nucleus */}
          <mesh scale={[1.15, 0.92, 0.92]}>
            <sphereGeometry args={[0.38, 32, 32]} />
            <meshStandardMaterial
              color="#4c1d95"
              roughness={0.24}
              emissive={getEmissive('nucleus').color || '#6d28d9'}
              emissiveIntensity={getEmissive('nucleus').intensity || 0.45}
              transparent={getOpacity('nucleus') < 0.98}
              opacity={getOpacity('nucleus')}
            />
          </mesh>
          {/* Dense Nucleolus */}
          <mesh position={[0.05, 0.04, 0.06]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color="#1e1b4b" emissive="#312e81" emissiveIntensity={0.7} />
          </mesh>
        </group>
      )}

      {/* =========================================================================
          4. AXON HILLOCK: Conical Funnel Trigger Zone
         ========================================================================= */}
      {renderPart(
        'axon-hillock',
        <group position={[0.72, 0, 0]}>
          <mesh rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.11, 0.38, 0.58, 24]} />
            <meshStandardMaterial
              color="#7c3aed"
              roughness={0.28}
              transparent={getOpacity('axon-hillock') < 0.98}
              opacity={getOpacity('axon-hillock')}
              emissive={
                pulseProgress > 0 && pulseProgress < 0.12
                  ? '#00f0ff'
                  : getEmissive('axon-hillock').color
              }
              emissiveIntensity={
                pulseProgress > 0 && pulseProgress < 0.12
                  ? 1.8
                  : getEmissive('axon-hillock').intensity
              }
            />
          </mesh>
        </group>
      )}

      {/* =========================================================================
          5. AXON: Continuous Neurofilament Core
         ========================================================================= */}
      {renderPart(
        'axon',
        <mesh position={[2.85, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.085, 0.085, 4.0, 16]} />
          <meshStandardMaterial
            color="#8b5cf6"
            roughness={0.35}
            transparent={getOpacity('axon') < 0.98}
            opacity={getOpacity('axon')}
            emissive={getEmissive('axon').color}
            emissiveIntensity={getEmissive('axon').intensity}
          />
        </mesh>
      )}

      {/* =========================================================================
          6. MYELIN SHEATH: 5 Segmented Internodes with Schwann Cell Bulges
         ========================================================================= */}
      {renderPart(
        'myelin-sheath',
        <group>
          {[1.38, 2.12, 2.86, 3.60, 4.34].map((xPos, i) => (
            <group key={`internode-${i}`} position={[xPos, 0, 0]}>
              {/* Main cylindrical myelin sheath */}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.22, 0.44, 12, 24]} />
                <meshStandardMaterial
                  color="#fbbf24"
                  roughness={0.24}
                  metalness={0.08}
                  transparent={getOpacity('myelin-sheath') < 0.98}
                  opacity={getOpacity('myelin-sheath') * 0.92}
                  emissive={getEmissive('myelin-sheath').color}
                  emissiveIntensity={getEmissive('myelin-sheath').intensity}
                />
              </mesh>

              {/* Paranodal terminal rounded collars at both ends */}
              <mesh position={[-0.23, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.18, 0.035, 12, 20]} />
                <meshStandardMaterial color="#f59e0b" roughness={0.25} />
              </mesh>
              <mesh position={[0.23, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.18, 0.035, 12, 20]} />
                <meshStandardMaterial color="#f59e0b" roughness={0.25} />
              </mesh>

              {/* Schwann Cell / Glial Eccentric Nuclear Bulge */}
              <mesh position={[0, 0.22, 0]} scale={[1.4, 0.65, 0.65]}>
                <sphereGeometry args={[0.075, 12, 12]} />
                <meshStandardMaterial
                  color="#fef08a"
                  roughness={0.2}
                  emissive="#d97706"
                  emissiveIntensity={0.3}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* =========================================================================
          7. NODES OF RANVIER: Exposed Gaps with Nav1.6 Ion Channel Rings
         ========================================================================= */}
      {renderPart(
        'nodes-of-ranvier',
        <group>
          {[1.75, 2.49, 3.23, 3.97].map((xPos, i) => {
            const isNearPulse = Math.abs(pulseX - xPos) < 0.35;
            return (
              <group key={`node-${i}`} position={[xPos, 0, 0]}>
                {/* Exposed axolemma sleeve */}
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.09, 0.09, 0.16, 16]} />
                  <meshStandardMaterial
                    color={isNearPulse ? '#00f0ff' : '#f97316'}
                    roughness={0.25}
                    emissive={isNearPulse ? '#38bdf8' : getEmissive('nodes-of-ranvier').color || '#ea580c'}
                    emissiveIntensity={isNearPulse ? 2.2 : getEmissive('nodes-of-ranvier').intensity || 0.6}
                  />
                </mesh>

                {/* Voltage-gated Na+ ion-channel cluster ring */}
                <mesh rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.125, 0.022, 10, 20]} />
                  <meshStandardMaterial
                    color={isNearPulse ? '#e0f2fe' : '#fb923c'}
                    emissive={isNearPulse ? '#38bdf8' : '#c2410c'}
                    emissiveIntensity={isNearPulse ? 2.0 : 0.5}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* =========================================================================
          8. AXON TERMINALS: Telodendria Branching Arborization
         ========================================================================= */}
      {renderPart(
        'axon-terminals',
        <group>
          {telodendriaGeos.map((geo, i) => {
            const em = getEmissive('axon-terminals');
            const op = getOpacity('axon-terminals');
            return (
              <mesh key={`telodendria-${i}`} geometry={geo}>
                <meshStandardMaterial
                  color="#06b6d4"
                  roughness={0.28}
                  transparent={op < 0.98}
                  opacity={op}
                  emissive={em.color}
                  emissiveIntensity={em.intensity}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* =========================================================================
          9. SYNAPTIC BOUTONS: Presynaptic Vesicle Release Sites
         ========================================================================= */}
      {renderPart(
        'synaptic-boutons',
        <group>
          {boutonPositions.map((pos, i) => {
            const isFiring = pulseProgress > 0.88;
            return (
              <group key={`bouton-${i}`} position={pos}>
                {/* Bouton terminal bulb */}
                <mesh>
                  <sphereGeometry args={[0.13, 16, 16]} />
                  <meshStandardMaterial
                    color={isFiring ? '#00f0ff' : '#14b8a6'}
                    roughness={0.25}
                    emissive={isFiring ? '#38bdf8' : getEmissive('synaptic-boutons').color || '#0d9488'}
                    emissiveIntensity={isFiring ? 2.2 : getEmissive('synaptic-boutons').intensity || 0.5}
                  />
                </mesh>

                {/* Exocytosed Neurotransmitter Vesicles in Synaptic Cleft when Firing */}
                {isFiring && (
                  <group>
                    {[0.14, 0.24, 0.34].map((off, j) => (
                      <mesh key={`vesicle-${j}`} position={[off, (j - 1) * 0.07, 0]}>
                        <sphereGeometry args={[0.03, 8, 8]} />
                        <meshStandardMaterial color="#fef08a" emissive="#eab308" emissiveIntensity={1.8} />
                      </mesh>
                    ))}
                  </group>
                )}
              </group>
            );
          })}
        </group>
      )}

      {/* =========================================================================
          DYNAMIC INTERACTIVE 3D LABELS WITH LEADER LINES
         ========================================================================= */}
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
                <NeuronLeaderLineLabel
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
// 2. TISSUE LEVEL: Clean Presentation (unwanted text removed)
// ---------------------------------------------------------------------------

function NervousTissue3DModel({ systemOpacity }: { systemOpacity: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {[-1.2, 0, 1.2].map((yOff, i) => (
        <group key={i} position={[0, yOff, 0]}>
          <mesh>
            <sphereGeometry args={[0.3, 24, 24]} />
            <meshStandardMaterial
              color="#c084fc"
              roughness={0.3}
              transparent={systemOpacity < 0.98}
              opacity={systemOpacity}
            />
          </mesh>
          <mesh scale={[1.1, 0.8, 0.8]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#4c1d95" emissive="#6d28d9" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[1.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.04, 2.5, 8, 16]} />
            <meshStandardMaterial color="#8b5cf6" roughness={0.4} transparent={systemOpacity < 0.98} opacity={systemOpacity} />
          </mesh>
          {[0.5, 1.2, 1.9].map((x, j) => (
            <mesh key={j} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.09, 0.3, 8, 16]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.3} opacity={0.75} transparent />
            </mesh>
          ))}
          {[[-0.5, 0.3, 0], [-0.5, -0.3, 0], [-0.4, 0, 0.3]].map((d, k) => (
            <mesh key={k} position={d as [number, number, number]} rotation={[0, 0, (Math.PI / 4) * (k - 1)]}>
              <capsuleGeometry args={[0.03, 0.6, 6, 12]} />
              <meshStandardMaterial color="#a78bfa" roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}

      {[[0.8, 0.6, 0.3], [-0.5, -0.6, -0.3]].map((pos, i) => (
        <group key={`glia-${i}`} position={pos as [number, number, number]}>
          <mesh>
            <dodecahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color="#f472b6" roughness={0.4} emissive="#ec4899" emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// 3. CELL LEVEL: Clean Presentation (unwanted text removed)
// ---------------------------------------------------------------------------

function NeuronCell3DModel({ systemOpacity }: { systemOpacity: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshStandardMaterial
          color="#c084fc"
          roughness={0.2}
          transparent
          opacity={systemOpacity * 0.25}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <mesh scale={[1.3, 0.9, 0.9]}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          color="#4c1d95"
          roughness={0.2}
          emissive="#6d28d9"
          emissiveIntensity={0.5}
          transparent={systemOpacity < 0.98}
          opacity={systemOpacity}
        />
      </mesh>

      <mesh position={[0.1, 0.05, 0.1]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color="#1e1b4b" emissive="#312e81" emissiveIntensity={0.6} />
      </mesh>

      {/* Nissl Bodies */}
      {[
        [0.5, 0.3, 0.4], [-0.4, 0.5, -0.3], [0.3, -0.5, 0.3],
        [-0.5, -0.3, -0.4], [0.6, -0.1, -0.3]
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} scale={[1, 0.6, 0.4]}>
          <boxGeometry args={[0.2, 0.08, 0.12]} />
          <meshStandardMaterial color="#7c3aed" emissive="#8b5cf6" emissiveIntensity={0.3} roughness={0.3} />
        </mesh>
      ))}

      {/* Mitochondria */}
      {[
        [0.7, 0.0, 0.5], [-0.6, 0.4, 0.4], [0.4, -0.6, -0.5],
        [-0.3, -0.4, 0.6]
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} scale={[1.3, 0.6, 0.6]}>
          <capsuleGeometry args={[0.06, 0.12, 8, 16]} />
          <meshStandardMaterial color="#d97706" emissive="#f59e0b" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// 4. MAIN 3D CANVAS EXPORT WITH ACTION POTENTIAL CONTROLLER
// ---------------------------------------------------------------------------

export const Neuron3DCanvas: React.FC<Neuron3DCanvasProps> = ({
  hierarchyLevel,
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
  rightPanelOpen = true,
}) => {
  // Action potential animation state
  const [apRunning, setApRunning] = useState<boolean>(false);
  const [pulseProgress, setPulseProgress] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(1);

  useEffect(() => {
    if (!apRunning) {
      setPulseProgress(0);
      return;
    }

    let frameId: number;
    let start = performance.now();

    const loop = (time: number) => {
      const elapsed = (time - start) / 1000;
      const duration = 2.5 / speed;
      const progress = (elapsed % duration) / duration;
      setPulseProgress(progress);
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [apRunning, speed]);

  // Derive membrane voltage based on pulseProgress
  const voltage = useMemo(() => {
    if (!apRunning || pulseProgress === 0) return -70; // resting
    if (pulseProgress < 0.15) return -70 + (pulseProgress / 0.15) * 15; // to -55mV threshold
    if (pulseProgress < 0.35) return -55 + ((pulseProgress - 0.15) / 0.2) * 85; // to +30mV peak
    if (pulseProgress < 0.6) return 30 - ((pulseProgress - 0.35) / 0.25) * 115; // to -85mV hyperpolarization
    return -85 + ((pulseProgress - 0.6) / 0.4) * 15; // back to -70mV
  }, [apRunning, pulseProgress]);

  const voltagePhase = useMemo(() => {
    if (!apRunning || pulseProgress === 0) return 'Resting Potential (-70 mV)';
    if (pulseProgress < 0.15) return 'Stimulus Threshold (-55 mV)';
    if (pulseProgress < 0.35) return 'Rapid Depolarization (Na⁺ Influx)';
    if (pulseProgress < 0.6) return 'Repolarization (K⁺ Efflux)';
    if (pulseProgress < 0.8) return 'Hyperpolarization / Refractory Period';
    return 'Return to Resting (Na⁺/K⁺ ATPase)';
  }, [apRunning, pulseProgress]);

  return (
    <div className="relative w-full h-full select-none bg-radial from-[#0d0a1f] via-[#080614] to-[#03020a]">
      {/* ACTION POTENTIAL HUD OVERLAY */}
      {hierarchyLevel === 'organ' && viewMode === 'segmented' && (
        <GlobalSimulationPanel
          title="Action Potential"
          icon={<Zap className={`w-3.5 h-3.5 ${apRunning ? 'text-amber-400 animate-pulse' : 'text-cyan-400'}`} />}
          accentColor="cyan"
          rightPanelOpen={rightPanelOpen}
          minimizedStatus={apRunning ? `${Math.round(voltage)} mV` : 'Resting'}
          headerAction={
            <button
              onClick={() => setApRunning(!apRunning)}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-all shadow-md ${
                apRunning
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-white'
              }`}
              data-testid="toggle-action-potential-btn"
            >
              {apRunning ? (
                <>
                  <RotateCcw className="w-2.5 h-2.5" /> Stop
                </>
              ) : (
                <>
                  <Play className="w-2.5 h-2.5" /> Fire
                </>
              )}
            </button>
          }
        >
          {/* Voltage & Phase Display */}
          <div className="bg-[#050811] p-1.5 rounded-xl border border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Membrane Potential:</span>
              <span className={`font-mono font-bold ${voltage > 0 ? 'text-amber-400' : 'text-cyan-400'}`}>
                {Math.round(voltage)} mV
              </span>
            </div>
            <div className="text-[10px] text-slate-300 font-medium truncate flex items-center gap-1">
              <Activity className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">{voltagePhase}</span>
            </div>
            {/* Miniature oscilloscope progress bar */}
            <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden mt-0.5">
              <div
                className="bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-400 h-full transition-all duration-75"
                style={{ width: `${pulseProgress * 100}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
            <span>Conduction: Saltatory</span>
            <div className="flex items-center gap-1">
              {[0.5, 1, 2].map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`px-1.5 py-0.2 rounded text-[9px] font-semibold ${
                    speed === s ? 'bg-cyan-900 text-cyan-200 ring-1 ring-cyan-500/50' : 'hover:bg-slate-800 text-slate-400'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </GlobalSimulationPanel>
      )}

      <ResponsiveCanvas
        camera={{ position: [0, 0, 8.5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => onSelectStructure(null)}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[6, 8, 7]} intensity={1.3} castShadow />
        <directionalLight position={[-6, -4, -5]} intensity={0.55} color="#a78bfa" />
        <pointLight position={[0, 4, 3]} intensity={0.6} color="#c084fc" />

        <Center top={false}>
          {hierarchyLevel === 'organ' && viewMode === 'surface' && (
            <Suspense fallback={null}>
              <NihNeuronSurfaceModel systemOpacity={systemOpacity} />
            </Suspense>
          )}

          {hierarchyLevel === 'organ' && viewMode === 'segmented' && (
            <NeuronOrganModel
              selectedStructureId={selectedStructureId}
              onSelectStructure={onSelectStructure}
              systemOpacity={systemOpacity}
              explodedAmount={explodedAmount}
              isolatedStructureId={isolatedStructureId}
              showLabels={showLabels}
              hiddenStructureIds={hiddenStructureIds}
              pulseProgress={pulseProgress}
              labels={labels}
              activeLabelId={activeLabelId}
              onSelectLabel={onSelectLabel}
            />
          )}

          {hierarchyLevel === 'tissue' && (
            <NervousTissue3DModel systemOpacity={systemOpacity} />
          )}

          {hierarchyLevel === 'cell' && (
            <NeuronCell3DModel systemOpacity={systemOpacity} />
          )}
        </Center>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={2.0}
          maxDistance={15.0}
        />
      </ResponsiveCanvas>
    </div>
  );
};
