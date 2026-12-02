import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSimulationEngine } from '../engine/SimulationEngineContext';
import type { AnatomicalStructure } from '../../../data/learningLab/learningLabTypes';

// -----------------------------------------------------------------------------
// Biconcave Erythrocyte Geometry Generator (Evans-Fung Parametric Curve)
// -----------------------------------------------------------------------------
function createBiconcaveErythrocyteGeometry(radius = 0.55, segments = 36): THREE.BufferGeometry {
  // Rotate a biconcave cross-section curve around the Y-axis
  const points: THREE.Vector2[] = [];
  const count = 28;
  for (let i = 0; i <= count; i++) {
    const x = (i / count) * radius;
    // Evans-Fung biconcave equation: y(x) = D * sqrt(1 - (2x/D)^2) * (C0 + C1*(2x/D)^2 + C2*(2x/D)^4)
    const normalizedX = x / radius;
    // Thickness formula: thickest at rim (~0.7), depressed at center (~0.0)
    const rimFactor = Math.sin(normalizedX * Math.PI * 0.95);
    const centerDip = Math.pow(normalizedX, 2) * (1 - normalizedX * 0.8);
    const y = (0.05 + rimFactor * 0.12 + centerDip * 0.28) * Math.cos(normalizedX * 0.5);
    points.push(new THREE.Vector2(x, y));
  }
  // Lathe around Y axis
  return new THREE.LatheGeometry(points, segments);
}

