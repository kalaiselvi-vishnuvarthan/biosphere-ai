import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls, Center } from '@react-three/drei';
import * as THREE from 'three';
import { RBC_STRUCTURES } from '../../../data/biologicalLibrary/models/bio003RbcData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { Wind, Sparkles } from 'lucide-react';

interface Rbc3DCanvasProps {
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
// Helper: Mathematically accurate Biconcave Erythrocyte Profile
// Evans & Fung (1972) parametric equation for human erythrocyte shape
// ---------------------------------------------------------------------------

function useBiconcaveGeometry(radius = 1.6, segments = 64) {
  return useMemo(() => {
    const points: THREE.Vector2[] = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps);
      const r = x * radius;
      const c0 = 0.10;
      const c1 = 0.95;
      const c2 = -0.45;
      const xSq = x * x;
      const profile = (1 - xSq > 0 ? Math.sqrt(1 - xSq) : 0) * (c0 + c1 * xSq + c2 * xSq * xSq);
      const y = profile * radius * 0.95;
      points.push(new THREE.Vector2(r, y));
    }
    return new THREE.LatheGeometry(points, segments);
  }, [radius, segments]);
}

// ---------------------------------------------------------------------------
// 1. ORGAN LEVEL: Red Blood Cell with Biconcave Morphology & Structures
// ---------------------------------------------------------------------------

