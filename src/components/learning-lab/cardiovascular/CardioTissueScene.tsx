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
// 1. CARDIAC MUSCLE TISSUE MESH (Branching striated fibers with intercalated discs)
// -----------------------------------------------------------------------------
export const CardiacMuscleTissueMesh: React.FC<StructureMeshProps> = ({
  structure: _structure,
  isSelected,
  isIsolated,
  isHidden,
  transparency,
  onClick
}) => {
  const groupRef = useRef<THREE.Group>(null);

  // Animate rhythmic contraction wave
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 4.5;
    const contraction = Math.sin(t) * 0.05;
    groupRef.current.scale.set(1.0 + contraction, 1.0 - contraction * 0.5, 1.0);
  });

  if (isHidden) return null;
  const opacity = isIsolated ? 1.0 : isSelected ? 1.0 : transparency;

  return (
    <group ref={groupRef} position={[-2.2, 0, 0]} onClick={onClick}>
      {/* Label Badge */}
      <Html position={[0, 1.4, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-red-950/80 border border-red-500/50 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-red-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Cardiac Muscle Tissue (Branching Syncytium)
        </div>
      </Html>

      {/* Main Longitudinal Branching Myofiber 1 */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 2.2, 24]} />
        <meshStandardMaterial
          color={isSelected ? '#ff4d6d' : '#b91c1c'}
          roughness={0.4}
          metalness={0.1}
          transparent={opacity < 1}
          opacity={opacity}
          emissive={isSelected ? '#e11d48' : '#000000'}
          emissiveIntensity={isSelected ? 0.35 : 0}
        />
      </mesh>

      {/* Branching Diagonal Fiber */}
      <mesh position={[0.4, 0.1, 0]} rotation={[0, 0, -0.6]}>
        <cylinderGeometry args={[0.18, 0.18, 1.4, 24]} />
        <meshStandardMaterial
          color={isSelected ? '#ff4d6d' : '#991b1b'}
          roughness={0.45}
          metalness={0.1}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>

      {/* Parallel Lower Myofiber 2 */}
      <mesh position={[0.8, -0.4, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 2.0, 24]} />
        <meshStandardMaterial
          color={isSelected ? '#ff4d6d' : '#b91c1c'}
          roughness={0.4}
          metalness={0.1}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>

      {/* Transverse Cross-Striations (Sarcomere A-bands & I-bands) */}
      {[-0.8, -0.5, -0.2, 0.1, 0.4, 0.7].map((y, idx) => (
        <mesh key={`striation-${idx}`} position={[0, y + 0.4, 0]}>
          <ringGeometry args={[0.21, 0.23, 24]} />
          <meshBasicMaterial color="#fca5a5" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Intercalated Discs (Stepped Dark Transverse Bands with Gap Junctions) */}
      <group position={[0, 0.05, 0]}>
        <mesh>
          <cylinderGeometry args={[0.235, 0.235, 0.06, 24]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.6}
            roughness={0.3}
          />
        </mesh>
        <Html position={[0.45, 0, 0]} center distanceFactor={9} pointerEvents="none">
          <div className="bg-amber-950/80 border border-amber-500/60 px-2 py-0.5 rounded text-[10px] text-amber-300 font-mono">
            Intercalated Disc (Gap Junctions)
          </div>
        </Html>
      </group>

      {/* Centralized Oval Nucleus */}
      <mesh position={[0, 0.6, 0.05]}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial color="#8b5cf6" roughness={0.3} emissive="#6d28d9" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0.8, -0.3, 0.05]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#8b5cf6" roughness={0.3} emissive="#6d28d9" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
};

// -----------------------------------------------------------------------------
// 2. ARTERIAL WALL LAYERS MESH (3 Concentric Tunics: Intima, Media, Adventitia)
// -----------------------------------------------------------------------------
export const ArterialWallLayersMesh: React.FC<StructureMeshProps> = ({
  structure,
  isSelected,
  isIsolated,
  isHidden,
  transparency,
  onClick
}) => {
  const groupRef = useRef<THREE.Group>(null);

  // Subtle pulsatile expansion
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 4.5;
    const pulse = Math.sin(t) * 0.025;
    groupRef.current.scale.set(1.0 + pulse, 1.0, 1.0 + pulse);
  });

  if (isHidden) return null;
  const opacity = isIsolated ? 1.0 : isSelected ? 1.0 : transparency;

  return (
    <group ref={groupRef} position={[2.2, 0, 0]} onClick={onClick}>
      {/* Title Label */}
      <Html position={[0, 1.6, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-rose-950/80 border border-rose-500/50 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-rose-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Arterial Wall (3 Concentric Tunics)
        </div>
      </Html>

      {/* Layer 1: TUNICA INTIMA (Innermost endothelial lining) */}
      <group>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 2.0, 32, 1, true, 0, Math.PI * 1.5]} />
          <meshStandardMaterial
            color="#fda4af"
            roughness={0.25}
            metalness={0.1}
            side={THREE.DoubleSide}
            transparent={opacity < 1}
            opacity={opacity}
            emissive={isSelected && structure.id === 'tunica_intima' ? '#f43f5e' : '#000000'}
            emissiveIntensity={0.4}
          />
        </mesh>
        <Html position={[-0.45, 0.6, 0]} center distanceFactor={9} pointerEvents="none">
          <div className="bg-pink-950/80 border border-pink-500/60 px-2 py-0.5 rounded text-[10px] text-pink-300 font-mono">
            1. Tunica Intima (Endothelium)
          </div>
        </Html>
      </group>

      {/* Layer 2: TUNICA MEDIA (Middle thick muscular and elastic coat) */}
      <group>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.75, 0.75, 2.0, 32, 1, true, 0, Math.PI * 1.5]} />
          <meshStandardMaterial
            color="#ea580c"
            roughness={0.45}
            metalness={0.1}
            side={THREE.DoubleSide}
            transparent={opacity < 1}
            opacity={opacity}
            emissive={isSelected && structure.id === 'tunica_media' ? '#ea580c' : '#000000'}
            emissiveIntensity={0.4}
          />
        </mesh>
        <Html position={[0.78, 0.1, 0.3]} center distanceFactor={9} pointerEvents="none">
          <div className="bg-amber-950/80 border border-amber-500/60 px-2 py-0.5 rounded text-[10px] text-amber-300 font-mono">
            2. Tunica Media (Smooth Muscle & Elastin)
          </div>
        </Html>
      </group>

      {/* Layer 3: TUNICA ADVENTITIA (Outer protective collagenous sheath with vasa vasorum) */}
      <group>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.95, 0.95, 2.0, 32, 1, true, 0, Math.PI * 1.5]} />
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.6}
            metalness={0.05}
            side={THREE.DoubleSide}
            transparent={opacity < 1}
            opacity={opacity}
            emissive={isSelected && structure.id === 'tunica_adventitia' ? '#94a3b8' : '#000000'}
            emissiveIntensity={0.3}
          />
        </mesh>
        <Html position={[0.98, -0.6, 0.3]} center distanceFactor={9} pointerEvents="none">
          <div className="bg-slate-900/80 border border-slate-400/60 px-2 py-0.5 rounded text-[10px] text-slate-300 font-mono">
            3. Tunica Adventitia (Collagen Sheath)
          </div>
        </Html>
      </group>

      {/* Blood Lumen Core Indicator */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.38, 0.38, 2.05, 24]} />
        <meshStandardMaterial color="#991b1b" roughness={0.2} transparent opacity={0.45} />
      </mesh>
    </group>
  );
};

