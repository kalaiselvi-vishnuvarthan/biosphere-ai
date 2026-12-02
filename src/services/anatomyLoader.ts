import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { AtlasData } from '../types/anatomy';

export interface LoadedModelResult {
  sex: 'male' | 'female';
  atlas: AtlasData;
  partGeometries: THREE.BufferGeometry[];
}

function decodeHeaderAscii(buffer: ArrayBuffer, maxBytes = 64): string {
  const view = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, maxBytes));
  let out = '';
  for (let i = 0; i < view.length; i++) {
    out += String.fromCharCode(view[i]);
  }
  return out;
}

async function fetchAtlasJson(path: string): Promise<AtlasData> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(
      `Failed to load new male atlas from ${path}: HTTP ${response.status}. The old male model was removed and no fallback is permitted.`
    );
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const text = await response.text();
  const trimmed = text.trimStart();

  if (contentType.includes('text/html') || trimmed.startsWith('<')) {
    throw new Error(
      `Failed to load anatomical atlas (${path}): server returned HTML instead of JSON (HTTP ${response.status}). Ensure /models assets are served directly without SPA fallback.`
    );
  }

  try {
    return JSON.parse(text) as AtlasData;
  } catch (err: any) {
    throw new Error(
      `Invalid JSON in anatomical atlas (${path}): ${err?.message || 'parse error'}`
    );
  }
}

