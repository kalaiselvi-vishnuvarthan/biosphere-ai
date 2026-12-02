import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Html } from '@react-three/drei';
import { useValidatedGLTF } from '../../../utils/glbLoader';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationEngine } from '../engine/SimulationEngineContext';
import type { AnatomicalStructure } from '../../../data/learningLab/learningLabTypes';
import { CardioTissueScene } from './CardioTissueScene';
import { CardioCellScene } from './CardioCellScene';

// -----------------------------------------------------------------------------
// Real Anatomical Heart Model (OrganUI / BodyParts3D Authentic Mesh Dataset)
// -----------------------------------------------------------------------------
interface OrganUiHeartMeshProps {
  systemOpacity: number;
  explodedProgress: number;
  selectedStructureId: string | null;
  isolatedStructureId: string | null;
  onSelectStructure: (structureId: string) => void;
  sectionView: boolean;
}

export const AuthenticOrganUiHeart: React.FC<OrganUiHeartMeshProps> = ({
  systemOpacity,
  explodedProgress,
  selectedStructureId,
  isolatedStructureId,
  onSelectStructure,
  sectionView
}) => {
  const { scene } = useValidatedGLTF('/models/learning-lab/heart-organui.glb');
  const sectionedGltf = useValidatedGLTF('/models/learning-lab/heart-sectioned-3dassets.glb');
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // Mapping from GLB node name to structure registry ID & physiological explosion vector
  const partConfigs: Record<
    string,
    {
      id: string;
      displayName: string;
      baseColor: string;
      explodeVector: [number, number, number];
      labelOffset: [number, number, number];
    }
  > = useMemo(
    () => ({
      'right-atrium': {
        id: 'right_atrium',
        displayName: 'Right Atrium',
        baseColor: '#9e2a2b', // Venous receiving
        explodeVector: [0.75, 0.45, 0.35],
        labelOffset: [0.6, 0.5, 0.2]
      },
      'left-atrium': {
        id: 'left_atrium',
        displayName: 'Left Atrium',
        baseColor: '#b91c1c', // Pulmonary receiving
        explodeVector: [-0.75, 0.45, -0.35],
        labelOffset: [-0.6, 0.5, -0.2]
      },
      'ventricular-wall': {
        id: 'myocardium',
        displayName: 'Myocardium / Muscular Wall',
        baseColor: '#c52233', // Thick muscle
        explodeVector: [0.0, -0.85, -0.55],
        labelOffset: [0.0, -0.8, -0.5]
      },
      'right-ventricle': {
        id: 'right_ventricle',
        displayName: 'Right Ventricle',
        baseColor: '#991b1b',
        explodeVector: [0.65, -0.55, 0.55],
        labelOffset: [0.6, -0.5, 0.4]
      },
      'left-ventricle': {
        id: 'left_ventricle',
        displayName: 'Left Ventricle',
        baseColor: '#dc2626',
        explodeVector: [-0.65, -0.65, 0.45],
        labelOffset: [-0.6, -0.6, 0.4]
      },
      'ascending-aorta': {
        id: 'ascending_aorta',
        displayName: 'Ascending Aorta',
        baseColor: '#e11d48',
        explodeVector: [0.0, 0.95, 0.15],
        labelOffset: [0.0, 0.9, 0.2]
      },
      'aortic-arch': {
        id: 'aortic_arch',
        displayName: 'Aortic Arch',
        baseColor: '#e11d48',
        explodeVector: [-0.2, 1.25, -0.15],
        labelOffset: [-0.2, 1.2, 0.0]
      },
      'pulmonary-trunk': {
        id: 'pulmonary_arteries',
        displayName: 'Pulmonary Trunk',
        baseColor: '#4f46e5', // Deoxygenated arterial trunk
        explodeVector: [0.35, 0.85, 0.55],
        labelOffset: [0.35, 0.85, 0.5]
      },
      'superior-vena-cava': {
        id: 'superior_vena_cava',
        displayName: 'Superior Vena Cava',
        baseColor: '#2563eb', // Venous return
        explodeVector: [0.85, 0.85, 0.15],
        labelOffset: [0.85, 0.85, 0.2]
      },
      'left-coronary': {
        id: 'coronary_arteries',
        displayName: 'Left Coronary Artery',
        baseColor: '#f59e0b', // Arterial branch
        explodeVector: [-0.55, 0.15, 0.85],
        labelOffset: [-0.5, 0.2, 0.8]
      },
      'right-coronary': {
        id: 'coronary_arteries',
        displayName: 'Right Coronary Artery',
        baseColor: '#f59e0b',
        explodeVector: [0.55, 0.15, 0.85],
        labelOffset: [0.5, 0.2, 0.8]
      }
    }),
    []
  );

  // Synchronized cardiac cycle heartbeat animation
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 4.5; // ~75 bpm
    // Two-stage pulse: atrial systole followed by ventricular systole
    const atrialPulse = Math.max(0, Math.sin(t)) * 0.025;
    const ventricularPulse = Math.max(0, Math.sin(t - 0.45)) * 0.04;
    const totalScale = 1.0 + (ventricularPulse - atrialPulse * 0.5);

    // Apply pulse scale if not fully exploded
    if (explodedProgress < 0.3) {
      groupRef.current.scale.set(totalScale, totalScale * 0.98, totalScale);
    } else {
      groupRef.current.scale.set(1.0, 1.0, 1.0);
    }

    // Traverse and position each node for exploded view and opacity
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const config = partConfigs[mesh.name];

        if (config) {
          // Exploded position interpolation
          if (config.explodeVector) {
            mesh.position.set(
              config.explodeVector[0] * explodedProgress,
              config.explodeVector[1] * explodedProgress,
              config.explodeVector[2] * explodedProgress
            );
          }

          // System Opacity & Highlighting logic
          const isSelected =
            selectedStructureId === config.id ||
            selectedStructureId === 'human_heart' ||
            (selectedStructureId === 'aorta' && (config.id === 'ascending_aorta' || config.id === 'aortic_arch'));
          const isHovered = hoveredNode === mesh.name;
          const isIsolated = isolatedStructureId !== null && isolatedStructureId === config.id;

          // Material styling
          const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
          if (mat instanceof THREE.MeshStandardMaterial) {
            mat.roughness = 0.3;
            mat.metalness = 0.15;

            // Opacity calculation:
            // If something is isolated and not this: hide it
            if (isolatedStructureId !== null && !isIsolated) {
              mat.transparent = true;
              mat.opacity = 0.0;
              mesh.visible = false;
              return;
            }

            mesh.visible = true;

            if (isSelected) {
              // Selected organ remains 100% visible and highlighted
              mat.transparent = false;
              mat.opacity = 1.0;
              mat.emissive.set(isHovered ? '#38bdf8' : '#fbbf24');
              mat.emissiveIntensity = 0.45;
              mat.color.set(config.baseColor);
              mat.depthWrite = true;
            } else if (selectedStructureId) {
              // Another organ is selected -> surrounding structures become transparent
              mat.transparent = true;
              mat.opacity = Math.max(0.06, systemOpacity * 0.35);
              mat.emissive.set('#000000');
              mat.emissiveIntensity = 0.0;
              mat.color.set(config.baseColor);
              mat.depthWrite = systemOpacity > 0.85;
            } else {
              // No specific organ selected -> obey systemOpacity slider
              const effectiveOpacity = Math.max(0.08, systemOpacity);
              mat.transparent = effectiveOpacity < 0.99;
              mat.opacity = effectiveOpacity;
              mat.emissive.set(isHovered ? '#38bdf8' : '#000000');
              mat.emissiveIntensity = isHovered ? 0.3 : 0.0;
              mat.color.set(config.baseColor);
              mat.depthWrite = effectiveOpacity > 0.85;
            }
          }
        }
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, -0.15, 0]}>
      {/* 1. Authentic Anatomical Heart GLTF Mesh */}
      <primitive
        object={scene}
        onPointerOver={(e: any) => {
          e.stopPropagation();
          const mesh = e.object as THREE.Mesh;
          if (mesh && partConfigs[mesh.name]) {
            setHoveredNode(mesh.name);
          }
        }}
        onPointerOut={(e: any) => {
          e.stopPropagation();
          setHoveredNode(null);
        }}
        onClick={(e: any) => {
          e.stopPropagation();
          const mesh = e.object as THREE.Mesh;
          if (mesh && partConfigs[mesh.name]) {
            onSelectStructure(partConfigs[mesh.name].id);
          }
        }}
      />

      {/* 2. Optional Sectioned Heart (Chambers, Septum, Valves from 3dassets) */}
      {sectionView && (
        <group scale={[0.000045, 0.000045, 0.000045]} position={[0, -0.1, 0.2]}>
          <primitive object={sectionedGltf.scene} />
        </group>
      )}

      {/* 3. Exploded View 3D Scientific Labels */}
      {explodedProgress > 0.35 &&
        Object.entries(partConfigs).map(([nodeName, cfg]) => {
          const posX = cfg.explodeVector[0] * explodedProgress + cfg.labelOffset[0] * 0.3;
          const posY = cfg.explodeVector[1] * explodedProgress + cfg.labelOffset[1] * 0.3;
          const posZ = cfg.explodeVector[2] * explodedProgress + cfg.labelOffset[2] * 0.3;
          const isSelected = selectedStructureId === cfg.id;

          return (
            <Html key={nodeName} position={[posX, posY, posZ]} center distanceFactor={7} pointerEvents="none">
              <div
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold font-sans tracking-wide shadow-xl backdrop-blur-md transition-all duration-200 flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-amber-500/90 text-slate-950 border-amber-300 scale-105'
                    : 'bg-slate-950/85 text-slate-100 border-cyan-500/40'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: cfg.baseColor }}
                />
                <span className="whitespace-nowrap">{cfg.displayName}</span>
              </div>
            </Html>
          );
        })}
    </group>
  );
};

