import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Html } from '@react-three/drei';
import { useValidatedGLTF } from '../../../utils/glbLoader';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationEngine } from '../engine/SimulationEngineContext';
import type { AnatomicalStructure } from '../../../data/learningLab/learningLabTypes';
import { NervousTissueScene } from './NervousTissueScene';
import { NervousCellScene } from './NervousCellScene';

// -----------------------------------------------------------------------------
// Authentic NIH 3D Brain Model (3DPX-021160) with Anatomical Regions
// -----------------------------------------------------------------------------
interface BrainAnatomicalRegionProps {
  systemOpacity: number;
  explodedProgress: number;
  selectedStructureId: string | null;
  isolatedStructureId: string | null;
  onSelectStructure: (structureId: string) => void;
}

export const AuthenticNihBrainScene: React.FC<BrainAnatomicalRegionProps> = ({
  systemOpacity,
  explodedProgress,
  selectedStructureId,
  isolatedStructureId,
  onSelectStructure
}) => {
  const { scene } = useValidatedGLTF('/models/learning-lab/brain-nih3d.glb');
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  // Region explosion configuration
  const regionConfigs: Record<
    string,
    {
      id: string;
      displayName: string;
      color: string;
      centerOffset: [number, number, number];
      explodeVector: [number, number, number];
      labelPos: [number, number, number];
    }
  > = useMemo(
    () => ({
      frontal: {
        id: 'frontal_lobe',
        displayName: 'Frontal Lobe (Executive & Motor Cortex)',
        color: '#06b6d4',
        centerOffset: [0.0, 0.5, 0.5],
        explodeVector: [0.0, 0.45, 0.85],
        labelPos: [0.0, 0.8, 1.2]
      },
      parietal: {
        id: 'parietal_lobe',
        displayName: 'Parietal Lobe (Somatosensory Cortex)',
        color: '#3b82f6',
        centerOffset: [0.0, 0.7, -0.2],
        explodeVector: [0.0, 0.95, -0.1],
        labelPos: [0.0, 1.3, -0.2]
      },
      temporal_left: {
        id: 'temporal_lobe',
        displayName: 'Left Temporal Lobe (Auditory & Wernicke)',
        color: '#8b5cf6',
        centerOffset: [-0.6, 0.2, 0.1],
        explodeVector: [-0.95, 0.2, 0.1],
        labelPos: [-1.2, 0.3, 0.1]
      },
      temporal_right: {
        id: 'temporal_lobe',
        displayName: 'Right Temporal Lobe (Facial & Auditory)',
        color: '#8b5cf6',
        centerOffset: [0.6, 0.2, 0.1],
        explodeVector: [0.95, 0.2, 0.1],
        labelPos: [1.2, 0.3, 0.1]
      },
      occipital: {
        id: 'occipital_lobe',
        displayName: 'Occipital Lobe (Primary Visual Cortex)',
        color: '#ec4899',
        centerOffset: [0.0, 0.3, -0.7],
        explodeVector: [0.0, 0.3, -0.95],
        labelPos: [0.0, 0.4, -1.3]
      },
      cerebellum: {
        id: 'cerebellum',
        displayName: 'Cerebellum (Motor Coordination & Equilibrium)',
        color: '#10b981',
        centerOffset: [0.0, -0.3, -0.6],
        explodeVector: [0.0, -0.75, -0.75],
        labelPos: [0.0, -0.8, -1.1]
      },
      brainstem: {
        id: 'brainstem',
        displayName: 'Brainstem (Midbrain, Pons & Medulla)',
        color: '#f59e0b',
        centerOffset: [0.0, -0.5, -0.1],
        explodeVector: [0.0, -1.05, 0.0],
        labelPos: [0.0, -1.3, 0.2]
      },
      thalamus: {
        id: 'thalamus',
        displayName: 'Thalamus & Limbic Core',
        color: '#eab308',
        centerOffset: [0.0, 0.1, 0.0],
        explodeVector: [0.0, 0.15, 0.0],
        labelPos: [0.0, 0.3, 0.0]
      }
    }),
    []
  );

  // Subtle floating animation
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.8;
    groupRef.current.position.y = -0.15 + Math.sin(t) * 0.02;

    // Apply materials and transparency to NIH brain scene
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;

        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.roughness = 0.35;
          mat.metalness = 0.1;

          // If a deep structure or lobe is selected, keep it prominent
          const hasSelectedDeepStructure =
            selectedStructureId === 'thalamus' ||
            selectedStructureId === 'hypothalamus' ||
            selectedStructureId === 'hippocampus' ||
            selectedStructureId === 'brainstem' ||
            selectedStructureId === 'cerebellum';

          if (hasSelectedDeepStructure) {
            // Cortex becomes translucent according to systemOpacity so deep structures are seen
            mat.transparent = true;
            mat.opacity = Math.max(0.08, systemOpacity * 0.25);
            mat.depthWrite = false;
            mat.color.set('#06b6d4');
          } else if (selectedStructureId && selectedStructureId !== 'complete_brain') {
            // Specific lobe selected
            const effectiveOpacity = Math.max(0.1, systemOpacity);
            mat.transparent = effectiveOpacity < 0.98;
            mat.opacity = effectiveOpacity;
            mat.depthWrite = effectiveOpacity > 0.8;
            mat.color.set('#0891b2');
          } else {
            // Whole brain view: scales smoothly with systemOpacity slider
            const effectiveOpacity = Math.max(0.1, systemOpacity);
            mat.transparent = effectiveOpacity < 0.98;
            mat.opacity = effectiveOpacity;
            mat.depthWrite = effectiveOpacity > 0.8;
            mat.color.set('#06b6d4');
          }
        }
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, -0.15, 0]}>
      {/* 1. Base Authentic NIH 3D Brain Mesh */}
      <group scale={[0.022, 0.022, 0.022]} position={[0, -0.4, 0]} rotation={[0, 0, 0]}>
        <primitive object={scene} />
      </group>

      {/* 2. Interactive Anatomical Region Markers & Exploded View Components */}
      {Object.entries(regionConfigs).map(([key, cfg]) => {
        const posX = cfg.centerOffset[0] + cfg.explodeVector[0] * explodedProgress;
        const posY = cfg.centerOffset[1] + cfg.explodeVector[1] * explodedProgress;
        const posZ = cfg.centerOffset[2] + cfg.explodeVector[2] * explodedProgress;

        const isSelected = selectedStructureId === cfg.id;
        const isHovered = hoveredRegion === key;
        const isIsolated = isolatedStructureId !== null && isolatedStructureId === cfg.id;

        if (isolatedStructureId !== null && !isIsolated) return null;

        // Opacity of the region highlights
        let regionOpacity = Math.max(0.15, systemOpacity * 0.5);
        if (isSelected) regionOpacity = 0.9;
        if (isHovered) regionOpacity = 0.8;

        return (
          <group
            key={key}
            position={[posX, posY, posZ]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectStructure(cfg.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredRegion(key);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredRegion(null);
            }}
          >
            {/* Selective anatomical interactive envelope */}
            <mesh scale={isSelected || isHovered ? [1.08, 1.08, 1.08] : [1.0, 1.0, 1.0]}>
              <sphereGeometry args={[0.32, 16, 16]} />
              <meshStandardMaterial
                color={cfg.color}
                emissive={isSelected ? '#38bdf8' : isHovered ? '#fbbf24' : '#000000'}
                emissiveIntensity={isSelected ? 0.6 : isHovered ? 0.35 : 0.0}
                transparent
                opacity={regionOpacity}
                depthWrite={regionOpacity > 0.8}
                wireframe={!isSelected && !isHovered && explodedProgress < 0.2}
              />
            </mesh>

            {/* Exploded View Scientific Label Callout */}
            {explodedProgress > 0.35 && (
              <Html
                position={[cfg.labelPos[0] * 0.4, cfg.labelPos[1] * 0.4, cfg.labelPos[2] * 0.4]}
                center
                distanceFactor={7}
                pointerEvents="none"
              >
                <div
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold font-sans tracking-wide shadow-xl backdrop-blur-md transition-all duration-200 flex items-center gap-1.5 border whitespace-nowrap ${
                    isSelected
                      ? 'bg-cyan-500/95 text-slate-950 border-cyan-200 scale-105'
                      : 'bg-slate-950/85 text-slate-100 border-cyan-500/40'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cfg.color }} />
                  <span>{cfg.displayName}</span>
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* 3. Deep Limbic & Ventricular Core Model (Visible when Opacity < 80%) */}
      {systemOpacity < 0.85 && (
        <group position={[0, 0.05, 0]}>
          {/* Thalamus bilateral egg-shaped nuclei */}
          <mesh position={[-0.18, 0.12, 0.05]}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.3} roughness={0.3} />
          </mesh>
          <mesh position={[0.18, 0.12, 0.05]}>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.3} roughness={0.3} />
          </mesh>

          {/* Hippocampus curved seahorse-like structures */}
          <mesh position={[-0.32, -0.05, -0.1]}>
            <torusGeometry args={[0.2, 0.05, 12, 24, Math.PI * 0.8]} />
            <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0.32, -0.05, -0.1]} rotation={[0, Math.PI, 0]}>
            <torusGeometry args={[0.2, 0.05, 12, 24, Math.PI * 0.8]} />
            <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )}

      {/* 4. Spinal Cord descending from Foramen Magnum */}
      <group position={[0, -1.8, -0.1]}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.09, 2.2, 24]} />
          <meshStandardMaterial
            color="#38bdf8"
            roughness={0.4}
            transparent
            opacity={Math.max(0.2, systemOpacity)}
            depthWrite={systemOpacity > 0.8}
          />
        </mesh>

        {/* Spinal Roots branching laterally */}
        {[-0.8, -0.4, 0.0, 0.4, 0.8].map((y, idx) => (
          <group key={idx} position={[0, y, 0]}>
            <mesh position={[-0.35, 0, 0]} rotation={[0, 0, 0.3]}>
              <cylinderGeometry args={[0.02, 0.02, 0.45, 8]} />
              <meshStandardMaterial color="#fde047" />
            </mesh>
            <mesh position={[0.35, 0, 0]} rotation={[0, 0, -0.3]}>
              <cylinderGeometry args={[0.02, 0.02, 0.45, 8]} />
              <meshStandardMaterial color="#fde047" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

// -----------------------------------------------------------------------------
// Master Nervous System Scene Coordinator
// -----------------------------------------------------------------------------
export const NervousSystemScene: React.FC = () => {
  const {
    activeLevel,
    selectedStructure,
    isolatedStructureId,
    systemOpacity,
    explodedProgress,
    selectStructure
  } = useSimulationEngine();

  // Route to the appropriate biological level
  if (activeLevel === 'tissue') {
    return <NervousTissueScene />;
  }

  if (activeLevel === 'cell' || activeLevel === 'organelle') {
    return <NervousCellScene />;
  }

  // Organ Level Scene
  return (
    <group>
      <Suspense fallback={null}>
        <AuthenticNihBrainScene
          systemOpacity={systemOpacity}
          explodedProgress={explodedProgress}
          selectedStructureId={selectedStructure?.id || null}
          isolatedStructureId={isolatedStructureId}
          onSelectStructure={(id) => {
            const structure = {
              id,
              name: id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
              scientificName: id,
              category: 'Brain Regions',
              system: 'nervous' as const,
              location: 'Cranial Cavity',
              description: 'Anatomical region of the central nervous system.',
              anatomy: 'Authentic geometry grounded in NIH 3D anatomical reference 3DPX-021160.',
              functionDescription: 'Coordinates neural processing and bodily regulation.',
              connections: ['brainstem', 'spinal_cord'],
              color: '#06b6d4',
              cameraPosition: [0, 0.3, 4.0] as [number, number, number],
              cameraTarget: [0, 0, 0] as [number, number, number],
              meshType: 'brain_mesh',
              tags: ['nervous', 'brain']
            } as AnatomicalStructure;
            selectStructure(structure);
          }}
        />
      </Suspense>
    </group>
  );
};
