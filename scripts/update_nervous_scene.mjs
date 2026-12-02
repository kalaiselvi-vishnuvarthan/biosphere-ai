import fs from 'fs';

const filePath = 'src/components/learning-lab/nervous/NervousSystem3DScene.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add imports for NervousTissueScene and NervousCellScene
content = content.replace(
  "import type { AnatomicalStructure } from '../../../data/learningLab/learningLabTypes';",
  "import type { AnatomicalStructure } from '../../../data/learningLab/learningLabTypes';\nimport { NervousTissueScene } from './NervousTissueScene';\nimport { NervousCellScene } from './NervousCellScene';"
);

// 2. In NervousSystemScene, pull activeLevel and add routing
const oldStart = `export const NervousSystemScene: React.FC = () => {
  const {
    structures,
    selectedStructure,
    isolatedStructureId,
    hiddenStructureIds,
    transparency,
    sectionView,
    isPlaying,
    playbackSpeed,
    selectStructure
  } = useSimulationEngine();`;

const newStart = `export const NervousSystemScene: React.FC = () => {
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
    selectStructure
  } = useSimulationEngine();

  // Route to Tissue or Cell level scenes if active
  if (activeLevel === 'tissue') {
    return <NervousTissueScene />;
  }

  if (activeLevel === 'cell' || activeLevel === 'organelle') {
    return <NervousCellScene />;
  }`;

content = content.replace(oldStart, newStart);

// 3. Add cases for 'complete_brain' and 'spinal_cord'
content = content.replace(
  "switch (structure.id) {",
  `switch (structure.id) {
          case 'complete_brain':
          case 'cerebrum':
            return <BrainRegionMesh key={structure.id} {...commonProps} regionType="frontal" />;
          case 'spinal_cord':
            return <SpinalCordSegmentMesh key={structure.id} {...commonProps} segmentType="cervical" />;`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated NervousSystem3DScene.tsx');