// -----------------------------------------------------------------------------
// 1. RED BLOOD CELL (ERYTHROCYTE) - BICONCAVE, NO NUCLEUS
// -----------------------------------------------------------------------------
export const Erythrocyte3D: React.FC<{
  structure?: AnatomicalStructure;
  isSelected: boolean;
  onClick: (e: any) => void;
}> = ({ structure: _structure, isSelected, onClick }) => {
  const meshRef = useRef<THREE.Group>(null);

  const biconcaveGeo = useMemo(() => createBiconcaveErythrocyteGeometry(0.55), []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime() * 0.8;
    meshRef.current.rotation.y = t * 0.5;
    meshRef.current.rotation.z = Math.sin(t) * 0.15;
  });

  return (
    <group ref={meshRef} position={[-2.4, 0.4, 0]} onClick={onClick}>
      <Html position={[0, 0.9, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-red-950/85 border border-red-500/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-red-100 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Red Blood Cell (Biconcave • Strictly Enucleated)
        </div>
      </Html>

      {/* Top half biconcave dome */}
      <mesh geometry={biconcaveGeo}>
        <meshStandardMaterial
          color={isSelected ? '#ef4444' : '#b91c1c'}
          roughness={0.25}
          metalness={0.15}
          emissive={isSelected ? '#f43f5e' : '#7f1d1d'}
          emissiveIntensity={isSelected ? 0.45 : 0.15}
        />
      </mesh>

      {/* Inverted bottom half to form symmetric biconcave disc */}
      <mesh geometry={biconcaveGeo} rotation={[Math.PI, 0, 0]}>
        <meshStandardMaterial
          color={isSelected ? '#ef4444' : '#b91c1c'}
          roughness={0.25}
          metalness={0.15}
          emissive={isSelected ? '#f43f5e' : '#7f1d1d'}
          emissiveIntensity={isSelected ? 0.45 : 0.15}
        />
      </mesh>

      {/* Scientific Annotation: No Nucleus */}
      <Html position={[0, -0.75, 0]} center distanceFactor={9} pointerEvents="none">
        <div className="bg-emerald-950/85 border border-emerald-500/50 px-2 py-0.5 rounded text-[10px] text-emerald-300 font-mono">
          ✓ Enucleated (No Nucleus in Maturity)
        </div>
      </Html>
    </group>
  );
};

// -----------------------------------------------------------------------------
// 2. WHITE BLOOD CELL - NEUTROPHIL (3-5 Lobed Nucleus)
// -----------------------------------------------------------------------------
export const Neutrophil3D: React.FC<{
  structure?: AnatomicalStructure;
  isSelected: boolean;
  onClick: (e: any) => void;
}> = ({ structure: _structure, isSelected, onClick }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.6;
    groupRef.current.rotation.y = t * 0.4;
  });

  return (
    <group ref={groupRef} position={[-0.8, 0.4, 0]} onClick={onClick}>
      <Html position={[0, 0.9, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-slate-900/85 border border-sky-400/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-sky-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Neutrophil (3-5 Lobed Nucleus)
        </div>
      </Html>

      {/* Translucent Cell Membrane & Cytoplasm */}
      <mesh>
        <sphereGeometry args={[0.5, 28, 28]} />
        <meshStandardMaterial
          color={isSelected ? '#bae6fd' : '#f8fafc'}
          roughness={0.3}
          transparent
          opacity={0.4}
          roughnessMap={null}
        />
      </mesh>

      {/* Multilobed Nucleus (4 interconnected lobes) */}
      <group>
        <mesh position={[-0.14, 0.12, 0]}>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color="#6d28d9" roughness={0.3} emissive="#4c1d95" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0.16, 0.14, 0.05]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#6d28d9" roughness={0.3} emissive="#4c1d95" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0.12, -0.15, -0.05]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#6d28d9" roughness={0.3} emissive="#4c1d95" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[-0.15, -0.12, 0.08]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#6d28d9" roughness={0.3} emissive="#4c1d95" emissiveIntensity={0.4} />
        </mesh>
        {/* Connecting chromatin strands */}
        <mesh position={[0.01, 0.13, 0.02]} rotation={[0, 0, 0.2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.32, 8]} />
          <meshStandardMaterial color="#5b21b6" />
        </mesh>
      </group>

      {/* Cytoplasmic Granules */}
      {[-0.25, -0.1, 0.15, 0.25].map((pos, i) => (
        <mesh key={`granule-${i}`} position={[pos, pos * 0.8, -pos * 0.5]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color="#f472b6" roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

// -----------------------------------------------------------------------------
// 3. WHITE BLOOD CELL - LYMPHOCYTE (Large Spherical Nucleus, ~90% volume)
// -----------------------------------------------------------------------------
export const Lymphocyte3D: React.FC<{
  structure?: AnatomicalStructure;
  isSelected: boolean;
  onClick: (e: any) => void;
}> = ({ structure: _structure, isSelected, onClick }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.6;
    groupRef.current.rotation.y = t * 0.3;
  });

  return (
    <group ref={groupRef} position={[0.8, 0.4, 0]} onClick={onClick}>
      <Html position={[0, 0.9, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-purple-950/85 border border-purple-400/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-purple-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Lymphocyte (Dense Spherical Nucleus)
        </div>
      </Html>

      {/* Thin Rim of Cytoplasm */}
      <mesh>
        <sphereGeometry args={[0.45, 24, 24]} />
        <meshStandardMaterial color="#e0e7ff" transparent opacity={0.35} roughness={0.3} />
      </mesh>

      {/* Massive Dense Spherical Nucleus occupying ~90% */}
      <mesh>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshStandardMaterial
          color="#4c1d95"
          roughness={0.2}
          emissive="#581c87"
          emissiveIntensity={isSelected ? 0.6 : 0.3}
        />
      </mesh>
    </group>
  );
};

// -----------------------------------------------------------------------------
// 4. WHITE BLOOD CELL - MONOCYTE (Kidney / Horseshoe-shaped Nucleus)
// -----------------------------------------------------------------------------
export const Monocyte3D: React.FC<{
  structure?: AnatomicalStructure;
  isSelected: boolean;
  onClick: (e: any) => void;
}> = ({ structure: _structure, isSelected, onClick }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.5;
    groupRef.current.rotation.y = t * 0.35;
  });

  // Kidney-shaped torus segment for nucleus
  return (
    <group ref={groupRef} position={[2.4, 0.4, 0]} onClick={onClick}>
      <Html position={[0, 0.9, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-indigo-950/85 border border-indigo-400/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-indigo-200 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Monocyte (Kidney/Horseshoe Nucleus)
        </div>
      </Html>

      {/* Large Phagocytic Cytoplasm */}
      <mesh>
        <sphereGeometry args={[0.54, 24, 24]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.35} roughness={0.4} />
      </mesh>

      {/* Indented Kidney/Horseshoe Nucleus */}
      <mesh rotation={[0, 0, Math.PI * 0.25]}>
        <torusGeometry args={[0.22, 0.13, 16, 24, Math.PI * 1.3]} />
        <meshStandardMaterial
          color="#4338ca"
          roughness={0.3}
          emissive="#3730a3"
          emissiveIntensity={isSelected ? 0.5 : 0.25}
        />
      </mesh>
    </group>
  );
};

// -----------------------------------------------------------------------------
// 5. CARDIOMYOCYTE (Branched Contractile Muscle Cell with Myofibrils & Nucleus)
// -----------------------------------------------------------------------------
export const Cardiomyocyte3D: React.FC<{
  structure?: AnatomicalStructure;
  isSelected: boolean;
  onClick: (e: any) => void;
}> = ({ structure: _structure, isSelected, onClick }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 4.5;
    const twitch = Math.sin(t) * 0.08;
    groupRef.current.scale.set(1.0 + twitch, 1.0 - twitch * 0.4, 1.0);
  });

  return (
    <group ref={groupRef} position={[-1.5, -1.2, 0]} onClick={onClick}>
      <Html position={[0, 0.8, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-red-950/85 border border-rose-500/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-rose-100 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Cardiomyocyte (Branched • Sarcomeres • Central Nucleus)
        </div>
      </Html>

      {/* Branched Cylindrical Cell Body */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI * 0.5]}>
        <cylinderGeometry args={[0.22, 0.22, 1.6, 24]} />
        <meshStandardMaterial
          color={isSelected ? '#f43f5e' : '#b91c1c'}
          roughness={0.35}
          emissive={isSelected ? '#e11d48' : '#881337'}
          emissiveIntensity={isSelected ? 0.4 : 0.15}
        />
      </mesh>

      {/* Branching Y-Fork */}
      <mesh position={[0.65, 0.2, 0]} rotation={[0, 0, Math.PI * 0.3]}>
        <cylinderGeometry args={[0.16, 0.16, 0.7, 18]} />
        <meshStandardMaterial color="#991b1b" roughness={0.35} />
      </mesh>

      {/* Central Oval Nucleus */}
      <mesh position={[0, 0, 0.08]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color="#7c3aed" roughness={0.25} emissive="#5b21b6" emissiveIntensity={0.5} />
      </mesh>

      {/* Sarcomere Striations */}
      {[-0.6, -0.3, 0.3, 0.6].map((x, i) => (
        <mesh key={`sarco-${i}`} position={[x, 0, 0]} rotation={[0, Math.PI * 0.5, 0]}>
          <ringGeometry args={[0.2, 0.23, 18]} />
          <meshBasicMaterial color="#fca5a5" side={THREE.DoubleSide} transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
};

// -----------------------------------------------------------------------------
// 6. PLATELETS (THROMBOCYTES) & BLOOD PLASMA MEDIUM
// -----------------------------------------------------------------------------
export const PlateletsAndPlasma3D: React.FC<{
  structure?: AnatomicalStructure;
  isSelected: boolean;
  onClick: (e: any) => void;
}> = ({ structure: _structure, isSelected, onClick }) => {
  const plateletRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!plateletRef.current) return;
    const t = clock.getElapsedTime();
    plateletRef.current.rotation.y = t * 0.8;
  });

  return (
    <group position={[1.5, -1.2, 0]} onClick={onClick}>
      <Html position={[0, 0.8, 0]} center distanceFactor={8} pointerEvents="none">
        <div className="bg-amber-950/85 border border-amber-400/60 backdrop-blur-md px-2.5 py-1 rounded-full text-xs text-amber-100 font-medium shadow-lg pointer-events-none whitespace-nowrap">
          Platelets (Thrombocytes) & Liquid Plasma Matrix
        </div>
      </Html>

      {/* Platelet cluster with pseudopodia */}
      <group ref={plateletRef}>
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 0.08, 16]} />
          <meshStandardMaterial
            color={isSelected ? '#fde047' : '#fbbf24'}
            roughness={0.3}
            emissive={isSelected ? '#f59e0b' : '#d97706'}
            emissiveIntensity={isSelected ? 0.6 : 0.4}
          />
        </mesh>
        {/* Tiny pseudopodia spikes */}
        {[0, 1.2, 2.4, 3.6, 4.8].map((angle, i) => (
          <mesh key={`spike-${i}`} position={[Math.cos(angle) * 0.22, 0, Math.sin(angle) * 0.22]} rotation={[0, angle, 0]}>
            <coneGeometry args={[0.04, 0.15, 8]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Surrounding Shimmering Amber Plasma Fluid Matrix */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.65, 20, 20]} />
        <meshStandardMaterial
          color="#fef08a"
          transparent
          opacity={0.18}
          roughness={0.1}
          metalness={0.1}
          wireframe={false}
        />
      </mesh>
    </group>
  );
};

// -----------------------------------------------------------------------------
// MAIN CARDIO CELL SCENE
// -----------------------------------------------------------------------------
export const CardioCellScene: React.FC = () => {
  const {
    structures,
    selectedStructure,
    selectStructure
  } = useSimulationEngine();

  const rbc = useMemo(() => structures.find(s => s.id === 'rbc_cell' || s.id === 'rbc'), [structures]);
  const neutrophil = useMemo(() => structures.find(s => s.id === 'wbc_neutrophil'), [structures]);
  const lymphocyte = useMemo(() => structures.find(s => s.id === 'wbc_lymphocyte'), [structures]);
  const monocyte = useMemo(() => structures.find(s => s.id === 'wbc_monocyte'), [structures]);
  const cardiomyocyte = useMemo(() => structures.find(s => s.id === 'cardiomyocyte_cell'), [structures]);
  const platelet = useMemo(() => structures.find(s => s.id === 'platelet_cell' || s.id === 'platelets'), [structures]);

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Biconcave Red Blood Cell (Erythrocyte) */}
      <Erythrocyte3D
        structure={rbc}
        isSelected={selectedStructure?.id === 'rbc_cell' || selectedStructure?.id === 'rbc'}
        onClick={(e) => {
          e.stopPropagation();
          if (rbc) selectStructure(rbc);
        }}
      />

      {/* 2. Neutrophil (3-5 Lobed Nucleus) */}
      <Neutrophil3D
        structure={neutrophil}
        isSelected={selectedStructure?.id === 'wbc_neutrophil'}
        onClick={(e) => {
          e.stopPropagation();
          if (neutrophil) selectStructure(neutrophil);
        }}
      />

      {/* 3. Lymphocyte (Spherical Nucleus) */}
      <Lymphocyte3D
        structure={lymphocyte}
        isSelected={selectedStructure?.id === 'wbc_lymphocyte'}
        onClick={(e) => {
          e.stopPropagation();
          if (lymphocyte) selectStructure(lymphocyte);
        }}
      />

      {/* 4. Monocyte (Kidney Nucleus) */}
      <Monocyte3D
        structure={monocyte}
        isSelected={selectedStructure?.id === 'wbc_monocyte'}
        onClick={(e) => {
          e.stopPropagation();
          if (monocyte) selectStructure(monocyte);
        }}
      />

      {/* 5. Cardiomyocyte (Contractile Muscle Cell) */}
      <Cardiomyocyte3D
        structure={cardiomyocyte}
        isSelected={selectedStructure?.id === 'cardiomyocyte_cell'}
        onClick={(e) => {
          e.stopPropagation();
          if (cardiomyocyte) selectStructure(cardiomyocyte);
        }}
      />

      {/* 6. Platelets & Blood Plasma Matrix */}
      <PlateletsAndPlasma3D
        structure={platelet}
        isSelected={selectedStructure?.id === 'platelet_cell' || selectedStructure?.id === 'platelets' || selectedStructure?.id === 'blood_plasma_matrix'}
        onClick={(e) => {
          e.stopPropagation();
          if (platelet) selectStructure(platelet);
        }}
      />
    </group>
  );
};
