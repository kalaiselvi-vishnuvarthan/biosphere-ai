import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls, Center } from '@react-three/drei';
import * as THREE from 'three';
import { WBC_STRUCTURES } from '../../../data/biologicalLibrary/models/bio004WbcData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Shield, Crosshair } from 'lucide-react';

export type WbcSubtype = 'neutrophil' | 'lymphocyte' | 'monocyte' | 'eosinophil' | 'basophil';

interface Wbc3DCanvasProps {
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
// 1. ORGAN LEVEL: 5 SCIENTIFICALLY ACCURATE LEUKOCYTE SUBTYPES
// ---------------------------------------------------------------------------

function WbcOrganModel({
  subtype,
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  phagocytosisStep,
  labels = [],
  activeLabelId = null,
  onSelectLabel,
}: {
  subtype: WbcSubtype;
  selectedStructureId: string | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  systemOpacity: number;
  explodedAmount: number;
  isolatedStructureId: string | null;
  showLabels: boolean;
  hiddenStructureIds: Set<string>;
  phagocytosisStep: number;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useFrame((_state, delta) => {
    if (groupRef.current && explodedAmount === 0) {
      groupRef.current.rotation.y += delta * 0.08;
    }
  });

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of WBC_STRUCTURES) {
      map.set(s.id, s);
    }
    return map;
  }, []);

  const getOpacity = (id: string) => {
    if (selectedStructureId && selectedStructureId !== id) {
      return Math.max(0.08, systemOpacity * 0.4);
    }
    return Math.max(0.08, systemOpacity);
  };

  const getEmissive = (id: string) => {
    if (selectedStructureId === id) return { color: '#38bdf8', intensity: 0.65 };
    if (hoveredId === id) return { color: '#facc15', intensity: 0.45 };
    return { color: '#000000', intensity: 0 };
  };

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

  // -------------------------------------------------------------------------
  // SUBTYPE A: NEUTROPHIL (Polymorphonuclear, 3-5 lobes, neutral lilac granules)
  // -------------------------------------------------------------------------
  if (subtype === 'neutrophil') {
    return (
      <group ref={groupRef}>
        {/* PLASMA MEMBRANE with PSEUDOPODIA */}
        {renderPart('plasma-membrane-pseudopodia', (
          <group>
            <mesh>
              <sphereGeometry args={[1.25, 32, 32]} />
              <meshStandardMaterial
                color="#e2e8f0"
                roughness={0.25}
                transparent={getOpacity('plasma-membrane-pseudopodia') < 0.98}
                opacity={getOpacity('plasma-membrane-pseudopodia') * 0.72}
                emissive={getEmissive('plasma-membrane-pseudopodia').color}
                emissiveIntensity={getEmissive('plasma-membrane-pseudopodia').intensity}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            {/* Extended pseudopodia lobes */}
            {[
              { pos: [1.15, 0.4, 0.3], scale: [0.35, 0.25, 0.25] },
              { pos: [-1.15, -0.3, 0.2], scale: [0.3, 0.35, 0.2] },
              { pos: [0.3, 1.15, -0.3], scale: [0.25, 0.4, 0.25] },
              { pos: [-0.4, -1.1, -0.2], scale: [0.3, 0.3, 0.25] },
            ].map((p, i) => (
              <mesh key={i} position={p.pos as [number, number, number]} scale={p.scale as [number, number, number]}>
                <sphereGeometry args={[1.0, 16, 16]} />
                <meshStandardMaterial
                  color="#cbd5e1"
                  roughness={0.3}
                  transparent={getOpacity('plasma-membrane-pseudopodia') < 0.98}
                  opacity={getOpacity('plasma-membrane-pseudopodia') * 0.65}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* MULTI-LOBED NUCLEUS (3 Lobes connected by chromatin threads) */}
        {renderPart('multi-lobed-nucleus', (
          <group>
            {[
              { pos: [-0.35, 0.15, 0.0], scale: [1.0, 0.82, 0.82], r: 0.42 },
              { pos: [0.15, -0.12, 0.12], scale: [0.92, 0.78, 0.82], r: 0.38 },
              { pos: [0.48, 0.1, -0.1], scale: [0.85, 0.75, 0.75], r: 0.34 },
            ].map((lobe, i) => (
              <mesh key={i} position={lobe.pos as [number, number, number]} scale={lobe.scale as [number, number, number]}>
                <sphereGeometry args={[lobe.r, 24, 24]} />
                <meshStandardMaterial
                  color="#4338ca"
                  roughness={0.2}
                  emissive={getEmissive('multi-lobed-nucleus').color || '#3730a3'}
                  emissiveIntensity={getEmissive('multi-lobed-nucleus').intensity || 0.4}
                  transparent={getOpacity('multi-lobed-nucleus') < 0.98}
                  opacity={getOpacity('multi-lobed-nucleus')}
                />
              </mesh>
            ))}
            {/* Chromatin filaments connecting the lobes */}
            {[
              { pos: [-0.1, 0.02, 0.06], rot: [0, 0, Math.PI / 4] },
              { pos: [0.32, -0.01, 0.01], rot: [0, 0, -Math.PI / 6] },
            ].map((c, i) => (
              <mesh key={i} position={c.pos as [number, number, number]} rotation={c.rot as [number, number, number]}>
                <capsuleGeometry args={[0.05, 0.28, 6, 12]} />
                <meshStandardMaterial color="#6366f1" roughness={0.3} />
              </mesh>
            ))}
          </group>
        ))}

        {/* PRIMARY AZUROPHILIC GRANULES (Dark purple, MPO) */}
        {renderPart('primary-granules', (
          <group>
            {[
              [0.5, 0.5, 0.4], [-0.4, 0.6, -0.3], [0.6, -0.3, 0.5],
              [-0.5, -0.4, 0.5], [0.3, 0.7, -0.4], [-0.6, 0.2, 0.6],
              [0.7, 0.0, -0.3], [-0.3, -0.6, -0.5], [0.1, 0.4, 0.7],
            ].map((pos, i) => (
              <mesh key={i} position={pos as [number, number, number]}>
                <sphereGeometry args={[0.08, 12, 12]} />
                <meshStandardMaterial
                  color="#7e22ce"
                  roughness={0.2}
                  emissive={getEmissive('primary-granules').color || '#6b21a8'}
                  emissiveIntensity={getEmissive('primary-granules').intensity || 0.5}
                  transparent={getOpacity('primary-granules') < 0.98}
                  opacity={getOpacity('primary-granules')}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* SECONDARY SPECIFIC GRANULES (Salmon-pink, Lactoferrin) */}
        {renderPart('secondary-granules', (
          <group>
            {[
              [-0.3, 0.4, 0.5], [0.4, -0.5, -0.4], [-0.5, -0.2, -0.6],
              [0.2, 0.3, -0.6], [-0.6, 0.5, 0.2], [0.5, 0.6, 0.1],
              [-0.1, -0.7, 0.3], [0.7, -0.1, 0.4], [-0.4, 0.1, -0.7],
              [0.3, -0.3, 0.7], [-0.7, -0.3, 0.1], [0.6, 0.3, -0.5],
            ].map((pos, i) => (
              <mesh key={i} position={pos as [number, number, number]}>
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshStandardMaterial
                  color="#ec4899"
                  roughness={0.2}
                  emissive={getEmissive('secondary-granules').color || '#db2777'}
                  emissiveIntensity={getEmissive('secondary-granules').intensity || 0.4}
                  transparent={getOpacity('secondary-granules') < 0.98}
                  opacity={getOpacity('secondary-granules')}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* PHAGOCYTIC VACUOLES & INTERACTIVE PHAGOCYTOSIS BACTERIUM */}
        {renderPart('phagocytic-vacuoles', (
          <group>
            {/* Phagosome vacuole */}
            <group position={[0.6, -0.5, 0.3]}>
              <mesh>
                <sphereGeometry args={[0.22, 16, 16]} />
                <meshStandardMaterial
                  color="#22d3ee"
                  roughness={0.2}
                  transparent
                  opacity={getOpacity('phagocytic-vacuoles') * 0.5}
                  emissive={phagocytosisStep >= 4 ? '#00f0ff' : getEmissive('phagocytic-vacuoles').color || '#06b6d4'}
                  emissiveIntensity={phagocytosisStep >= 4 ? 1.5 : 0.4}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
              {/* Target bacterium inside/approaching */}
              <mesh rotation={[0, 0, Math.PI / 4]}>
                <capsuleGeometry args={[0.045, 0.12, 6, 12]} />
                <meshStandardMaterial
                  color={phagocytosisStep >= 5 ? '#e11d48' : '#059669'}
                  emissive={phagocytosisStep >= 5 ? '#f43f5e' : '#10b981'}
                  emissiveIntensity={phagocytosisStep >= 5 ? 1.2 : 0.3}
                />
              </mesh>
            </group>
          </group>
        ))}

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

  // -------------------------------------------------------------------------
  // SUBTYPE B: LYMPHOCYTE (Huge round dark nucleus filling ~90% of cell)
  // -------------------------------------------------------------------------
  if (subtype === 'lymphocyte') {
    return (
      <group ref={groupRef}>
        {/* Scant sky-blue cytoplasm rim */}
        <mesh>
          <sphereGeometry args={[1.05, 32, 32]} />
          <meshStandardMaterial color="#bfdbfe" roughness={0.3} transparent opacity={systemOpacity * 0.4} side={THREE.DoubleSide} />
        </mesh>
        {/* Massive spherical intensely chromatic dark violet nucleus */}
        <mesh>
          <sphereGeometry args={[0.88, 32, 32]} />
          <meshStandardMaterial color="#1e1b4b" emissive="#312e81" emissiveIntensity={0.6} roughness={0.25} transparent opacity={systemOpacity} />
        </mesh>
      </group>
    );
  }

  // -------------------------------------------------------------------------
  // SUBTYPE C: MONOCYTE (Largest leukocyte, kidney/horseshoe-shaped nucleus)
  // -------------------------------------------------------------------------
  if (subtype === 'monocyte') {
    return (
      <group ref={groupRef} scale={[1.25, 1.25, 1.25]}>
        {/* Abundant grayish-blue ground-glass cytoplasm with ruffled edge */}
        <mesh>
          <sphereGeometry args={[1.15, 32, 32]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.35} transparent opacity={systemOpacity * 0.55} side={THREE.DoubleSide} />
        </mesh>
        {/* Kidney/Horseshoe-shaped indented nucleus */}
        <group position={[0, 0, 0]}>
          <mesh position={[-0.2, 0, 0]} scale={[1.0, 1.3, 0.9]}>
            <torusGeometry args={[0.42, 0.22, 16, 24, Math.PI * 1.3]} />
            <meshStandardMaterial color="#312e81" emissive="#4338ca" emissiveIntensity={0.35} roughness={0.25} />
          </mesh>
        </group>
      </group>
    );
  }

  // -------------------------------------------------------------------------
  // SUBTYPE D: EOSINOPHIL (Bilobed spectacle-shaped nucleus, coarse brick-red granules)
  // -------------------------------------------------------------------------
  if (subtype === 'eosinophil') {
    return (
      <group ref={groupRef}>
        <mesh>
          <sphereGeometry args={[1.2, 32, 32]} />
          <meshStandardMaterial color="#ffe4e6" roughness={0.3} transparent opacity={systemOpacity * 0.45} side={THREE.DoubleSide} />
        </mesh>
        {/* Bilobed spectacle-shaped nucleus */}
        <group>
          <mesh position={[-0.35, 0, 0]}>
            <sphereGeometry args={[0.38, 20, 20]} />
            <meshStandardMaterial color="#4c0519" emissive="#881337" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0.35, 0, 0]}>
            <sphereGeometry args={[0.38, 20, 20]} />
            <meshStandardMaterial color="#4c0519" emissive="#881337" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <capsuleGeometry args={[0.06, 0.4, 6, 12]} />
            <meshStandardMaterial color="#4c0519" />
          </mesh>
        </group>
        {/* Coarse brick-red/orange eosinophilic granules (Major Basic Protein) */}
        {Array.from({ length: 40 }, (_, i) => {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = 0.5 + Math.random() * 0.55;
          return (
            <mesh key={i} position={[
              r * Math.sin(phi) * Math.cos(theta),
              r * Math.sin(phi) * Math.sin(theta),
              r * Math.cos(phi)
            ]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshStandardMaterial color="#ea580c" emissive="#c2410c" emissiveIntensity={0.5} roughness={0.2} />
            </mesh>
          );
        })}
      </group>
    );
  }

  // -------------------------------------------------------------------------
  // SUBTYPE E: BASOPHIL (Obscured nucleus, coarse dark purple histamine granules)
  // -------------------------------------------------------------------------
  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[1.15, 32, 32]} />
        <meshStandardMaterial color="#ede9fe" roughness={0.3} transparent opacity={systemOpacity * 0.4} side={THREE.DoubleSide} />
      </mesh>
      {/* S-shaped nucleus partially masked by granules */}
      <mesh scale={[1.2, 0.8, 0.7]}>
        <sphereGeometry args={[0.45, 16, 16]} />
        <meshStandardMaterial color="#2e1065" emissive="#3b0764" emissiveIntensity={0.3} opacity={0.6} transparent />
      </mesh>
      {/* Dense dark purple/violet metachromatic granules (Histamine & Heparin) */}
      {Array.from({ length: 50 }, (_, i) => {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 0.35 + Math.random() * 0.7;
        return (
          <mesh key={i} position={[
            r * Math.sin(phi) * Math.cos(theta),
            r * Math.sin(phi) * Math.sin(theta),
            r * Math.cos(phi)
          ]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color="#3b0764" emissive="#581c87" emissiveIntensity={0.6} roughness={0.2} />
          </mesh>
        );
      })}
    </group>
  );
}

// ---------------------------------------------------------------------------
// 2. TISSUE LEVEL: WBC Differential in Blood Smear Matrix
// ---------------------------------------------------------------------------

function BloodWbcTissue3DModel({ systemOpacity }: { systemOpacity: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central Polymorphonuclear Neutrophil */}
      <group position={[0, 0, 0]}>
        <mesh>
          <sphereGeometry args={[0.8, 24, 24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} transparent opacity={systemOpacity * 0.4} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.2, 0, 0]}>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshStandardMaterial color="#4338ca" />
        </mesh>
        <mesh position={[0.2, 0, 0]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial color="#4338ca" />
        </mesh>
      </group>

      {/* Surrounding mature RBC biconcave discs for physiological scale */}
      {[
        [1.5, 0.4, 0.2], [-1.4, -0.5, -0.3], [0.3, 1.4, -0.4],
        [-0.5, -1.3, 0.3], [1.2, -0.8, 0.5], [-1.2, 0.7, 0.4]
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} rotation={[Math.random() * Math.PI, Math.random() * Math.PI, 0]}>
          <torusGeometry args={[0.22, 0.08, 10, 20]} />
          <meshStandardMaterial color="#dc2626" roughness={0.3} transparent opacity={systemOpacity * 0.5} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// 3. CELL LEVEL: Phagolysosome Respiratory Burst Complex
// ---------------------------------------------------------------------------

function NeutrophilCell3DModel({ systemOpacity }: { systemOpacity: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[1.3, 32, 32]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.2} transparent opacity={systemOpacity * 0.22} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* NADPH Oxidase subunits at the phagosomal membrane */}
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 1.25, 0, Math.sin(angle) * 1.25]} rotation={[0, -angle, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.2, 8]} />
            <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.6} />
          </mesh>
        );
      })}

      {/* Central Phagolysosome with active reactive oxygen species (ROS) */}
      <group position={[0, 0, 0]}>
        <mesh>
          <sphereGeometry args={[0.5, 20, 20]} />
          <meshStandardMaterial color="#0284c7" transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        {/* Degraded bacterium */}
        <mesh>
          <capsuleGeometry args={[0.08, 0.22, 8, 16]} />
          <meshStandardMaterial color="#e11d48" emissive="#be123c" emissiveIntensity={0.8} />
        </mesh>
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// 4. MAIN 3D CANVAS EXPORT WITH SUBTYPE & PHAGOCYTOSIS HUD
// ---------------------------------------------------------------------------

export const Wbc3DCanvas: React.FC<Wbc3DCanvasProps> = ({
  hierarchyLevel,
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
  const [subtype, setSubtype] = useState<WbcSubtype>('neutrophil');
  const [phagocytosisStep, setPhagocytosisStep] = useState<number>(1);

  const phagocytosisStages = [
    { step: 1, name: '1. Chemotaxis', desc: 'Migration toward bacterial chemical gradients (fMLP, C5a).' },
    { step: 2, name: '2. Opsonization', desc: 'Pathogen tagged with IgG antibodies and C3b complement.' },
    { step: 3, name: '3. Ingestion', desc: 'Pseudopodia engulf microbe into an intracellular phagosome.' },
    { step: 4, name: '4. Phagolysosome', desc: 'Primary & secondary granules fuse with phagosome.' },
    { step: 5, name: '5. Respiratory Burst', desc: 'NADPH oxidase generates superoxide (O₂⁻) & MPO generates HOCl.' },
    { step: 6, name: '6. Digestion & Clearance', desc: 'Acid hydrolases degrade pathogen; debris exocytosed.' },
  ];

  return (
    <div className="relative w-full h-full select-none bg-radial from-[#0f0a1e] via-[#080514] to-[#030209]">
      {/* SUBTYPE EXPLORATION BAR */}
      {hierarchyLevel === 'organ' && (
        <GlobalSimulationPanel
          title="WBC Subtypes"
          icon={<Shield className="w-3.5 h-3.5 text-cyan-400" />}
          accentColor="cyan"
          rightPanelOpen={rightPanelOpen}
          minimizedStatus={subtype.toUpperCase()}
        >
          {/* 5 Distinct WBC Subtype Buttons */}
          <div className="grid grid-cols-3 gap-1 text-[10px]">
            <button
              onClick={() => setSubtype('neutrophil')}
              className={`px-1.5 py-1 rounded-lg font-semibold transition-all ${
                subtype === 'neutrophil'
                  ? 'bg-cyan-600 text-white shadow-sm ring-1 ring-cyan-400'
                  : 'bg-[#050811] text-slate-400 hover:text-slate-200'
              }`}
            >
              Neutrophil (60%)
            </button>
            <button
              onClick={() => setSubtype('lymphocyte')}
              className={`px-1.5 py-1 rounded-lg font-semibold transition-all ${
                subtype === 'lymphocyte'
                  ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                  : 'bg-[#050811] text-slate-400 hover:text-slate-200'
              }`}
            >
              Lymphocyte (30%)
            </button>
            <button
              onClick={() => setSubtype('monocyte')}
              className={`px-1.5 py-1 rounded-lg font-semibold transition-all ${
                subtype === 'monocyte'
                  ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-400'
                  : 'bg-[#050811] text-slate-400 hover:text-slate-200'
              }`}
            >
              Monocyte (6%)
            </button>
            <button
              onClick={() => setSubtype('eosinophil')}
              className={`px-1.5 py-1 rounded-lg font-semibold transition-all ${
                subtype === 'eosinophil'
                  ? 'bg-rose-600 text-white shadow-sm ring-1 ring-rose-400'
                  : 'bg-[#050811] text-slate-400 hover:text-slate-200'
              }`}
            >
              Eosinophil (3%)
            </button>
            <button
              onClick={() => setSubtype('basophil')}
              className={`px-1.5 py-1 rounded-lg font-semibold transition-all ${
                subtype === 'basophil'
                  ? 'bg-purple-600 text-white shadow-sm ring-1 ring-purple-400'
                  : 'bg-[#050811] text-slate-400 hover:text-slate-200'
              }`}
            >
              Basophil (&lt;1%)
            </button>
          </div>

          {/* Phagocytosis Simulation Controller for Neutrophil */}
          {subtype === 'neutrophil' && (
            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="font-semibold text-slate-300 flex items-center gap-1">
                  <Crosshair className="w-3 h-3 text-cyan-400" />
                  Phagocytosis Cascade
                </span>
                <span className="font-mono text-cyan-400 font-bold">
                  Stage {phagocytosisStep}/6
                </span>
              </div>

              <div className="bg-[#050811] p-1.5 rounded-xl border border-slate-800 text-[11px] space-y-0.5">
                <div className="font-bold text-cyan-300">
                  {phagocytosisStages[phagocytosisStep - 1].name}
                </div>
                <div className="text-[10px] text-slate-400 leading-snug">
                  {phagocytosisStages[phagocytosisStep - 1].desc}
                </div>
              </div>

              <div className="flex items-center gap-1 pt-0.5">
                <button
                  onClick={() => setPhagocytosisStep((prev) => (prev > 1 ? prev - 1 : 6))}
                  className="flex-1 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-medium transition-colors"
                >
                  Prev Step
                </button>
                <button
                  onClick={() => setPhagocytosisStep((prev) => (prev < 6 ? prev + 1 : 1))}
                  className="flex-1 py-0.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-semibold transition-colors"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}
        </GlobalSimulationPanel>
      )}

      <ResponsiveCanvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => onSelectStructure(null)}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[6, 8, 7]} intensity={1.2} castShadow />
        <directionalLight position={[-6, -4, -5]} intensity={0.5} color="#818cf8" />
        <pointLight position={[0, 4, 3]} intensity={0.5} color="#e2e8f0" />

        <Center top={false}>
          {hierarchyLevel === 'organ' && (
            <WbcOrganModel
              subtype={subtype}
              selectedStructureId={selectedStructureId}
              onSelectStructure={onSelectStructure}
              systemOpacity={systemOpacity}
              explodedAmount={explodedAmount}
              isolatedStructureId={isolatedStructureId}
              showLabels={showLabels}
              hiddenStructureIds={hiddenStructureIds}
              phagocytosisStep={phagocytosisStep}
              labels={labels}
              activeLabelId={activeLabelId}
              onSelectLabel={onSelectLabel}
            />
          )}

          {hierarchyLevel === 'tissue' && (
            <BloodWbcTissue3DModel systemOpacity={systemOpacity} />
          )}

          {hierarchyLevel === 'cell' && (
            <NeutrophilCell3DModel systemOpacity={systemOpacity} />
          )}
        </Center>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={2.0}
          maxDistance={10.0}
        />
      </ResponsiveCanvas>
    </div>
  );
};
