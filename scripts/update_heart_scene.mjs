import fs from 'fs';

const filePath = 'src/components/learning-lab/cardiovascular/Heart3DScene.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add Suspense and useGLTF imports
content = content.replace(
  "import React, { useRef, useMemo } from 'react';",
  "import React, { useRef, useMemo, Suspense } from 'react';\nimport { useGLTF } from '@react-three/drei';"
);

// 2. Add CardioTissueScene & CardioCellScene imports
content = content.replace(
  "import type { AnatomicalStructure } from '../../../data/learningLab/learningLabTypes';",
  "import type { AnatomicalStructure } from '../../../data/learningLab/learningLabTypes';\nimport { CardioTissueScene } from './CardioTissueScene';\nimport { CardioCellScene } from './CardioCellScene';"
);

// 3. Add NihHeartModel and LungsMesh components before CardiovascularScene
const additionalComponents = `
// --------------------------------------------------------------------------
// Official NIH 3D Anatomical Heart Model (Sub-second sync with heartbeat)
// --------------------------------------------------------------------------
export const NihHeartModel: React.FC<{
  structure?: AnatomicalStructure;
  isSelected: boolean;
  isIsolated: boolean;
  transparency: number;
  onClick: (e: any) => void;
}> = ({ isSelected, isIsolated, transparency, onClick }) => {
  const { scene } = useGLTF('/models/learning-lab/heart-nih3d.glb');
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 4.5;
    const pulse = Math.sin(t) * 0.035;
    groupRef.current.scale.set(0.019 + pulse * 0.02, 0.019 - pulse * 0.015, 0.019 + pulse * 0.02);
  });

  return (
    <group
      ref={groupRef}
      position={[0, -0.3, 0]}
      rotation={[0, 0, 0]}
      onClick={onClick}
    >
      <primitive object={scene} />
    </group>
  );
};

// --------------------------------------------------------------------------
// LUNGS MESH (Pulmonary gas exchange organs flanking mediastinum)
// --------------------------------------------------------------------------
export const LungsMesh: React.FC<StructureMeshProps> = ({
  structure,
  isSelected,
  isIsolated,
  isHidden,
  transparency,
  onClick
}) => {
  if (isHidden) return null;
  const opacity = isIsolated ? 0.95 : isSelected ? 0.95 : Math.min(transparency, 0.45);

  return (
    <group onClick={onClick}>
      {/* Right Lung (3 lobes) */}
      <mesh position={[1.5, 0.2, -0.5]}>
        <sphereGeometry args={[0.78, 24, 24]} />
        <meshStandardMaterial
          color={isSelected ? '#ec4899' : '#f472b6'}
          roughness={0.5}
          transparent
          opacity={opacity}
        />
      </mesh>
      {/* Left Lung (2 lobes with cardiac notch) */}
      <mesh position={[-1.4, 0.2, -0.5]} scale={[0.88, 1.0, 0.88]}>
        <sphereGeometry args={[0.75, 24, 24]} />
        <meshStandardMaterial
          color={isSelected ? '#ec4899' : '#f472b6'}
          roughness={0.5}
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};
`;

// Insert additional components before CardiovascularScene
content = content.replace('export const CardiovascularScene: React.FC = () => {', additionalComponents + '\nexport const CardiovascularScene: React.FC = () => {');

// 4. Update CardiovascularScene to route by activeLevel
const oldCardioStart = `export const CardiovascularScene: React.FC = () => {
  const {
    structures,
    selectedStructure,
    isolatedStructureId,
    hiddenStructureIds,
    transparency,
    sectionView,
    isPlaying,
    playbackSpeed,
    activeStage,
    selectStructure
  } = useSimulationEngine();`;

const newCardioStart = `export const CardiovascularScene: React.FC = () => {
  const {
    activeLevel,
    structures,
    selectedStructure,
    isolatedStructureId,
    hiddenStructureIds,
    transparency,
    sectionView,
    isPlaying,
    playbackSpeed,
    activeStage,
    selectStructure
  } = useSimulationEngine();

  // Route to Tissue or Cell level scenes if active
  if (activeLevel === 'tissue') {
    return <CardioTissueScene />;
  }

  if (activeLevel === 'cell') {
    return <CardioCellScene />;
  }`;

content = content.replace(oldCardioStart, newCardioStart);

// 5. In the structure rendering loop, add cases for 'human_heart' and 'lungs'
content = content.replace(
  "switch (structure.id) {",
  `switch (structure.id) {
          case 'human_heart':
            return (
              <Suspense key={structure.id} fallback={null}>
                <NihHeartModel
                  structure={structure}
                  isSelected={isSelected}
                  isIsolated={isIsolated}
                  transparency={transparency}
                  onClick={commonProps.onClick}
                />
              </Suspense>
            );
          case 'lungs':
            return <LungsMesh key={structure.id} {...commonProps} />;`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated Heart3DScene.tsx');