async function fetchGlbBuffer(url: string, label: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load ${label} (${url}): HTTP ${response.status}`);
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html')) {
    throw new Error(
      `Failed to load ${label} (${url}): server returned HTML instead of a 3D GLB binary.`
    );
  }

  const buf = await response.arrayBuffer();
  const head = decodeHeaderAscii(buf).trimStart();
  if (head.startsWith('version https://git-lfs.github.com/spec/v1')) {
    throw new Error(
      `Failed to load ${label} (${url}): received a Git LFS pointer instead of the 3D GLB binary. Enable Git LFS in deployment settings and redeploy.`
    );
  }
  if (head.startsWith('<')) {
    throw new Error(
      `Failed to load ${label} (${url}): received HTML markup instead of a 3D GLB binary.`
    );
  }

  return buf;
}

function dequantizeAttribute(attr: THREE.BufferAttribute, itemSize: number): THREE.BufferAttribute {
  if (attr.array instanceof Float32Array && !attr.normalized) return attr;
  const count = attr.count;
  const floats = new Float32Array(count * itemSize);
  for (let i = 0; i < count; i++) {
    floats[i * itemSize] = attr.getX(i);
    if (itemSize > 1) floats[i * itemSize + 1] = attr.getY(i);
    if (itemSize > 2) floats[i * itemSize + 2] = attr.getZ(i);
    if (itemSize > 3) floats[i * itemSize + 3] = attr.getW(i);
  }
  return new THREE.BufferAttribute(floats, itemSize);
}

class AnatomyLoaderService {
  private atlasCache: Record<'male' | 'female', AtlasData | null> = {
    male: null,
    female: null
  };

  private modelCache: Record<'male' | 'female', LoadedModelResult | null> = {
    male: null,
    female: null
  };

  private dracoLoader: DRACOLoader | null = null;

  private getDracoLoader(): DRACOLoader {
    if (!this.dracoLoader) {
      this.dracoLoader = new DRACOLoader();
      this.dracoLoader.setDecoderPath('/draco/gltf/');
      this.dracoLoader.preload();
    }
    return this.dracoLoader;
  }

  async loadAtlas(
    sex: 'male' | 'female' = 'male',
    onProgress?: (percent: number, text: string) => void
  ): Promise<AtlasData> {
    if (sex === 'female') {
      throw new Error('Female model added soon.');
    }

    if (this.atlasCache[sex]) return this.atlasCache[sex]!;

    const path = '/models/male-anatomy/male-atlas.json';
    onProgress?.(5, `Loading ${sex} 3D index metadata (${path.split('/').pop()?.split('?')[0]})...`);

    const atlas = await fetchAtlasJson(path);
    this.atlasCache[sex] = atlas;
    return atlas;
  }

  async loadFullModel(
    sex: 'male' | 'female' = 'male',
    onProgress?: (percent: number, text: string) => void
  ): Promise<LoadedModelResult> {
    if (sex === 'female') {
      throw new Error('Female model added soon.');
    }

    if (this.modelCache[sex]) {
      onProgress?.(100, `Loaded ${sex} model from memory cache`);
      return this.modelCache[sex]!;
    }

    const atlas = await this.loadAtlas(sex, onProgress);
    return await this.loadMaleModel(atlas, onProgress);
  }

  private async loadMaleModel(
    atlas: AtlasData,
    onProgress?: (percent: number, text: string) => void
  ): Promise<LoadedModelResult> {
    const skinModelUrl = atlas.skinModelUrl || '/models/male-anatomy/male-body.glb';
    const internalModelUrls = atlas.modelUrls && atlas.modelUrls.length > 0
      ? atlas.modelUrls
      : [
          '/models/male-anatomy/male-skeletal.glb',
          '/models/male-anatomy/male-joints.glb',
          '/models/male-anatomy/male-visceral.glb',
          '/models/male-anatomy/male-lymphatic.glb',
          '/models/male-anatomy/male-nervous.glb',
          '/models/male-anatomy/male-muscular.glb',
          '/models/male-anatomy/male-cardiovascular.glb'
        ];

    onProgress?.(15, 'Fetching verified adult male 3D anatomical systems (Z-Anatomy & NIH 3D)...');

    const [skinBuf, ...internalBuffers] = await Promise.all([
      fetchGlbBuffer(skinModelUrl, 'male skin model'),
      ...internalModelUrls.map((url) => fetchGlbBuffer(url, 'male internal anatomy model'))
    ]);

    onProgress?.(45, 'Initializing Draco/Meshopt WASM decoders and male anatomy parsers...');
    await MeshoptDecoder.ready;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.setDRACOLoader(this.getDracoLoader());

    const [skinGltf, ...internalGltfs] = await Promise.all([
      new Promise<any>((resolve, reject) => loader.parse(skinBuf, '', resolve, reject)),
      ...internalBuffers.map(buf => new Promise<any>((resolve, reject) => loader.parse(buf, '', resolve, reject)))
    ]);

    onProgress?.(75, `Assembling ${atlas.parts.length} verified male anatomical structures...`);

    let skinMesh: THREE.Mesh | undefined;
    skinGltf.scene.traverse((obj: THREE.Object3D) => {
      if ((obj as THREE.Mesh).isMesh && (obj as THREE.Mesh).geometry && !skinMesh) {
        skinMesh = obj as THREE.Mesh;
      }
    });

    const norm = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const internalMeshMap = new Map<string, THREE.Mesh>();
    internalGltfs.forEach(gltf => {
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((obj: THREE.Object3D) => {
        if ((obj as THREE.Mesh).isMesh && (obj as THREE.Mesh).geometry) {
          const m = obj as THREE.Mesh;
          if (m.name) {
            internalMeshMap.set(m.name, m);
            internalMeshMap.set('ZA:' + m.name, m);
            internalMeshMap.set(norm(m.name), m);
          }
          if (m.userData && m.userData.za_name) {
            internalMeshMap.set(m.userData.za_name, m);
            internalMeshMap.set('ZA:' + m.userData.za_name, m);
            internalMeshMap.set(norm(m.userData.za_name), m);
          }
        }
      });
    });

    const partGeometries: THREE.BufferGeometry[] = new Array(atlas.parts.length);

    atlas.parts.forEach((p, i) => {
      if (p.id === 'male_skin' || p.system === 'integumentary' || p.name.toLowerCase() === 'skin') {
        if (!skinMesh) return;
        const g = skinMesh.geometry.clone();
        if (skinMesh.geometry.attributes.position) {
          g.setAttribute(
            'position',
            dequantizeAttribute(skinMesh.geometry.attributes.position as THREE.BufferAttribute, 3)
          );
        }
        if (skinMesh.geometry.attributes.normal) {
          g.setAttribute(
            'normal',
            dequantizeAttribute(skinMesh.geometry.attributes.normal as THREE.BufferAttribute, 3)
          );
        }
        if (skinMesh.geometry.index) {
          g.setIndex(skinMesh.geometry.index.clone());
        }
        g.applyMatrix4(skinMesh.matrixWorld);
        g.computeVertexNormals();

        const vertexCount = g.attributes.position.count;
        g.setAttribute('partIndex', new THREE.BufferAttribute(new Float32Array(vertexCount).fill(i), 1));
        g.computeBoundingBox();
        g.computeBoundingSphere();
        partGeometries[i] = g;
        return;
      }

      const rawId = p.id.replace(/^ZA:/, '');
      const mesh = internalMeshMap.get(norm(p.id)) ||
                   internalMeshMap.get(norm(rawId)) ||
                   (p.nodeName ? internalMeshMap.get(norm(p.nodeName)) : null) ||
                   internalMeshMap.get(norm(p.name)) ||
                   internalMeshMap.get(p.id) ||
                   internalMeshMap.get(rawId) ||
                   (p.nodeName ? internalMeshMap.get(p.nodeName) : null) ||
                   internalMeshMap.get(p.name);
      if (!mesh) return;

      const srcGeo = mesh.geometry;
      const g = srcGeo.clone();

      ['color', 'uv', 'uv2', 'tangent', 'normal'].forEach(attr => g.deleteAttribute(attr));

      if (srcGeo.attributes.position) {
        const rawAttr = dequantizeAttribute(srcGeo.attributes.position as THREE.BufferAttribute, 3);
        const posAttr = rawAttr.clone();
        const v = new THREE.Vector3();
        const m = mesh.matrixWorld;

        for (let vIdx = 0; vIdx < posAttr.count; vIdx++) {
          v.set(rawAttr.getX(vIdx), rawAttr.getY(vIdx), rawAttr.getZ(vIdx)).applyMatrix4(m);
          posAttr.setXYZ(vIdx, v.x, v.y, v.z);
        }
        g.setAttribute('position', posAttr);
      }

      if (srcGeo.index) {
        g.setIndex(srcGeo.index.clone());
      }

      // Recompute smooth Float32 vertex normals for authentic medical shading
      g.computeVertexNormals();

      const vertexCount = g.attributes.position.count;
      g.setAttribute('partIndex', new THREE.BufferAttribute(new Float32Array(vertexCount).fill(i), 1));
      g.computeBoundingBox();
      g.computeBoundingSphere();

      if (g.boundingBox) {
        p.bounds = [
          [g.boundingBox.min.x, g.boundingBox.min.y, g.boundingBox.min.z],
          [g.boundingBox.max.x, g.boundingBox.max.y, g.boundingBox.max.z]
        ];
      }

      partGeometries[i] = g;
    });

    onProgress?.(100, 'Male 3D anatomical model ready');

    const result: LoadedModelResult = {
      sex: 'male',
      atlas,
      partGeometries
    };

    this.modelCache.male = result;
    return result;
  }
}

export const anatomyLoader = new AnatomyLoaderService();