// -----------------------------------------------------------------------------
// Continuous Animated Double Circulation Flow Particles
// -----------------------------------------------------------------------------
export const BloodCirculationFlowSystem: React.FC<{
  isPlaying: boolean;
  speed: number;
  activeStageId?: string;
}> = ({ isPlaying, speed }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 180;

  // Closed anatomical loop: Right Heart -> Lungs -> Left Heart -> Aorta -> Body Tissues -> Vena Cava -> RA
  const circulationLoop = useMemo(() => {
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.5, 0.35, 0.1),    // 0. Right Atrium
        new THREE.Vector3(0.3, -0.3, 0.25),   // 1. Right Ventricle
        new THREE.Vector3(0.15, 0.8, 0.3),    // 2. Pulmonary Trunk
        new THREE.Vector3(1.2, 0.8, -0.3),    // 3. Right Lung capillary bed
        new THREE.Vector3(0.4, 0.5, -0.2),    // 4. Pulmonary Veins
        new THREE.Vector3(-0.4, 0.4, -0.15),  // 5. Left Atrium
        new THREE.Vector3(-0.35, -0.4, 0.2),  // 6. Left Ventricle
        new THREE.Vector3(-0.05, 1.2, 0.1),   // 7. Aorta root & arch
        new THREE.Vector3(-0.15, 0.0, -0.1),  // 8. Descending Aorta
        new THREE.Vector3(-0.3, -2.2, 0.0),   // 9. Systemic capillary bed (lower body)
        new THREE.Vector3(0.3, -1.8, 0.0),    // 10. Inferior Vena Cava
        new THREE.Vector3(0.45, 0.0, 0.1)     // 11. Approaching Right Atrium
      ],
      true
    );
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorOx = useMemo(() => new THREE.Color('#ef4444'), []);
  const colorDeox = useMemo(() => new THREE.Color('#3b82f6'), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const elapsed = clock.getElapsedTime();
    const effectiveSpeed = isPlaying ? speed * 0.12 : 0;

    for (let i = 0; i < count; i++) {
      const offset = i / count;
      const u = (elapsed * effectiveSpeed + offset) % 1.0;
      const pos = circulationLoop.getPointAt(u);
      dummy.position.copy(pos);
      dummy.scale.setScalar(0.045);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);

      // Blood oxygenation transition: Red in arteries & left heart, Blue in veins & right heart
      if (u >= 0.35 && u <= 0.8) {
        meshRef.current.setColorAt(i, colorOx);
      } else if (u >= 0.28 && u < 0.35) {
        tempColor.lerpColors(colorDeox, colorOx, (u - 0.28) / 0.07);
        meshRef.current.setColorAt(i, tempColor);
      } else if (u > 0.8 && u <= 0.88) {
        tempColor.lerpColors(colorOx, colorDeox, (u - 0.8) / 0.08);
        meshRef.current.setColorAt(i, tempColor);
      } else {
        meshRef.current.setColorAt(i, colorDeox);
      }
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial roughness={0.2} metalness={0.4} />
    </instancedMesh>
  );
};

