import React, { useState } from 'react';
import { BiologicalLibraryHub } from '../model-library/BiologicalLibraryHub';
import { BiologicalModelViewer } from '../model-library/viewer/BiologicalModelViewer';
import { biologicalModelRegistry } from '../../data/biologicalLibrary/biologicalModelRegistry';

export const LearningLabRoot: React.FC = () => {
  const getInitialState = (): { view: 'hub' | 'viewer'; modelId: string } => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const qModel = (searchParams.get('model') || searchParams.get('id') || '').toUpperCase();
      const hash = window.location.hash.toUpperCase();
      const path = window.location.pathname.toUpperCase();

      for (let i = 1; i <= 10; i++) {
        const id = `BIO-${String(i).padStart(3, '0')}`;
        if (qModel === id || hash.includes(id) || path.includes(id)) {
          return { view: 'viewer', modelId: id };
        }
      }
    } catch (e) {}
    return { view: 'hub', modelId: 'BIO-001' };
  };

  const initial = getInitialState();
  const [activeView, setActiveView] = useState<'hub' | 'viewer'>(initial.view);
  const [selectedModelId, setSelectedModelId] = useState<string>(initial.modelId);

  const handleOpenModel = (modelId: string) => {
    setSelectedModelId(modelId);
    setActiveView('viewer');
  };

  const handleBackToHub = () => {
    setActiveView('hub');
  };

  const currentModel = biologicalModelRegistry.getModelById(selectedModelId) || biologicalModelRegistry.getModelById('BIO-001')!;

  return (
    <div className="w-full h-full min-h-[calc(100vh-4rem)] bg-[#050811]">
      {activeView === 'hub' ? (
        <BiologicalLibraryHub onOpenModel={handleOpenModel} />
      ) : (
        <BiologicalModelViewer
          model={currentModel}
          onBackToLibrary={handleBackToHub}
        />
      )}
    </div>
  );
};

export default LearningLabRoot;
