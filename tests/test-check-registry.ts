import { biologicalModelRegistry } from '../src/data/biologicalLibrary/biologicalModelRegistry';

const models = biologicalModelRegistry.getAllModels();
console.log('--- ALL MODELS IN REGISTRY ---');
for (const m of models) {
  console.log(`[${m.id}] ${m.name} -> status: "${m.status}", supportsExploded: ${m.supportsExplodedView}`);
}