// -----------------------------------------------------------------------------
// Lungs Mesh (Flanking pulmonary organs)
// -----------------------------------------------------------------------------
export const LungsMesh: React.FC<{
  systemOpacity: number;
  isSelected: boolean;
  onClick: () => void;
}> = ({ systemOpacity, isSelected, onClick }) => {
  const opacity = isSelected ? 0.95 : Math.max(0.05, systemOpacity * 0.3);

  return (
    <group onClick={onClick}>
      <mesh position={[1.65, 0.2, -0.45]}>
        <sphereGeometry args={[0.78, 24, 24]} />
        <meshStandardMaterial
          color={isSelected ? '#f43f5e' : '#fb7185'}
          roughness={0.4}
          transparent
          opacity={opacity}
          depthWrite={opacity > 0.8}
        />
      </mesh>
      <mesh position={[-1.55, 0.2, -0.45]} scale={[0.88, 1.0, 0.88]}>
        <sphereGeometry args={[0.75, 24, 24]} />
        <meshStandardMaterial
          color={isSelected ? '#f43f5e' : '#fb7185'}
          roughness={0.4}
          transparent
          opacity={opacity}
          depthWrite={opacity > 0.8}
        />
      </mesh>
    </group>
  );
};

// -----------------------------------------------------------------------------
// Master Cardiovascular Scene Coordinator
// -----------------------------------------------------------------------------
export const CardiovascularScene: React.FC = () => {
  const {
    activeLevel,
    selectedStructure,
    isolatedStructureId,
    systemOpacity,
    explodedProgress,
    sectionView,
    selectStructure,
    isPlaying,
    playbackSpeed,
    activeStage
  } = useSimulationEngine();

  // Route to the appropriate biological level
  if (activeLevel === 'tissue') {
    return <CardioTissueScene />;
  }

  if (activeLevel === 'cell' || activeLevel === 'organelle') {
    return <CardioCellScene />;
  }

  // Organ Level Scene
  return (
    <group>
      {/* 1. Real Downloadable Sectioned Heart 3D GLTF Model */}
      <Suspense fallback={null}>
        <AuthenticOrganUiHeart
          systemOpacity={systemOpacity}
          explodedProgress={explodedProgress}
          selectedStructureId={selectedStructure?.id || null}
          isolatedStructureId={isolatedStructureId}
          onSelectStructure={(id) => {
            const structure = {
              id,
              name: id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
              scientificName: id,
              category: 'Heart Chambers',
              system: 'cardiovascular' as const,
              location: 'Thoracic Cavity',
              description: 'Anatomical component of the human heart.',
              anatomy: 'Constructed from authentic BodyParts3D open dataset.',
              functionDescription: 'Coordinates electromechanical cardiac cycle.',
              connections: ['myocardium', 'aorta'],
              color: '#ef4444',
              cameraPosition: [0, 0.4, 4.0] as [number, number, number],
              cameraTarget: [0, 0, 0] as [number, number, number],
              meshType: 'cardiac_mesh',
              tags: ['cardiovascular', 'heart']
            } as AnatomicalStructure;
            selectStructure(structure);
          }}
          sectionView={sectionView}
        />
      </Suspense>

      {/* 2. Lungs with System Opacity */}
      <LungsMesh
        systemOpacity={systemOpacity}
        isSelected={selectedStructure?.id === 'lungs'}
        onClick={() => {
          const lungsStructure = {
            id: 'lungs',
            name: 'Pulmonary Lungs',
            scientificName: 'Pulmones',
            category: 'Major Organs',
            system: 'cardiovascular' as const,
            location: 'Thoracic Cavity Flanking Heart',
            description: 'Bilateral gas-exchange organs receiving blood from the pulmonary arteries.',
            anatomy: 'Right lung with 3 lobes, left lung with 2 lobes and cardiac notch.',
            functionDescription: 'Replenishes blood with oxygen and clears carbon dioxide.',
            connections: ['pulmonary_arteries', 'pulmonary_veins'],
            color: '#fb7185',
            cameraPosition: [0, 0.5, 4.5] as [number, number, number],
            cameraTarget: [0, 0, 0] as [number, number, number],
            meshType: 'lungs',
            tags: ['lungs', 'pulmonary']
          } as AnatomicalStructure;
          selectStructure(lungsStructure);
        }}
      />

      {/* 3. Continuous Animated Blood Circulation Particle Flow */}
      <BloodCirculationFlowSystem
        isPlaying={isPlaying}
        speed={playbackSpeed}
        activeStageId={activeStage?.id}
      />
    </group>
  );
};
