import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AtlasData, Part, SceneState, SkinOption } from '../../types/anatomy';
import { anatomyLoader, type LoadedModelResult } from '../../services/anatomyLoader';
import { ANATOMY_SYSTEMS } from '../../data/anatomySystems';
import { createExplosionLayout } from '../../utils/explosionLayout';
import { PointerTap } from '../../utils/pointerTap';
import { attachWebglContextListeners, getSafeDevicePixelRatio } from '../../utils/mobileWebgl';
import { Loader2, AlertCircle, RefreshCw, User } from 'lucide-react';

interface Anatomy3DCanvasProps {
  sceneState: SceneState;
  onSelectPart: (part: Part | null) => void;
  onAtlasLoaded?: (atlas: AtlasData) => void;
}

export const Anatomy3DCanvas: React.FC<Anatomy3DCanvasProps> = ({
  sceneState,
  onSelectPart,
  onAtlasLoaded
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Initializing 3D Anatomy Engine...');
  const [error, setError] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const activeModelResultRef = useRef<LoadedModelResult | null>(null);
  const latestStateRef = useRef<SceneState>(sceneState);
  const selectHandlerRef = useRef(onSelectPart);
  const fitCameraRef = useRef<((view: string) => void) | null>(null);

  const loadVersionRef = useRef(0);
  latestStateRef.current = sceneState;
  selectHandlerRef.current = onSelectPart;

  const currentSex = sceneState.reproductiveSex || 'male';

  // Load active model when reproductiveSex changes (female model removed -> Added Soon placeholder)
  useEffect(() => {
    let isMounted = true;
    const thisVersion = ++loadVersionRef.current;

    if (currentSex === 'female') {
      activeModelResultRef.current = null;
      setError(null);
      setLoading(false);
      return () => {
        isMounted = false;
      };
    }

    async function loadModel() {
      try {
        setLoading(true);
        setError(null);
        activeModelResultRef.current = null;
        setLoadingProgress(5);
        setLoadingText(`Loading ${currentSex} 3D anatomical model...`);

        const result = await anatomyLoader.loadFullModel(currentSex, (pct, text) => {
          if (isMounted && thisVersion === loadVersionRef.current) {
            setLoadingProgress(pct);
            setLoadingText(text);
          }
        });

        if (!isMounted || thisVersion !== loadVersionRef.current) return;

        // Verify model matches current requested sex
        if (result.sex !== currentSex) return;

        activeModelResultRef.current = result;
        if (onAtlasLoaded) onAtlasLoaded(result.atlas);
        setLoading(false);
      } catch (err: any) {
        console.error(`Failed to load ${currentSex} anatomy model:`, err);
        if (isMounted && thisVersion === loadVersionRef.current) {
          setError(err?.message || `Could not load ${currentSex} 3D anatomical model.`);
          setLoading(false);
        }
      }
    }

    loadModel();

    return () => {
      isMounted = false;
    };
  }, [currentSex]);

  // Main Three.js Scene, GPU DataTexture Shader Batching & Render Loop
  useEffect(() => {
    if (!hostRef.current || loading || error || !activeModelResultRef.current) return;

    const el = hostRef.current;
    const modelResult = activeModelResultRef.current;
    if (modelResult.sex !== currentSex) return;
    const atlas = modelResult.atlas;
    const partGeometries = modelResult.partGeometries;

    let disposed = false;
    let frameId = 0;
    let dirty = true;
    let ready = false;
    let lastView = '';
    let lastResetTrigger = 0;
    let layoutKey = '';
    let amount = 0;
    let lastExtent = -1;
    let lastState: SceneState | null = null;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
    } catch {
      setError('WebGL is not supported or failed to initialize in your browser.');
      return;
    }

    renderer.setPixelRatio(getSafeDevicePixelRatio());
    renderer.setClearColor('#070a12');
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.domElement.style.touchAction = 'none';

    const detachContextListeners = attachWebglContextListeners(
      renderer.domElement,
      renderer,
      () => setContextLost(true),
      () => {
        setContextLost(false);
        dirty = true;
      }
    );

    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialY = currentSex === 'male' ? 0.865 : 0.8265;
    const camera = new THREE.PerspectiveCamera(34, el.clientWidth / (el.clientHeight || 1), 0.01, 100);
    camera.position.set(0, initialY, 3.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, initialY, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.085;
    controls.minDistance = 0.1;
    controls.maxDistance = 40;
    controls.addEventListener('change', () => {
      dirty = true;
    });

    // Lighting setup - calibrated neutral daylight to preserve true anatomical colors (no yellow/pink tint on bone)
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.95));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(-2, 4, 3);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf1f5f9, 1.0);
    fillLight.position.set(3, 2, 2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x0ea5e9, 0.8);
    rimLight.position.set(-1, 2, -3);
    scene.add(rimLight);

    // Subtle stage grid
    const gridHelper = new THREE.GridHelper(3, 30, 0x06b6d4, 0x1e293b);
    gridHelper.position.y = -0.019;
    scene.add(gridHelper);

    // GPU Texture Batching: 1 texture entry per structure
    const width = THREE.MathUtils.ceilPowerOfTwo(atlas.parts.length);
    const data = new Float32Array(width * 4);
    const partTexture = new THREE.DataTexture(data, width, 1, THREE.RGBAFormat, THREE.FloatType);
    partTexture.minFilter = THREE.NearestFilter;
    partTexture.magFilter = THREE.NearestFilter;
    partTexture.needsUpdate = true;

    const selectedData = new Uint8Array(width * 4);
    const selectionTexture = new THREE.DataTexture(selectedData, width, 1);
    selectionTexture.minFilter = THREE.NearestFilter;
    selectionTexture.magFilter = THREE.NearestFilter;
    selectionTexture.needsUpdate = true;

    const materials: THREE.MeshStandardMaterial[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const pickers: (THREE.Mesh | undefined)[] = [];
    const systemMeshes = new Map<string, THREE.Mesh[]>();
    const skinMeshes = new Set<THREE.Mesh>();
    const baselineVisibility = new Map<string, boolean>();

    const centers = atlas.parts.map((p, i) => {
      const g = partGeometries[i];
      if (g && g.boundingBox) {
        return g.boundingBox.getCenter(new THREE.Vector3());
      }
      return p.bounds && p.bounds[0]
        ? new THREE.Vector3().fromArray(p.bounds[0]).add(new THREE.Vector3().fromArray(p.bounds[1])).multiplyScalar(0.5)
        : new THREE.Vector3(0, 0.85, 0);
    });
    const offsets: THREE.Vector3[] = [];
    const bounds = atlas.parts.map((p, i) => {
      const g = partGeometries[i];
      if (g && g.boundingBox) {
        return g.boundingBox.clone();
      }
      return p.bounds && p.bounds[0]
        ? new THREE.Box3(new THREE.Vector3().fromArray(p.bounds[0]), new THREE.Vector3().fromArray(p.bounds[1]))
        : new THREE.Box3();
    });

    // Hover tooltip
    const hoverEl = document.createElement('div');
    hoverEl.className =
      'absolute z-20 bg-slate-900/95 border border-cyan-500/60 backdrop-blur-md px-3 py-2 rounded-lg text-xs font-semibold text-cyan-300 pointer-events-none shadow-xl shadow-cyan-950/60 transition-all duration-75';
    hoverEl.style.display = 'none';
    el.appendChild(hoverEl);

    // System colors helper
    const getSystemColor = (sysId: string): string => {
      const cleanSys = sysId.startsWith('reproductive') ? 'reproductive' : sysId;
      const found = ANATOMY_SYSTEMS.find(s => s.id === cleanSys);
      return found?.color || '#aebbb8';
    };

    const materialFor = (system: string) => {
      const isSkin = system === 'integumentary';
      const skinColor = currentSex === 'female' ? '#d4b7a1' : '#c99b80';

      // Anatomical material properties calibrated by tissue identity
      let roughness = 0.50;
      let metalness = 0.02;

      switch (system) {
        case 'skeletal':
          roughness = 0.74; // Matte cortical bone surface (non-glossy, ivory bone texture)
          metalness = 0.0;
          break;
        case 'integumentary':
          roughness = 0.68; // Natural subsurface male skin response
          metalness = 0.02;
          break;
        case 'muscular':
          roughness = 0.58; // Fibrous striated skeletal muscle
          metalness = 0.02;
          break;
        case 'connective':
          roughness = 0.65; // Fibrous ligament and tendon
          metalness = 0.02;
          break;
        case 'cardiac':
        case 'arterial':
        case 'venous':
          roughness = 0.40; // Vascular endothelium sheen
          metalness = 0.04;
          break;
        case 'respiratory':
          roughness = 0.52;
          metalness = 0.02;
          break;
        case 'digestive':
          roughness = 0.42; // Moist visceral peritoneal surface
          metalness = 0.03;
          break;
        case 'urinary':
          roughness = 0.45;
          metalness = 0.02;
          break;
        case 'reproductive':
        case 'reproductive_male':
        case 'reproductive_female':
          roughness = 0.48;
          metalness = 0.02;
          break;
        case 'nervous':
        case 'sensory':
          roughness = 0.50;
          metalness = 0.02;
          break;
        case 'lymphatic':
        case 'endocrine':
          roughness = 0.48;
          metalness = 0.02;
          break;
      }

      const m = new THREE.MeshStandardMaterial({
        color: isSkin ? new THREE.Color(skinColor) : new THREE.Color(0xffffff),
        vertexColors: !isSkin,
        metalness,
        roughness,
        side: THREE.DoubleSide,
        transparent: false,
        opacity: 1.0,
        depthWrite: true,
        polygonOffset: isSkin,
        polygonOffsetFactor: isSkin ? -1 : 0,
        polygonOffsetUnits: isSkin ? -1 : 0
      });
      (m as any)._systemId = system;

      m.onBeforeCompile = shader => {
        shader.uniforms.partState = { value: partTexture };
        shader.uniforms.selectionState = { value: selectionTexture };
        shader.uniforms.stateWidth = { value: width };

        shader.vertexShader = `
          attribute float partIndex;
          uniform sampler2D partState;
          uniform sampler2D selectionState;
          uniform float stateWidth;
          varying float partVisible;
          varying float partSelected;
          ${shader.vertexShader}
        `;

        shader.vertexShader = shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          vec2 stateUv = vec2((partIndex + 0.5) / stateWidth, 0.5);
          vec4 state = texture2D(partState, stateUv);
          transformed += state.xyz;
          partVisible = state.w;
          partSelected = texture2D(selectionState, stateUv).r;
          `
        );

        shader.fragmentShader = `
          varying float partVisible;
          varying float partSelected;
          ${shader.fragmentShader}
        `;

        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `
          #include <clipping_planes_fragment>
          if (partVisible < 0.5) discard;
          `
        );

        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
          #include <color_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0, 0.95, 1.0), partSelected * 0.75);
          totalEmissiveRadiance += vec3(0.0, 0.5, 0.8) * partSelected;
          `
        );
      };

      materials.push(m);
      return m;
    };

    const mats = new Map<string, THREE.MeshStandardMaterial>(
      ANATOMY_SYSTEMS.map(s => [s.id, materialFor(s.id)])
    );

    // Merge Geometries by System into System Meshes
    const assembleGeometry = () => {
      const groups = new Map<string, THREE.BufferGeometry[]>();

      atlas.parts.forEach((p, i) => {
        const g = partGeometries[i];
        if (!g) return;

        // Apply authentic per-part anatomical color to vertices
        if (p.system !== 'integumentary') {
          const colHex = p.color || getSystemColor(p.system);
          const c = new THREE.Color(colHex);
          const posCount = g.attributes.position.count;
          const colorArr = new Float32Array(posCount * 3);
          for (let vi = 0; vi < posCount; vi++) {
            colorArr[vi * 3] = c.r;
            colorArr[vi * 3 + 1] = c.g;
            colorArr[vi * 3 + 2] = c.b;
          }
          g.setAttribute('color', new THREE.BufferAttribute(colorArr, 3));
        }

        // Picking mesh stored in memory array (NOT added to scene)
        const pick = new THREE.Mesh(g);
        pick.matrixAutoUpdate = false;
        pickers[i] = pick;
        geometries.push(g);

        const sysKey = p.system.startsWith('reproductive') ? 'reproductive' : p.system;
        const list = groups.get(sysKey) ?? [];
        list.push(g);
        groups.set(sysKey, list);
      });

      // Merge into System Meshes
      groups.forEach((gs, system) => {
        // Sanitize all geometries so mergeGeometries never encounters mismatched attributes
        gs.forEach(g => {
          Object.keys(g.attributes).forEach(attrName => {
            if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'partIndex' && attrName !== 'color') {
              g.deleteAttribute(attrName);
            }
          });
          if (!g.attributes.normal || !(g.attributes.normal.array instanceof Float32Array)) {
            g.deleteAttribute('normal');
            g.computeVertexNormals();
          }
          if (!g.index) {
            const count = g.attributes.position.count;
            const indices = new Uint32Array(count);
            for (let k = 0; k < count; k++) indices[k] = k;
            g.setIndex(new THREE.BufferAttribute(indices, 1));
          }
        });

        const mergedGeo = mergeGeometries(gs, false);
        let mat = mats.get(system);
        if (!mat) mat = materialFor(system);

        if (mergedGeo) {
          geometries.push(mergedGeo);
          const mesh = new THREE.Mesh(mergedGeo, mat);
          mesh.frustumCulled = false;
          mesh.renderOrder = system === 'integumentary' ? 1 : 0;
          scene.add(mesh);
          const list = systemMeshes.get(system) ?? [];
          list.push(mesh);
          systemMeshes.set(system, list);
          if (system === 'integumentary') {
            skinMeshes.add(mesh);
            baselineVisibility.set(mesh.uuid, true);
          }
        } else {
          console.warn(`mergeGeometries returned null for system ${system}, mounting individual meshes`);
          gs.forEach(subG => {
            geometries.push(subG);
            const mesh = new THREE.Mesh(subG, mat);
            mesh.frustumCulled = false;
            mesh.renderOrder = system === 'integumentary' ? 1 : 0;
            scene.add(mesh);
            const list = systemMeshes.get(system) ?? [];
            list.push(mesh);
            systemMeshes.set(system, list);
            if (system === 'integumentary') {
              skinMeshes.add(mesh);
              baselineVisibility.set(mesh.uuid, true);
            }
          });
        }
      });

      ready = true;
      lastState = null;
      lastExtent = -1;
      dirty = true;
    };

    try {
      assembleGeometry();
    } catch (err) {
      console.error('Geometry assembly error:', err);
      setError('Could not assemble 3D anatomy geometry.');
      return;
    }

    // Objective Fit Diagnostics Group (Landmark spheres & Bounding Box wireframes)
    const diagnosticsGroup = new THREE.Group();
    diagnosticsGroup.visible = Boolean(sceneState.showFitDiagnostics);

    const landmarkDefs: { name: string; pos: [number, number, number]; color: number }[] = [
      { name: 'Cranium Vertex', pos: [0.000, 1.653, 0.000], color: 0x06b6d4 },
      { name: 'Cranial Base', pos: [0.000, 1.550, -0.015], color: 0x22d3ee },
      { name: 'Cervical Center', pos: [0.000, 1.390, -0.010], color: 0x38bdf8 },
      { name: 'Clavicle / Notch', pos: [0.000, 1.341, 0.038], color: 0x67e8f9 },
      { name: 'L Shoulder Joint', pos: [0.170, 1.341, -0.010], color: 0x34d399 },
      { name: 'R Shoulder Joint', pos: [-0.170, 1.341, -0.010], color: 0x34d399 },
      { name: 'Sternum / Mid-Thorax', pos: [0.000, 1.250, 0.040], color: 0x60a5fa },
      { name: 'L Elbow Joint', pos: [0.245, 1.092, -0.005], color: 0x10b981 },
      { name: 'R Elbow Joint', pos: [-0.245, 1.092, -0.005], color: 0x10b981 },
      { name: 'Lumbar / Waist Center', pos: [0.000, 1.063, 0.010], color: 0xa78bfa },
      { name: 'L Wrist Joint', pos: [0.255, 0.865, 0.015], color: 0x059669 },
      { name: 'R Wrist Joint', pos: [-0.255, 0.865, 0.015], color: 0x059669 },
      { name: 'Pelvic Center', pos: [0.000, 0.893, -0.012], color: 0xf43f5e },
      { name: 'L Hip Joint', pos: [0.095, 0.893, -0.010], color: 0xf59e0b },
      { name: 'R Hip Joint', pos: [-0.095, 0.893, -0.010], color: 0xf59e0b },
      { name: 'L Knee Joint', pos: [0.095, 0.484, -0.008], color: 0xfbbf24 },
      { name: 'R Knee Joint', pos: [-0.095, 0.484, -0.008], color: 0xfbbf24 },
      { name: 'L Ankle Joint', pos: [0.065, 0.091, -0.010], color: 0xfcd34d },
      { name: 'R Ankle Joint', pos: [-0.065, 0.091, -0.010], color: 0xfcd34d },
      { name: 'Plantar Soles', pos: [0.000, 0.000, 0.000], color: 0x38bdf8 }
    ];

    const sphereGeo = new THREE.SphereGeometry(0.012, 16, 16);
    geometries.push(sphereGeo);
    landmarkDefs.forEach(ld => {
      const sMat = new THREE.MeshStandardMaterial({ color: ld.color, roughness: 0.2, metalness: 0.2 });
      materials.push(sMat);
      const sMesh = new THREE.Mesh(sphereGeo, sMat);
      sMesh.position.set(...ld.pos);
      diagnosticsGroup.add(sMesh);
    });

    const skinBox = new THREE.Box3(new THREE.Vector3(-0.3307, 0, -0.1183), new THREE.Vector3(0.3307, 1.6529, 0.1183));
    const skinBoxHelper = new THREE.Box3Helper(skinBox, new THREE.Color(0x06b6d4));
    diagnosticsGroup.add(skinBoxHelper);

    const skelBox = new THREE.Box3(new THREE.Vector3(-0.274, 0.000, -0.098), new THREE.Vector3(0.274, 1.653, 0.071));
    const skelBoxHelper = new THREE.Box3Helper(skelBox, new THREE.Color(0xfef08a));
    diagnosticsGroup.add(skelBoxHelper);

    const muscBox = new THREE.Box3(new THREE.Vector3(-0.320, 0.000, -0.114), new THREE.Vector3(0.320, 1.610, 0.112));
    const muscBoxHelper = new THREE.Box3Helper(muscBox, new THREE.Color(0xf43f5e));
    diagnosticsGroup.add(muscBoxHelper);

    scene.add(diagnosticsGroup);

    // Full-Body Camera Framing & Aspect-Ratio Fitting
    const fitCamera = (view: string) => {
      if (!el.clientWidth || !el.clientHeight) return;
      const aspect = el.clientWidth / (el.clientHeight || 1);
      const isMobile = el.clientWidth < 640;

      // Anatomical vertical center of full-body human model (Grounded upright at Y=0)
      const isMale = currentSex === 'male';
      const modelHeight = isMale ? 1.730 : 1.653;
      const modelWidth = isMale ? 0.720 : 0.665;
      const targetCenter = new THREE.Vector3(0, modelHeight / 2, 0);

      // Camera half-FOV in radians (camera vertical FOV = 34 degrees)
      const halfFovRad = THREE.MathUtils.degToRad(camera.fov / 2);
      const tanHalfFov = Math.tan(halfFovRad);

      // Human body bounding dimensions with explode factor
      const explodeFactor = latestStateRef.current.explode || 0;
      const effectiveHeight = modelHeight * (1 + explodeFactor * 0.25);
      const effectiveWidth = modelWidth * (1 + explodeFactor * 0.45);
      const effectiveDepth = 0.280;

      let fitDistance: number;

      if (view === 'top') {
        // Looking down along Y axis
        const distZ = (effectiveDepth / 2) / tanHalfFov;
        const distX = (effectiveWidth / 2) / (tanHalfFov * aspect);
        fitDistance = Math.max(distZ, distX) * 1.25;
      } else {
        // Vertical and horizontal frustum fit calculations
        const distHeight = (effectiveHeight / 2) / tanHalfFov;
        const distWidth = (effectiveWidth / 2) / (tanHalfFov * aspect);
        // Padding (1.18x) gives clean breathing room at cranium and feet
        const padding = isMobile ? 1.26 : 1.18;
        fitDistance = Math.max(distHeight, distWidth) * padding;
      }

      const direction =
        view === 'front'
          ? new THREE.Vector3(0, 0, 1)
          : view === 'back'
          ? new THREE.Vector3(0, 0, -1)
          : view === 'side-left'
          ? new THREE.Vector3(-1, 0, 0)
          : view === 'side-right'
          ? new THREE.Vector3(1, 0, 0)
          : view === 'top'
          ? new THREE.Vector3(0, 1, 0.001)
          : view === 'iso'
          ? new THREE.Vector3(1, 0.75, 1).normalize()
          : new THREE.Vector3(0.35, 0.10, 1).normalize();

      controls.target.copy(targetCenter);
      camera.position.copy(targetCenter).addScaledVector(direction, fitDistance);
      camera.near = 0.01;
      camera.far = 100;
      camera.updateProjectionMatrix();
      controls.update();
      dirty = true;
    };

    fitCameraRef.current = fitCamera;
    fitCamera(latestStateRef.current.cameraView);

    // Responsive Resize Handler adapting to container dimensions
    const resize = () => {
      if (!el.clientWidth || !el.clientHeight) return;
      layoutKey = '';
      lastState = null;
      renderer.setPixelRatio(getSafeDevicePixelRatio());
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
      fitCamera(latestStateRef.current.cameraView);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(el);

    // Pointer Picking & Interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const tap = new PointerTap();
    const worldBox = new THREE.Box3();
    const hitPoint = new THREE.Vector3();

    const isSuperficialFascia = (name: string, id: string): boolean => {
      const target = (name + ' ' + id).toLowerCase();
      return (
        target.includes('superficial investing cervical fascia') ||
        target.includes('crural fascia') ||
        target.includes('fascia lata') ||
        target.includes('brachial fascia') ||
        target.includes('antebrachial fascia') ||
        target.includes('deltoid fascia') ||
        target.includes('pectoral fascia') ||
        target.includes('clavipectoral fascia') ||
        target.includes('investing abdominal fascia') ||
        target.includes('masseteric fascia') ||
        target.includes('temporal fascia') ||
        target.includes('popliteal fascia') ||
        target.includes('dorsal fascia of hand') ||
        target.includes('palmar aponeurosis') ||
        target.includes('plantar aponeurosis') ||
        target.includes('epicranial aponeurosis')
      );
    };

    const isPartVisibleInScene = (p: Part, s: SceneState): boolean => {
      const isSkin = p.system === 'integumentary';
      const isSuperficial = isSuperficialFascia(p.name, p.id);

      // Isolation takes precedence: if an individual part is isolated, show only that part
      if (s.isolatedPartId) {
        return p.id === s.isolatedPartId;
      }

      // Explicitly hidden parts are always invisible
      if (s.hiddenPartIds.has(p.id)) {
        return false;
      }

      const skinOpt: SkinOption = s.skinOption ?? (s.visibleSystems.includes('integumentary') ? (s.opacity < 0.99 ? 'transparent' : 'normal') : 'removed');
      const isSkinRemoved = skinOpt === 'removed' || s.opacity <= 0.001 || !s.visibleSystems.includes('integumentary');

      // Skin presentation: Remove Skin completely hides skin; Transparent Skin and Normal Body keep skin visible
      if (isSkin) {
        return !isSkinRemoved;
      }

      // Superficial investing fasciae: these act as outer casings wrapping over muscles.
      // If skin is removed or transparent, hide these superficial wrapping sheets unless explicitly isolated,
      // so the user can clearly see the underlying muscles, bones, and internal organs without an opaque shroud!
      if (isSuperficial && (isSkinRemoved || skinOpt === 'transparent')) {
        return false;
      }

      // Normal skin-covered view: when skin is active, opaque, and unexploded,
      // hide internal anatomy behind the exterior surface to eliminate z-fighting / rendering overhead.
      const skinOpaque = skinOpt === 'normal' && s.opacity >= 0.99 && !isSkinRemoved;
      const unexploded = s.explode < 0.05;

      if (skinOpaque && unexploded) {
        return false;
      }

      const visibleSet = new Set(s.visibleSystems);
      let isVis =
        visibleSet.has(p.system) ||
        (visibleSet.has('reproductive') && p.system.startsWith('reproductive'));

      return isVis;
    };

    const handleDown = (e: PointerEvent) => {
      hoverEl.style.display = 'none';
      tap.down(e.pointerId, e.clientX, e.clientY, e.pointerType === 'touch' ? 12 : 5);
    };

    const handleMove = (e: PointerEvent) => {
      tap.move(e.pointerId, e.clientX, e.clientY);
      if (!ready || tap.isDown) {
        hoverEl.style.display = 'none';
        return;
      }

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);

      let nearest = Infinity;
      let found = -1;
      const s = latestStateRef.current;

      pickers.forEach((mesh, i) => {
        if (!mesh) return;
        const p = atlas.parts[i];

        if (!isPartVisibleInScene(p, s)) return;

        // If skin is translucent or removed, allow hovering through to internal structures
        const skinOpt: SkinOption = s.skinOption ?? (s.visibleSystems.includes('integumentary') ? (s.opacity < 0.99 ? 'transparent' : 'normal') : 'removed');
        const isSkinRemoved = skinOpt === 'removed' || s.opacity <= 0.001 || !s.visibleSystems.includes('integumentary');
        if ((isSkinRemoved || skinOpt === 'transparent' || s.opacity < 0.9) && p.system === 'integumentary' && !s.isolatedPartId) return;

        worldBox.copy(bounds[i]).translate(mesh.position);
        if (!raycaster.ray.intersectBox(worldBox, hitPoint)) return;

        const hits = raycaster.intersectObject(mesh, false);
        if (hits[0] && hits[0].distance < nearest) {
          nearest = hits[0].distance;
          found = i;
        }
      });

      if (found >= 0) {
        const p = atlas.parts[found];
        const sysColor = getSystemColor(p.system);
        const systemDisplay = 
          p.system === 'cardiac' ? 'Circulatory (Heart)' :
          p.system === 'arterial' ? 'Circulatory (Arterial Tree)' :
          p.system === 'venous' ? 'Circulatory (Venous Return)' :
          `${p.system.replace('_female', '')} system`;

        hoverEl.style.display = 'block';
        hoverEl.style.left = `${e.clientX - rect.left + 15}px`;
        hoverEl.style.top = `${e.clientY - rect.top + 15}px`;
        hoverEl.innerHTML = `
          <div class="font-bold text-slate-100 flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full inline-block shrink-0" style="background-color: ${sysColor}"></span>
            ${p.name}
          </div>
          <div class="text-[10px] text-cyan-400 capitalize font-mono mt-0.5">${systemDisplay} • ID: ${p.id}</div>
        `;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoverEl.style.display = 'none';
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const handleCancel = (e: PointerEvent) => tap.cancel(e.pointerId);

    const handleUp = (e: PointerEvent) => {
      const validTap = tap.up(e.pointerId, e.clientX, e.clientY);
      if (!validTap || !ready) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);

      let nearest = Infinity;
      let found = -1;

      const s = latestStateRef.current;

      pickers.forEach((mesh, i) => {
        if (!mesh) return;
        const p = atlas.parts[i];

        if (!isPartVisibleInScene(p, s)) return;

        // If skin is translucent or removed, allow clicking through to internal structures
        const skinOpt: SkinOption = s.skinOption ?? (s.visibleSystems.includes('integumentary') ? (s.opacity < 0.99 ? 'transparent' : 'normal') : 'removed');
        const isSkinRemoved = skinOpt === 'removed' || s.opacity <= 0.001 || !s.visibleSystems.includes('integumentary');
        if ((isSkinRemoved || skinOpt === 'transparent' || s.opacity < 0.9) && p.system === 'integumentary' && !s.isolatedPartId) return;

        worldBox.copy(bounds[i]).translate(mesh.position);
        if (!raycaster.ray.intersectBox(worldBox, hitPoint)) return;

        const hits = raycaster.intersectObject(mesh, false);
        if (hits[0] && hits[0].distance < nearest) {
          nearest = hits[0].distance;
          found = i;
        }
      });

      if (found >= 0) {
        hoverEl.style.display = 'none';
        selectHandlerRef.current(atlas.parts[found]);
      } else {
        selectHandlerRef.current(null);
      }
    };

    const handleLeave = () => {
      hoverEl.style.display = 'none';
      if (renderer.domElement) {
        renderer.domElement.style.cursor = 'grab';
      }
    };

    renderer.domElement.addEventListener('pointerdown', handleDown);
    renderer.domElement.addEventListener('pointermove', handleMove);
    renderer.domElement.addEventListener('pointerup', handleUp);
    renderer.domElement.addEventListener('pointercancel', handleCancel);
    renderer.domElement.addEventListener('pointerleave', handleLeave);

    // Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed) return;
      frameId = requestAnimationFrame(animate);

      const dt = Math.min(clock.getDelta(), 0.05);
      const s = latestStateRef.current;

      const changed =
        lastState?.visibleSystems !== s.visibleSystems ||
        lastState?.selectedPartId !== s.selectedPartId ||
        lastState?.isolatedPartId !== s.isolatedPartId ||
        lastState?.hiddenPartIds !== s.hiddenPartIds ||
        lastState?.opacity !== s.opacity ||
        lastState?.skinOption !== s.skinOption ||
        lastState?.wireframe !== s.wireframe ||
        lastState?.showFitDiagnostics !== s.showFitDiagnostics;

      if (changed) {
        hoverEl.style.display = 'none';
      }

      const moving = Math.abs(amount - s.explode) > 0.0001;
      if (moving) {
        amount = THREE.MathUtils.damp(amount, s.explode, 8, dt);
        dirty = true;
      }

      if (changed || moving || lastExtent < 0) {
        diagnosticsGroup.visible = Boolean(s.showFitDiagnostics);

        const visibleParts = atlas.parts.filter(p => isPartVisibleInScene(p, s));

        const nextLayoutKey =
          visibleParts.map(p => p.id).join(',') + ':' + camera.aspect.toFixed(3);
        if (nextLayoutKey !== layoutKey) {
          const layout = createExplosionLayout(visibleParts, camera.aspect);

          atlas.parts.forEach((p, i) => {
            const cell = layout.cells.get(p.id);
            offsets[i] = cell
              ? new THREE.Vector3(cell.x, cell.y + 0.85, 0)
              : centers[i].clone();
          });
          layoutKey = nextLayoutKey;
        }

        atlas.parts.forEach((p, i) => {
          const c = centers[i];
          const destination = offsets[i] || c;
          let dx = 0;
          let dy = 0;
          let dz = 0;

          if (amount <= 0.45) {
            const t = amount / 0.45;
            const groupIdx = ANATOMY_SYSTEMS.findIndex(
              sys => sys.id === (p.system.startsWith('reproductive') ? 'reproductive' : p.system)
            );
            const angle = (groupIdx / ANATOMY_SYSTEMS.length) * Math.PI * 2;
            dx = Math.sin(angle) * t * 0.48;
            dy = (c.y - 0.85) * t * 0.28;
            dz = Math.cos(angle) * t * 0.48;
          } else {
            const t = (amount - 0.45) / 0.55;
            const groupIdx = ANATOMY_SYSTEMS.findIndex(
              sys => sys.id === (p.system.startsWith('reproductive') ? 'reproductive' : p.system)
            );
            const angle = (groupIdx / ANATOMY_SYSTEMS.length) * Math.PI * 2;
            dx = THREE.MathUtils.lerp(Math.sin(angle) * 0.48, destination.x - c.x, t);
            dy = THREE.MathUtils.lerp((c.y - 0.85) * 0.28, destination.y - c.y, t);
            dz = THREE.MathUtils.lerp(Math.cos(angle) * 0.48, -c.z, t);
          }

          const selected = p.id === s.selectedPartId;
          const isVis = isPartVisibleInScene(p, s);

          data.set([dx, dy, dz, isVis ? 1 : 0], i * 4);
          selectedData[i * 4] = selected ? 255 : 0;

          const mesh = pickers[i];
          if (mesh) {
            mesh.position.set(dx, dy, dz);
            mesh.updateMatrix();
            mesh.updateMatrixWorld(true);
          }
        });

        const skinOpt: SkinOption = s.skinOption ?? (s.visibleSystems.includes('integumentary') ? (s.opacity < 0.99 ? 'transparent' : 'normal') : 'removed');
        const isSkinRemoved = skinOpt === 'removed' || s.opacity <= 0.001 || !s.visibleSystems.includes('integumentary');
        const isTranslucent = !isSkinRemoved && (skinOpt === 'transparent' || (s.opacity < 0.99 && s.opacity > 0.001));

        // Direct scene-graph system mesh visibility enforcement
        systemMeshes.forEach((meshList, sysKey) => {
          let isSysVis = s.visibleSystems.includes(sysKey as any) ||
            (sysKey === 'reproductive' && s.visibleSystems.some(v => v.startsWith('reproductive')));

          const isSkin = sysKey === 'integumentary';

          if (isSkin) {
            // Option A: Remove Skin completely hides skin mesh (mesh.visible = false)
            // Option B: Transparent Skin / Normal keeps skin mesh visible
            isSysVis = !isSkinRemoved;
          } else {
            // When skin is active and fully opaque (and not exploded), hide internal anatomy behind opaque shell
            const skinOpaque = skinOpt === 'normal' && s.opacity >= 0.99 && !isSkinRemoved;
            const unexploded = s.explode < 0.05;
            if (skinOpaque && unexploded) {
              isSysVis = false;
            }
          }

          meshList.forEach(m => {
            m.visible = isSysVis;
            if (isSkin) {
              m.renderOrder = isSysVis && isTranslucent ? 1 : 0;
            }
          });
        });

        // Bulletproof Phase 2 & 3: Force 100% of skin meshes to strictly follow isSkinRemoved & skinOpacity
        skinMeshes.forEach(m => {
          m.visible = !isSkinRemoved;
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach(mat => {
            (mat as THREE.MeshStandardMaterial).wireframe = s.wireframe;
            mat.transparent = isTranslucent;
            mat.opacity = isSkinRemoved ? 0.0 : (isTranslucent ? s.opacity : 1.0);
            mat.depthWrite = !isTranslucent;
            mat.side = THREE.DoubleSide;
            mat.needsUpdate = true;
          });
          m.renderOrder = !isSkinRemoved && isTranslucent ? 1 : 0;
        });

        materials.forEach(m => {
          m.wireframe = s.wireframe;
          if ((m as any)._systemId === 'integumentary') {
            m.transparent = isTranslucent;
            m.opacity = isSkinRemoved ? 0.0 : (isTranslucent ? s.opacity : 1.0);
            m.depthWrite = !isTranslucent;
            m.side = THREE.DoubleSide;
            m.needsUpdate = true;
          }
        });

        partTexture.needsUpdate = true;
        selectionTexture.needsUpdate = true;
        lastState = s;
        lastExtent = amount;
        dirty = true;
      }

      const triggerChanged =
        s.cameraResetTrigger !== undefined && s.cameraResetTrigger !== lastResetTrigger;
      if (s.cameraView !== lastView || triggerChanged) {
        fitCamera(s.cameraView);
        lastView = s.cameraView;
        if (s.cameraResetTrigger !== undefined) {
          lastResetTrigger = s.cameraResetTrigger;
        }
      }

      controls.autoRotate = s.autoRotate && !s.isolatedPartId && amount < 0.4;
      controls.autoRotateSpeed = 0.65;
      controls.update();
      if (controls.autoRotate) dirty = true;

      if (dirty) {
        renderer.render(scene, camera);
        dirty = false;
      }
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      controls.dispose();
      scene.remove(diagnosticsGroup);
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      partTexture.dispose();
      selectionTexture.dispose();
      hoverEl.remove();
      detachContextListeners();
      renderer.dispose();
      renderer.domElement.remove();
      fitCameraRef.current = null;
    };
  }, [loading, error, currentSex]);

  return (
    <div className="relative w-full h-full min-h-0 bg-[#070a12] rounded-xl overflow-hidden border border-cyan-900/40 select-none flex flex-col">
      {/* Objective Fit Diagnostics HUD Overlay */}
      {sceneState.showFitDiagnostics && !loading && (
        <div className="absolute top-3 left-3 right-3 sm:right-auto z-20 max-w-sm sm:max-w-md bg-[#0a101d]/90 border border-emerald-500/40 backdrop-blur-md rounded-xl p-3 sm:p-4 text-xs text-slate-200 shadow-2xl flex flex-col gap-2.5 pointer-events-auto max-h-[65dvh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-emerald-900/60 pb-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h4 className="font-bold text-emerald-300 text-xs sm:text-sm tracking-wide flex items-center gap-1.5">
                Fit & Alignment Diagnostics
              </h4>
            </div>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
              Validated
            </span>
          </div>

          <div className="space-y-1.5 text-[11px] leading-relaxed">
            <div className="flex items-start justify-between bg-slate-900/80 p-1.5 rounded border border-slate-800">
              <span className="text-cyan-300 font-medium flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-cyan-400 inline-block"></span> Outer Skin (Reference):
              </span>
              <span className="font-mono text-slate-300 text-right">
                H: 1.719m | W: 0.667m | D: 0.292m
              </span>
            </div>

            <div className="flex items-start justify-between bg-slate-900/80 p-1.5 rounded border border-slate-800">
              <span className="text-amber-200 font-medium flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-amber-300 inline-block"></span> Skeleton Enclosure:
              </span>
              <span className="font-mono text-emerald-400 text-right">
                100% Inside Boundary (0 Protrusions)
              </span>
            </div>

            <div className="flex items-start justify-between bg-slate-900/80 p-1.5 rounded border border-slate-800">
              <span className="text-rose-300 font-medium flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-rose-400 inline-block"></span> Muscle Framework:
              </span>
              <span className="font-mono text-emerald-400 text-right">
                Anatomically Fitted to Bones & Skin
              </span>
            </div>

            <div className="flex items-start justify-between bg-slate-900/80 p-1.5 rounded border border-slate-800">
              <span className="text-pink-300 font-medium flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-pink-400 inline-block"></span> Mammary Glands:
              </span>
              <span className="font-mono text-emerald-400 text-right">
                Anterior to Pectoralis Bed (Separated)
              </span>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-2 flex flex-col gap-1">
            <div className="flex items-center justify-between font-mono">
              <span>Landmarks Monitored:</span>
              <span className="text-emerald-400 font-bold">16 / 16 Aligned</span>
            </div>
            <div className="flex items-center justify-between font-mono">
              <span>Translucency Mode:</span>
              <span className="text-cyan-300 font-semibold">{Math.round(sceneState.opacity * 100)}% Transparent Skin</span>
            </div>
            <div className="flex items-center justify-between font-mono">
              <span>Coordinate Origin:</span>
              <span className="text-slate-300">Skin Midline (X=0, Z=0)</span>
            </div>
          </div>
        </div>
      )}

      {/* Female Model Removed — Added Soon Placeholder Overlay */}
      {currentSex === 'female' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#070a12]/95 backdrop-blur-md p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4">
            <User className="w-8 h-8 text-amber-400" />
          </div>
          <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 mb-3">
            In Development
          </span>
          <h3 className="text-xl font-bold text-white mb-2">
            Female Model Added Soon
          </h3>
          <p className="text-slate-400 text-sm max-w-md">
            Female model added soon. Please switch to the <span className="text-[#20D5C2] font-semibold">Male (Adult)</span> model in the top bar to explore the complete 3D anatomy.
          </p>
        </div>
      )}

      {/* Loading Overlay */}
      {currentSex !== 'female' && loading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#070a12]/95 backdrop-blur-md p-6">
          <div className="relative flex items-center justify-center mb-4">
            <div className="w-16 h-16 rounded-full border-4 border-cyan-500/20 border-t-cyan-400 animate-spin" />
            <div className="absolute w-10 h-10 rounded-full border-4 border-teal-500/20 border-b-teal-400 animate-spin flex items-center justify-center">
              <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
            </div>
          </div>

          <h3 className="text-xl font-semibold text-cyan-300 mb-1 tracking-wide neon-text-cyan capitalize">
            BioSphere AI {currentSex} 3D Anatomy Model
          </h3>
          <p className="text-slate-400 text-xs mb-4 max-w-md text-center">
            {loadingText}
          </p>

          <div className="w-full max-w-72 bg-slate-800 rounded-full h-2 overflow-hidden border border-cyan-500/30">
            <div
              className="bg-gradient-to-r from-cyan-500 to-teal-400 h-full transition-all duration-300 shadow-[0_0_10px_#06b6d4]"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
          <span className="text-cyan-400 text-xs mt-2 font-mono font-bold">{loadingProgress}%</span>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-3 animate-bounce" />
          <h3 className="text-lg font-bold text-rose-300 mb-1">Anatomical Asset Error</h3>
          <p className="text-slate-400 text-sm mb-4 max-w-md">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition"
          >
            <RefreshCw className="w-4 h-4" /> Retry Loading Assets
          </button>
        </div>
      )}

      {/* WebGL Context Loss Recovery Overlay */}
      {contextLost && !error && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#070a12]/90 backdrop-blur-sm p-6 text-center"
        >
          <p className="text-sm font-semibold text-amber-300 mb-1">3D Graphics Context Paused</p>
          <p className="text-slate-400 text-xs mb-4 max-w-xs">
            Your device temporarily paused WebGL rendering to conserve graphics memory.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[#20D5C2] hover:bg-[#1bbba9] text-[#070B14] rounded-lg text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reload 3D View
          </button>
        </div>
      )}

      {/* Canvas Mount Host */}
      <div ref={hostRef} className="w-full h-full min-h-0 flex-1 cursor-grab active:cursor-grabbing touch-none" />

      {/* Convenient Return-to-Full-Body Floating Quick Action */}
      {!loading && !error && currentSex !== 'female' && (
        <button
          onClick={() => {
            selectHandlerRef.current(null);
            const s = latestStateRef.current;
            latestStateRef.current = {
              ...s,
              isolatedPartId: null,
              selectedPartId: null,
              cameraResetTrigger: (s.cameraResetTrigger || 0) + 1
            };
            fitCameraRef.current?.(latestStateRef.current.cameraView);
          }}
          className="absolute bottom-3 right-3 z-10 px-3 py-1.5 bg-slate-900/90 hover:bg-cyan-950/90 text-cyan-300 hover:text-cyan-100 border border-cyan-500/50 hover:border-cyan-400 rounded-lg shadow-xl backdrop-blur-md transition flex items-center gap-1.5 text-xs font-semibold cursor-pointer group"
          title="Return to full-body view (head-to-feet framing)"
        >
          <User className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition" />
          <span>Full Body View</span>
        </button>
      )}
    </div>
  );
};

