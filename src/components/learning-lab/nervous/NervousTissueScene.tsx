import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulationEngine } from '../engine/SimulationEngineContext';
import type { AnatomicalStructure } from '../../../data/learningLab/learningLabTypes';

interface StructureMeshProps {
  structure: AnatomicalStructure;
  isSelected: boolean;
  isIsolated: boolean;
  isHidden: boolean;
  transparency: number;
  onClick: (e: any) => void;
}

// -----------------------------------------------------------------------------
// 1. GREY MATTER VS WHITE MATTER TISSUE ARCHITECTURE
// -----------------------------------------------------------------------------
export const GreyAndWhiteMatterMesh: React.FC<StructureMeshProps> = ({
  structure,
  isSelected,
  isIsolated,
  isHidden,
  transparency,
  onClick
}) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.4;
    groupRef.current.rotation.y = Math.sin(t) * 0.08;
  });

  if (isHidden) return null;
  const opacity = isIsolated ? 1.0 : isSelected ? 1.0 : transparency;

  return (
    <group ref={groupRef} position={[-2.2, 0, 0]} onClick={onClick}>
      <Html position={[0, 1.5, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-sky-950/85 border border-sky-400/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-sky-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Grey Matter (Neuropil) vs White Matter (Tracts)
        </div>
      </Html>

      {/* GREY MATTER ZONE (Left Hemisphere Box: somas, dendrites, synaptic beds) */}
      <group position={[-0.7, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.2, 2.0, 0.9]} />
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.6}
            metalness={0.05}
            transparent={opacity < 1}
            opacity={opacity}
            emissive={isSelected && structure.id === 'grey_matter' ? '#38bdf8' : '#000000'}
            emissiveIntensity={0.3}
          />
        </mesh>
        <Html position={[0, -1.2, 0]} center distanceFactor={9} pointerEvents="none">
          <div className="bg-slate-900/85 border border-slate-400/60 px-2 py-0.5 rounded text-[10px] text-slate-200 font-mono">
            Grey Matter: Somas & Neuropil
          </div>
        </Html>

        {/* Embedded Neuronal Somas & Dendritic Trees */}
        {[-0.5, 0.0, 0.5].map((y, i) => (
          <group key={`soma-${i}`} position={[Math.cos(i) * 0.2, y, 0.1]}>
            <mesh>
              <sphereGeometry args={[0.12, 14, 14]} />
              <meshStandardMaterial color="#8b5cf6" emissive="#6d28d9" emissiveIntensity={0.4} />
            </mesh>
            {/* Tiny dendritic radiating lines */}
            <mesh position={[0.1, 0.1, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.2, 6]} />
              <meshBasicMaterial color="#c084fc" />
            </mesh>
          </group>
        ))}
      </group>

      {/* WHITE MATTER ZONE (Right Hemisphere Box: dense parallel myelinated tracts) */}
      <group position={[0.7, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.2, 2.0, 0.9]} />
          <meshStandardMaterial
            color="#f1f5f9"
            roughness={0.3}
            metalness={0.1}
            transparent={opacity < 1}
            opacity={opacity}
            emissive={isSelected && structure.id === 'white_matter' ? '#0ea5e9' : '#000000'}
            emissiveIntensity={0.3}
          />
        </mesh>
        <Html position={[0, -1.2, 0]} center distanceFactor={9} pointerEvents="none">
          <div className="bg-sky-950/85 border border-sky-400/60 px-2 py-0.5 rounded text-[10px] text-sky-200 font-mono">
            White Matter: Myelinated Axon Tracts
          </div>
        </Html>

        {/* Parallel Vertical Myelinated Axons */}
        {[-0.3, 0.0, 0.3].map((x, i) => (
          <mesh key={`tract-${i}`} position={[x, 0, 0.1]}>
            <cylinderGeometry args={[0.045, 0.045, 1.8, 12]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.2} emissive="#0284c7" emissiveIntensity={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// -----------------------------------------------------------------------------
// 2. PERIPHERAL NERVE CROSS-SECTION (Epi-, Peri-, and Endoneurium)
// -----------------------------------------------------------------------------
export const PeripheralNerveCrossSectionMesh: React.FC<StructureMeshProps> = ({
  structure: _structure,
  isSelected,
  isIsolated,
  isHidden,
  transparency,
  onClick
}) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.5;
    groupRef.current.rotation.y = t * 0.2;
  });

  if (isHidden) return null;
  const opacity = isIsolated ? 1.0 : isSelected ? 1.0 : transparency;

  return (
    <group ref={groupRef} position={[2.2, 0, 0]} onClick={onClick}>
      <Html position={[0, 1.5, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-emerald-950/85 border border-emerald-400/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-emerald-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Peripheral Nerve Cross-Section (Epi-, Peri-, Endoneurium)
        </div>
      </Html>

      {/* Outer Layer: EPINEURIUM (Dense outer collagen sheath) */}
      <mesh>
        <cylinderGeometry args={[1.05, 1.05, 1.8, 32, 1, true]} />
        <meshStandardMaterial
          color="#10b981"
          roughness={0.5}
          side={THREE.DoubleSide}
          transparent={opacity < 1}
          opacity={opacity}
          emissive={isSelected ? '#059669' : '#000000'}
          emissiveIntensity={0.3}
        />
      </mesh>
      <Html position={[1.1, 0.6, 0]} center distanceFactor={9} pointerEvents="none">
        <div className="bg-emerald-950/80 border border-emerald-500/50 px-2 py-0.5 rounded text-[10px] text-emerald-300 font-mono">
          Epineurium
        </div>
      </Html>

      {/* Middle Layer: PERINEURIUM (Fascicle Sheath forming Blood-Nerve Barrier) */}
      {[-0.45, 0.45].map((x, idx) => (
        <group key={`fascicle-${idx}`} position={[x, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.38, 0.38, 1.85, 24, 1, true]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          <Html position={[0, -0.6, 0.4]} center distanceFactor={9} pointerEvents="none">
            <div className="bg-sky-950/80 border border-sky-500/50 px-1.5 py-0.5 rounded text-[9px] text-sky-300 font-mono">
              Perineurium
            </div>
          </Html>

          {/* Innermost: ENDONEURIUM wrapping individual myelinated axons */}
          {[-0.15, 0.15].map((ax, aIdx) => (
            <mesh key={`axon-${aIdx}`} position={[ax, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 1.9, 12]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.2} emissive="#d97706" emissiveIntensity={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

// -----------------------------------------------------------------------------
// 3. SYNAPTIC TISSUE STRUCTURES (Dense Neuropil Field)
// -----------------------------------------------------------------------------
export const SynapticTissueFieldMesh: React.FC<StructureMeshProps> = ({
  structure: _structure,
  isSelected: _isSelected,
  isIsolated: _isIsolated,
  isHidden,
  transparency: _transparency,
  onClick
}) => {
  const vesiclesRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!vesiclesRef.current) return;
    const t = clock.getElapsedTime() * 1.5;
    vesiclesRef.current.children.forEach((c, idx) => {
      c.position.y = Math.sin(t + idx * 0.6) * 0.05 - 0.1;
    });
  });

  if (isHidden) return null;

  return (
    <group position={[0, -0.2, 0]} onClick={onClick}>
      <Html position={[0, 1.3, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-cyan-950/85 border border-cyan-400/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-cyan-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Synaptic Neuropil Field (Presynaptic Bouton & Dendritic Spine)
        </div>
      </Html>

      {/* Presynaptic Terminal Bouton (Top Bulb) */}
      <mesh position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshStandardMaterial color="#10b981" roughness={0.3} emissive="#059669" emissiveIntensity={0.3} />
      </mesh>

      {/* Floating Synaptic Vesicles inside Bouton */}
      <group ref={vesiclesRef} position={[0, 0.35, 0]}>
        {[-0.15, 0.0, 0.15].map((x, i) => (
          <mesh key={`ves-${i}`} position={[x, -0.1, 0]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>

      {/* Synaptic Cleft (20 nm space) Indicator */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.04, 24]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.5} />
      </mesh>
      <Html position={[0.5, 0.02, 0]} center distanceFactor={9} pointerEvents="none">
        <div className="bg-cyan-950/85 border border-cyan-500/60 px-2 py-0.5 rounded text-[10px] text-cyan-300 font-mono">
          Synaptic Cleft (20 nm)
        </div>
      </Html>

      {/* Postsynaptic Dendritic Spine Head (Bottom Cup) */}
      <mesh position={[0, -0.38, 0]}>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshStandardMaterial color="#8b5cf6" roughness={0.3} emissive="#6d28d9" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
};

// -----------------------------------------------------------------------------
// MAIN NERVOUS TISSUE SCENE
// -----------------------------------------------------------------------------
export const NervousTissueScene: React.FC = () => {
  const {
    structures,
    selectedStructure,
    isolatedStructureId,
    hiddenStructureIds,
    transparency,
    selectStructure
  } = useSimulationEngine();

  const greyMatter = useMemo(
    () => structures.find(s => s.id === 'grey_matter') || structures[0],
    [structures]
  );
  const nerveCross = useMemo(
    () => structures.find(s => s.id === 'peripheral_nerve_cross_section') || structures[0],
    [structures]
  );
  const synapticField = useMemo(
    () => structures.find(s => s.id === 'synaptic_tissue_structures') || structures[0],
    [structures]
  );

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Grey Matter vs White Matter (Left) */}
      <GreyAndWhiteMatterMesh
        structure={greyMatter}
        isSelected={selectedStructure?.id === 'grey_matter' || selectedStructure?.id === 'white_matter'}
        isIsolated={isolatedStructureId === 'grey_matter'}
        isHidden={hiddenStructureIds.has('grey_matter')}
        transparency={transparency}
        onClick={(e) => {
          e.stopPropagation();
          selectStructure(greyMatter);
        }}
      />

      {/* 2. Synaptic Neuropil Field (Center) */}
      <SynapticTissueFieldMesh
        structure={synapticField}
        isSelected={selectedStructure?.id === 'synaptic_tissue_structures' || selectedStructure?.id === 'synapse'}
        isIsolated={isolatedStructureId === 'synaptic_tissue_structures'}
        isHidden={hiddenStructureIds.has('synaptic_tissue_structures')}
        transparency={transparency}
        onClick={(e) => {
          e.stopPropagation();
          selectStructure(synapticField);
        }}
      />

      {/* 3. Peripheral Nerve Cross-Section (Right) */}
      <PeripheralNerveCrossSectionMesh
        structure={nerveCross}
        isSelected={selectedStructure?.id === 'peripheral_nerve_cross_section'}
        isIsolated={isolatedStructureId === 'peripheral_nerve_cross_section'}
        isHidden={hiddenStructureIds.has('peripheral_nerve_cross_section')}
        transparency={transparency}
        onClick={(e) => {
          e.stopPropagation();
          selectStructure(nerveCross);
        }}
      />
    </group>
  );
};