function RbcOrganModel({
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  oxygenationState,
  isDeformed,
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
  oxygenationState: 'oxygenated' | 'deoxygenated';
  isDeformed: boolean;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const biconcaveGeom = useBiconcaveGeometry(1.55, 64);

  useFrame((_state, delta) => {
    if (groupRef.current && explodedAmount === 0) {
      groupRef.current.rotation.y += delta * 0.1;
    }
  });

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of RBC_STRUCTURES) {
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

  const membraneColor = oxygenationState === 'oxygenated' ? '#ef4444' : '#881337';
  const cytosolColor = oxygenationState === 'oxygenated' ? '#dc2626' : '#6b1129';
  const hemeColor = oxygenationState === 'oxygenated' ? '#b91c1c' : '#4c0519';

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

  const hemoglobinUnits = useMemo(() => {
    const list: [number, number, number][] = [];
    for (let i = 0; i < 45; i++) {
      const angle = (i / 45) * Math.PI * 2 + (i % 3) * 0.4;
      const r = 0.35 + (i % 7) * 0.16;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = ((i % 5) - 2) * 0.08;
      list.push([x, y, z]);
    }
    return list;
  }, []);

  return (
    <group ref={groupRef} scale={isDeformed ? [0.65, 1.45, 0.75] : [1, 1, 1]}>
      {/* 1. BICONCAVE ERYTHROCYTE MEMBRANE */}
      {renderPart('biconcave-membrane', (
        <group>
          <mesh geometry={biconcaveGeom}>
            <meshStandardMaterial
              color={membraneColor}
              roughness={0.28}
              metalness={0.08}
              transparent={getOpacity('biconcave-membrane') < 0.98}
              opacity={getOpacity('biconcave-membrane') * 0.92}
              emissive={getEmissive('biconcave-membrane').color}
              emissiveIntensity={getEmissive('biconcave-membrane').intensity}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={biconcaveGeom} scale={[1, -1, 1]}>
            <meshStandardMaterial
              color={membraneColor}
              roughness={0.28}
              metalness={0.08}
              transparent={getOpacity('biconcave-membrane') < 0.98}
              opacity={getOpacity('biconcave-membrane') * 0.92}
              emissive={getEmissive('biconcave-membrane').color}
              emissiveIntensity={getEmissive('biconcave-membrane').intensity}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* 2. SPECTRIN-ACTIN CYTOSKELETON */}
      {renderPart('spectrin-network', (
        <group>
          {Array.from({ length: 28 }, (_, i) => {
            const angle = (i / 28) * Math.PI * 2;
            const r = 1.25;
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;
            return (
              <group key={i} position={[x, 0, z]}>
                <mesh>
                  <sphereGeometry args={[0.045, 8, 8]} />
                  <meshStandardMaterial
                    color="#f59e0b"
                    roughness={0.3}
                    emissive={getEmissive('spectrin-network').color || '#d97706'}
                    emissiveIntensity={getEmissive('spectrin-network').intensity || 0.4}
                  />
                </mesh>
                <mesh position={[-x * 0.1, 0, -z * 0.1]} rotation={[0, -angle, 0]}>
                  <cylinderGeometry args={[0.015, 0.015, 0.35, 6]} />
                  <meshStandardMaterial color="#fbbf24" roughness={0.3} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* 3. LIPID BILAYER */}
      {renderPart('lipid-bilayer', (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.35, 0.08, 16, 48]} />
            <meshStandardMaterial
              color="#38bdf8"
              roughness={0.3}
              transparent={getOpacity('lipid-bilayer') < 0.98}
              opacity={getOpacity('lipid-bilayer') * 0.65}
              emissive={getEmissive('lipid-bilayer').color || '#0284c7'}
              emissiveIntensity={getEmissive('lipid-bilayer').intensity || 0.3}
            />
          </mesh>
        </group>
      ))}

      {/* 4. ANION EXCHANGER 1 (BAND 3) */}
      {renderPart('band3-complex', (
        <group>
          {Array.from({ length: 14 }, (_, i) => {
            const angle = (i / 14) * Math.PI * 2;
            const r = 1.35;
            return (
              <mesh key={i} position={[Math.cos(angle) * r, 0.1, Math.sin(angle) * r]} rotation={[0, -angle, 0]}>
                <boxGeometry args={[0.09, 0.18, 0.09]} />
                <meshStandardMaterial
                  color="#10b981"
                  roughness={0.25}
                  emissive={getEmissive('band3-complex').color || '#059669'}
                  emissiveIntensity={getEmissive('band3-complex').intensity || 0.4}
                />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* 5. PACKED HEMOGLOBIN (HbA) */}
      {renderPart('hemoglobin-stroma', (
        <group>
          {hemoglobinUnits.map((pos, i) => (
            <group key={i} position={pos}>
              <mesh>
                <dodecahedronGeometry args={[0.065, 0]} />
                <meshStandardMaterial
                  color={cytosolColor}
                  roughness={0.3}
                  emissive={getEmissive('hemoglobin-stroma').color || hemeColor}
                  emissiveIntensity={getEmissive('hemoglobin-stroma').intensity || 0.35}
                />
              </mesh>
              {oxygenationState === 'oxygenated' && (
                <mesh position={[0, 0, 0.04]}>
                  <sphereGeometry args={[0.018, 6, 6]} />
                  <meshStandardMaterial color="#38bdf8" emissive="#00f0ff" emissiveIntensity={1.2} />
                </mesh>
              )}
            </group>
          ))}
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

// ---------------------------------------------------------------------------
// 2. TISSUE LEVEL: Blood Tissue with Rouleaux Formation & Capillary Flow
// ---------------------------------------------------------------------------

function BloodTissue3DModel({ systemOpacity }: { systemOpacity: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const biconcaveGeom = useBiconcaveGeometry(0.55, 32);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Rouleaux stack (physiological RBC aggregation) */}
      {[-0.6, -0.3, 0, 0.3, 0.6].map((y, i) => (
        <group key={i} position={[0, y, 0]} rotation={[0, i * 0.2, 0]}>
          <mesh geometry={biconcaveGeom}>
            <meshStandardMaterial color="#dc2626" roughness={0.3} transparent opacity={systemOpacity} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={biconcaveGeom} scale={[1, -1, 1]}>
            <meshStandardMaterial color="#dc2626" roughness={0.3} transparent opacity={systemOpacity} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Free circulating erythrocytes */}
      {[
        { pos: [1.6, 0.4, 0.5], rot: [0.5, 0.3, 0] },
        { pos: [-1.4, -0.3, 0.8], rot: [0.2, -0.4, 0.3] },
        { pos: [0.9, -0.6, -1.2], rot: [-0.3, 0.6, 0.1] },
        { pos: [-0.8, 0.6, -0.9], rot: [0.4, 0.2, -0.5] },
      ].map((rbc, i) => (
        <group key={`circ-${i}`} position={rbc.pos as [number, number, number]} rotation={rbc.rot as [number, number, number]}>
          <mesh geometry={biconcaveGeom}>
            <meshStandardMaterial color="#ef4444" roughness={0.3} transparent opacity={systemOpacity * 0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={biconcaveGeom} scale={[1, -1, 1]}>
            <meshStandardMaterial color="#ef4444" roughness={0.3} transparent opacity={systemOpacity * 0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Translucent Capillary Endothelium Wall outline */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.5, 1.5, 4.5, 24, 1, true]} />
        <meshStandardMaterial
          color="#38bdf8"
          wireframe
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// 3. CELL LEVEL: Molecular Hemoglobin Tetramer & Spectrin Junction
// ---------------------------------------------------------------------------

function HemoglobinMolecular3DModel({ systemOpacity }: { systemOpacity: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.2;
      groupRef.current.rotation.z += delta * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {/* 2 Alpha Globin Subunits (Blue/Cyan) */}
      <group position={[-0.45, 0.35, 0]}>
        <mesh>
          <dodecahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={0.3} roughness={0.3} transparent opacity={systemOpacity} />
        </mesh>
        <mesh position={[0.1, 0, 0.2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.04, 12]} />
          <meshStandardMaterial color="#dc2626" emissive="#b91c1c" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0.1, 0.03, 0.2]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.8} />
        </mesh>
      </group>

      <group position={[0.45, -0.35, 0]}>
        <mesh>
          <dodecahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={0.3} roughness={0.3} transparent opacity={systemOpacity} />
        </mesh>
        <mesh position={[-0.1, 0, 0.2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.04, 12]} />
          <meshStandardMaterial color="#dc2626" emissive="#b91c1c" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[-0.1, 0.03, 0.2]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {/* 2 Beta Globin Subunits (Purple/Indigo) */}
      <group position={[0.45, 0.35, 0]}>
        <mesh>
          <dodecahedronGeometry args={[0.44, 1]} />
          <meshStandardMaterial color="#7c3aed" emissive="#6d28d9" emissiveIntensity={0.3} roughness={0.3} transparent opacity={systemOpacity} />
        </mesh>
        <mesh position={[-0.1, 0, 0.2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.04, 12]} />
          <meshStandardMaterial color="#dc2626" emissive="#b91c1c" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[-0.1, 0.03, 0.2]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.8} />
        </mesh>
      </group>

      <group position={[-0.45, -0.35, 0]}>
        <mesh>
          <dodecahedronGeometry args={[0.44, 1]} />
          <meshStandardMaterial color="#7c3aed" emissive="#6d28d9" emissiveIntensity={0.3} roughness={0.3} transparent opacity={systemOpacity} />
        </mesh>
        <mesh position={[0.1, 0, 0.2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.04, 12]} />
          <meshStandardMaterial color="#dc2626" emissive="#b91c1c" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0.1, 0.03, 0.2]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.8} />
        </mesh>
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// 4. MAIN 3D CANVAS EXPORT
// ---------------------------------------------------------------------------

export const Rbc3DCanvas: React.FC<Rbc3DCanvasProps> = ({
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
  const [oxygenationState, setOxygenationState] = useState<'oxygenated' | 'deoxygenated'>('oxygenated');
  const [isDeformed, setIsDeformed] = useState<boolean>(false);

  return (
    <div className="relative w-full h-full select-none bg-radial from-[#180a0e] via-[#0d0508] to-[#040103]">
      {/* GAS TRANSPORT & DEFORMABILITY HUD */}
      {hierarchyLevel === 'organ' && (
        <GlobalSimulationPanel
          title="Gas Exchange"
          icon={<Wind className="w-3.5 h-3.5 text-rose-400" />}
          accentColor="rose"
          rightPanelOpen={rightPanelOpen}
          minimizedStatus={oxygenationState === 'oxygenated' ? '98.5% SaO₂' : '74.2% SaO₂'}
        >
          {/* Lungs vs Tissues Toggle */}
          <div className="grid grid-cols-2 bg-[#050811] p-0.5 rounded-lg border border-slate-800 text-[10px]">
            <button
              onClick={() => setOxygenationState('oxygenated')}
              className={`py-1 rounded font-semibold transition-colors ${
                oxygenationState === 'oxygenated'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Lungs (O₂ High)
            </button>
            <button
              onClick={() => setOxygenationState('deoxygenated')}
              className={`py-1 rounded font-semibold transition-colors ${
                oxygenationState === 'deoxygenated'
                  ? 'bg-rose-900 text-rose-200 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tissues (CO₂ High)
            </button>
          </div>

          {/* Blood Gas Parameters Display */}
          <div className="bg-[#050811] p-1.5 rounded-xl border border-slate-800 space-y-1 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">SaO₂ Saturation:</span>
              <span className={`font-mono font-bold ${oxygenationState === 'oxygenated' ? 'text-red-400' : 'text-rose-400'}`}>
                {oxygenationState === 'oxygenated' ? '98.5% (Oxy-Hb)' : '74.2% (Deoxy-Hb)'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>PO₂ Tension:</span>
              <span className="font-mono text-slate-200">
                {oxygenationState === 'oxygenated' ? '100 mmHg' : '40 mmHg'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>Bohr Shift:</span>
              <span className="font-mono text-emerald-400">
                {oxygenationState === 'oxygenated' ? 'R-State (Relaxed)' : 'T-State (Tense)'}
              </span>
            </div>
          </div>

          {/* Deformability Toggle */}
          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800">
            <span className="text-slate-300">Capillary:</span>
            <button
              onClick={() => setIsDeformed(!isDeformed)}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-all ${
                isDeformed
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Sparkles className="w-2.5 h-2.5 text-amber-300" />
              {isDeformed ? 'Squeezing (4 μm)' : 'Biconcave (7.8 μm)'}
            </button>
          </div>
        </GlobalSimulationPanel>
      )}

      <ResponsiveCanvas
        camera={{ position: [0, 0, 5.0], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => onSelectStructure(null)}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[6, 8, 7]} intensity={1.2} castShadow />
        <directionalLight position={[-6, -4, -5]} intensity={0.5} color="#ef4444" />
        <pointLight position={[0, 4, 3]} intensity={0.6} color="#ffffff" />

        <Center top={false}>
          {hierarchyLevel === 'organ' && (
            <RbcOrganModel
              selectedStructureId={selectedStructureId}
              onSelectStructure={onSelectStructure}
              systemOpacity={systemOpacity}
              explodedAmount={explodedAmount}
              isolatedStructureId={isolatedStructureId}
              showLabels={showLabels}
              hiddenStructureIds={hiddenStructureIds}
              oxygenationState={oxygenationState}
              isDeformed={isDeformed}
              labels={labels}
              activeLabelId={activeLabelId}
              onSelectLabel={onSelectLabel}
            />
          )}

          {hierarchyLevel === 'tissue' && (
            <BloodTissue3DModel systemOpacity={systemOpacity} />
          )}

          {hierarchyLevel === 'cell' && (
            <HemoglobinMolecular3DModel systemOpacity={systemOpacity} />
          )}
        </Center>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={1.5}
          maxDistance={12.0}
        />
      </ResponsiveCanvas>
    </div>
  );
};