// -----------------------------------------------------------------------------
// 3. CAPILLARY WALL & BLOOD TISSUE FLUID MATRIX
// -----------------------------------------------------------------------------
export const CapillaryAndBloodTissueMesh: React.FC<StructureMeshProps> = ({
  structure: _structure,
  isSelected,
  isIsolated,
  isHidden,
  transparency,
  onClick
}) => {
  const particlesRef = useRef<THREE.Group>(null);

  // Flowing corpuscles inside capillary
  useFrame(({ clock }) => {
    if (!particlesRef.current) return;
    const t = clock.getElapsedTime() * 1.2;
    particlesRef.current.children.forEach((child, idx) => {
      child.position.y = ((idx * 0.4 - t) % 2.0) - 1.0;
    });
  });

  if (isHidden) return null;
  const opacity = isIsolated ? 1.0 : isSelected ? 1.0 : transparency;

  return (
    <group position={[0, -0.4, 0]} onClick={onClick}>
      {/* Title Label */}
      <Html position={[0, 1.4, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-purple-950/80 border border-purple-500/50 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-purple-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Capillary Wall (Single Endothelial Layer) & Blood Tissue
        </div>
      </Html>

      {/* Capillary Monolayer Cylinder */}
      <mesh>
        <cylinderGeometry args={[0.35, 0.35, 2.2, 24, 1, true]} />
        <meshStandardMaterial
          color="#c084fc"
          roughness={0.3}
          metalness={0.1}
          side={THREE.DoubleSide}
          transparent
          opacity={opacity * 0.4}
          wireframe={false}
        />
      </mesh>

      {/* Endothelial Cell Nuclei bumps along capillary tube */}
      {[-0.6, 0.0, 0.6].map((y, idx) => (
        <mesh key={`endo-nuc-${idx}`} position={[Math.cos(idx * 2) * 0.35, y, Math.sin(idx * 2) * 0.35]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#a855f7" emissive="#7e22ce" emissiveIntensity={0.5} />
        </mesh>
      ))}

      {/* Flowing Blood Cells in Single File */}
      <group ref={particlesRef}>
        {[-0.8, -0.4, 0.0, 0.4, 0.8].map((initY, idx) => (
          <mesh key={`rbc-dot-${idx}`} position={[0, initY, 0]} rotation={[0.4, 0.3, idx * 0.5]}>
            <torusGeometry args={[0.08, 0.04, 12, 18]} />
            <meshStandardMaterial color="#dc2626" roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// -----------------------------------------------------------------------------
// MAIN CARDIO TISSUE SCENE
// -----------------------------------------------------------------------------
export const CardioTissueScene: React.FC = () => {
  const {
    structures,
    selectedStructure,
    isolatedStructureId,
    hiddenStructureIds,
    transparency,
    selectStructure
  } = useSimulationEngine();

  const cardiacTissue = useMemo(
    () => structures.find(s => s.id === 'cardiac_muscle_tissue') || structures[0],
    [structures]
  );
  const arterialTissue = useMemo(
    () => structures.find(s => s.id === 'arterial_wall_layers') || structures[0],
    [structures]
  );
  const capillaryTissue = useMemo(
    () => structures.find(s => s.id === 'capillary_wall') || structures[0],
    [structures]
  );

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Branching Cardiac Muscle Tissue (Left) */}
      <CardiacMuscleTissueMesh
        structure={cardiacTissue}
        isSelected={selectedStructure?.id === 'cardiac_muscle_tissue' || selectedStructure?.id === 'intercalated_discs'}
        isIsolated={isolatedStructureId === 'cardiac_muscle_tissue'}
        isHidden={hiddenStructureIds.has('cardiac_muscle_tissue')}
        transparency={transparency}
        onClick={(e) => {
          e.stopPropagation();
          selectStructure(cardiacTissue);
        }}
      />

      {/* 2. Capillary Wall & Blood Fluid Matrix (Center) */}
      <CapillaryAndBloodTissueMesh
        structure={capillaryTissue}
        isSelected={selectedStructure?.id === 'capillary_wall' || selectedStructure?.id === 'blood_tissue'}
        isIsolated={isolatedStructureId === 'capillary_wall'}
        isHidden={hiddenStructureIds.has('capillary_wall')}
        transparency={transparency}
        onClick={(e) => {
          e.stopPropagation();
          selectStructure(capillaryTissue);
        }}
      />

      {/* 3. Arterial Wall Layers (Right) */}
      <ArterialWallLayersMesh
        structure={arterialTissue}
        isSelected={
          selectedStructure?.id === 'arterial_wall_layers' ||
          selectedStructure?.id === 'tunica_intima' ||
          selectedStructure?.id === 'tunica_media' ||
          selectedStructure?.id === 'tunica_adventitia'
        }
        isIsolated={isolatedStructureId === 'arterial_wall_layers'}
        isHidden={hiddenStructureIds.has('arterial_wall_layers')}
        transparency={transparency}
        onClick={(e) => {
          e.stopPropagation();
          selectStructure(arterialTissue);
        }}
      />
    </group>
  );
};
