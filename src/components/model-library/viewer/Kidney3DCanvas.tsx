import React, { useRef, useMemo, useState, useEffect, useCallback, Suspense } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ResponsiveCanvas } from '../../common/ResponsiveCanvas';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useValidatedGLTF } from '../../../utils/glbLoader';
import * as THREE from 'three';
import { KIDNEY_STRUCTURES } from '../../../data/biologicalLibrary/models/bio010KidneyData';
import type { BiologicalStructure, BiologicalHierarchyLevel } from '../../../data/biologicalLibrary/biologicalModelTypes';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import { Global3DLeaderLineLabel } from './Global3DLeaderLineLabel';
import { GlobalSimulationPanel } from './GlobalSimulationPanel';
import { ViewportLoadingOverlay } from './ViewportLoadingOverlay';
import { Activity, Scissors, Filter, Droplet, Eye, EyeOff } from 'lucide-react';

export type KidneyViewMode = 'coronal_section' | 'external' | 'nephron';

interface Kidney3DCanvasProps {
  hierarchyLevel: BiologicalHierarchyLevel;
  viewMode?: KidneyViewMode;
  onViewModeChange?: (mode: KidneyViewMode) => void;
  selectedStructureId: string | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  systemOpacity: number;
  explodedAmount: number;
  isolatedStructureId: string | null;
  showLabels: boolean;
  hiddenStructureIds: Set<string>;
  leftPanelOpen?: boolean;
  rightPanelOpen?: boolean;
  resetTrigger?: number;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
}

const CORONAL_CUT_Z = 0.08;

const NEPHRON_CHILD_COLORS: Record<string, string> = {
  'glomerulus-bowmans-capsule': '#fb7185',
  'proximal-convoluted-tubule': '#fb923c',
  'loop-of-henle': '#f59e0b',
  'distal-convoluted-tubule': '#fbbf24',
  'collecting-duct': '#facc15',
};

const NEPHRON_CHILD_NAMES = new Set(Object.keys(NEPHRON_CHILD_COLORS));

const CUTTABLE_STRUCTURES = new Set(['renal-cortex', 'renal-medulla', 'renal-columns']);
const CAPPED_STRUCTURES = new Set(['renal-cortex', 'renal-medulla']);

const GROSS_INTERNAL_STRUCTURES = new Set([
  'renal-columns',
  'renal-medulla',
  'renal-papillae',
  'major-calyces',
  'renal-pelvis',
  'renal-artery',
  'renal-vein',
]);

interface KidneyBoundsInfo {
  center: THREE.Vector3;
  size: THREE.Vector3;
  nephronCenter: THREE.Vector3;
  nephronSize: THREE.Vector3;
}

/**
 * Generates a solid 2D coronal cross-section cap geometry at z = cutZ
 * by slicing the closed mesh triangles and stitching closed contours.
 * Prevents the hollow "broken half-shell" appearance when coronal cutaway is active.
 */
function buildCoronalCapGeometry(
  sourceGeom: THREE.BufferGeometry,
  cutZ: number
): THREE.BufferGeometry | null {
  const pos = sourceGeom.attributes.position;
  if (!pos) return null;
  const idx = sourceGeom.index;
  const triCount = idx ? idx.count : pos.count;

  const segments: [[number, number], [number, number]][] = [];
  for (let i = 0; i < triCount; i += 3) {
    const ia = idx ? idx.getX(i) : i;
    const ib = idx ? idx.getX(i + 1) : i + 1;
    const ic = idx ? idx.getX(i + 2) : i + 2;
    const pts: [number, number, number][] = [
      [pos.getX(ia), pos.getY(ia), pos.getZ(ia)],
      [pos.getX(ib), pos.getY(ib), pos.getZ(ib)],
      [pos.getX(ic), pos.getY(ic), pos.getZ(ic)],
    ];

    const hits: [number, number][] = [];
    for (let k = 0; k < 3; k++) {
      const p = pts[k];
      const q = pts[(k + 1) % 3];
      const dzp = p[2] - cutZ || 1e-7;
      const dzq = q[2] - cutZ || 1e-7;
      if (dzp * dzq < 0) {
        const t = (cutZ - p[2]) / (q[2] - p[2]);
        hits.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
    if (hits.length === 2) {
      segments.push([hits[0], hits[1]]);
    }
  }

  if (segments.length < 3) return null;

  const used = new Array<boolean>(segments.length).fill(false);
  const dist2 = (p: [number, number], q: [number, number]) =>
    (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;

  const shapes: THREE.Shape[] = [];
  for (let i = 0; i < segments.length; i++) {
    if (used[i]) continue;
    used[i] = true;
    const loop: [number, number][] = [segments[i][0], segments[i][1]];

    while (true) {
      const tail = loop[loop.length - 1];
      let best = -1;
      let flip = false;
      let bestD = 1e-5;
      for (let j = 0; j < segments.length; j++) {
        if (used[j]) continue;
        const d0 = dist2(tail, segments[j][0]);
        const d1 = dist2(tail, segments[j][1]);
        if (d0 < bestD) {
          bestD = d0;
          best = j;
          flip = false;
        }
        if (d1 < bestD) {
          bestD = d1;
          best = j;
          flip = true;
        }
      }
      if (best === -1) break;
      used[best] = true;
      loop.push(flip ? segments[best][0] : segments[best][1]);
      if (dist2(loop[0], loop[loop.length - 1]) < 1e-6) break;
    }

    if (loop.length > 4 && dist2(loop[0], loop[loop.length - 1]) < 1e-5) {
      const vecs = loop.slice(0, -1).map(([x, y]) => new THREE.Vector2(x, y));
      if (THREE.ShapeUtils.isClockWise(vecs)) {
        vecs.reverse();
      }
      shapes.push(new THREE.Shape(vecs));
    }
  }

  if (shapes.length === 0) return null;

  const capGeom = new THREE.ShapeGeometry(shapes);
  capGeom.translate(0, 0, cutZ - 0.001);
  capGeom.computeVertexNormals();
  return capGeom;
}

// ---------------------------------------------------------------------------
// 1. RESPONSIVE BOUNDING-BOX CAMERA FIT CONTROLLER
// ---------------------------------------------------------------------------

function KidneyCameraController({
  viewMode,
  boundsInfo,
  resetTrigger,
  showLabels,
  controlsRef,
}: {
  viewMode: KidneyViewMode;
  boundsInfo: KidneyBoundsInfo | null;
  resetTrigger: number;
  showLabels: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera, size } = useThree();
  const userInteractedRef = useRef(false);
  const lastViewModeRef = useRef<KidneyViewMode>(viewMode);
  const lastResetRef = useRef<number>(resetTrigger);

  // Reset user interaction tracking when switching tabs or resetting view
  useEffect(() => {
    if (lastViewModeRef.current !== viewMode || lastResetRef.current !== resetTrigger) {
      userInteractedRef.current = false;
      lastViewModeRef.current = viewMode;
      lastResetRef.current = resetTrigger;
    }
  }, [viewMode, resetTrigger]);

  // Mark manual user interaction on OrbitControls start
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const handleStart = () => {
      userInteractedRef.current = true;
    };
    controls.addEventListener('start', handleStart);
    return () => {
      controls.removeEventListener('start', handleStart);
    };
  }, [controlsRef]);

  useEffect(() => {
    if (!boundsInfo || userInteractedRef.current) return;
    if (size.width <= 0 || size.height <= 0) return;

    const persp = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const halfFovRad = THREE.MathUtils.degToRad((persp.fov || 38) / 2);
    const tanHalfFov = Math.tan(halfFovRad);

    // Account for gentle idle Y-rotation envelope so outer cortex and renal vessels never clip
    const grossRotSpanX = Math.max(boundsInfo.size.x, boundsInfo.size.z) * 1.14;
    const effectiveWidth =
      viewMode === 'nephron'
        ? Math.max(boundsInfo.nephronSize.x * 1.35, grossRotSpanX * 0.92)
        : grossRotSpanX;
    const effectiveHeight =
      viewMode === 'nephron'
        ? Math.max(boundsInfo.nephronSize.y * 1.12, boundsInfo.size.y * 0.96)
        : boundsInfo.size.y;

    const distHeight = (effectiveHeight / 2) / tanHalfFov;
    const distWidth = (effectiveWidth / 2) / (tanHalfFov * aspect);
    const basePadding = aspect < 1 ? 1.28 : 1.22;
    const padding = showLabels ? basePadding * 1.14 : basePadding;
    const fitDistance = Math.max(distHeight, distWidth) * padding;

    const target =
      viewMode === 'nephron'
        ? boundsInfo.nephronCenter.clone().sub(boundsInfo.center)
        : new THREE.Vector3(0, 0, 0);

    persp.position.set(target.x, target.y, target.z + fitDistance);
    persp.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.copy(target);
      controlsRef.current.update();
    }
  }, [boundsInfo, viewMode, resetTrigger, showLabels, size.width, size.height, camera, controlsRef]);

  return null;
}

// ---------------------------------------------------------------------------
// 2. KIDNEY 3D MODEL COMPONENT
// ---------------------------------------------------------------------------

function KidneyMeshModel({
  viewMode = 'coronal_section',
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  labels = [],
  activeLabelId = null,
  onSelectLabel,
  isCoronalCutaway = true,
  resetTrigger = 0,
  onBoundsComputed,
  onReady,
}: {
  viewMode?: KidneyViewMode;
  selectedStructureId: string | null;
  onSelectStructure: (structure: BiologicalStructure | null) => void;
  systemOpacity: number;
  explodedAmount: number;
  isolatedStructureId: string | null;
  showLabels: boolean;
  hiddenStructureIds: Set<string>;
  labels?: Biological3DLabel[];
  activeLabelId?: string | null;
  onSelectLabel?: (label: Biological3DLabel | null) => void;
  isCoronalCutaway?: boolean;
  resetTrigger?: number;
  onBoundsComputed: (bounds: KidneyBoundsInfo) => void;
  onReady: () => void;
}) {
  const { scene } = useValidatedGLTF('/models/learning-lab/kidney-biomedical.glb');
  const groupRef = useRef<THREE.Group>(null);
  const innerGroupRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const structureMap = useMemo(() => {
    const map = new Map<string, BiologicalStructure>();
    for (const s of KIDNEY_STRUCTURES) {
      map.set(s.id, s);
    }
    return map;
  }, []);

  // Per-structure world-synced coronal clipping planes so rotation & explode never skew the cut
  const clipPlaneMap = useMemo(() => {
    const map = new Map<string, THREE.Plane>();
    for (const id of CUTTABLE_STRUCTURES) {
      map.set(id, new THREE.Plane(new THREE.Vector3(0, 0, -1), CORONAL_CUT_Z));
    }
    return map;
  }, []);

  const tempLocalPlane = useMemo(() => new THREE.Plane(), []);
  const tempNormal = useMemo(() => new THREE.Vector3(0, 0, -1), []);

  // Reset rotation cleanly on view mode switch or reset view
  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.rotation.set(0, 0, 0);
    }
  }, [viewMode, resetTrigger]);

  // Signal ready after GLTF mounts and WebGL commits its initial frames
  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        onReady();
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [onReady]);

  // Idle gentle rotation + keep coronal clipping planes locked to the kidney's local frame
  useFrame((_state, delta) => {
    if (groupRef.current && explodedAmount === 0) {
      groupRef.current.rotation.y += delta * 0.045;
    }

    if (isCoronalCutaway && innerGroupRef.current) {
      groupRef.current?.updateMatrixWorld(true);
      for (const [structId, worldPlane] of clipPlaneMap.entries()) {
        const explodedZ = (structureMap.get(structId)?.explodedOffset?.[2] || 0) * explodedAmount;
        tempLocalPlane.set(tempNormal, CORONAL_CUT_Z + explodedZ);
        worldPlane.copy(tempLocalPlane).applyMatrix4(innerGroupRef.current.matrixWorld);
      }
    }
  });

  const { structureMeshes, boundsInfo, capGeometries } = useMemo(() => {
    scene.updateMatrixWorld(true);
    const list: {
      name: string;
      structureId: string;
      mesh: THREE.Mesh;
      structure?: BiologicalStructure;
      position: [number, number, number];
      quaternion: [number, number, number, number];
      scale: [number, number, number];
    }[] = [];

    const caps = new Map<string, THREE.BufferGeometry>();
    const totalBox = new THREE.Box3();
    const nephronBox = new THREE.Box3();
    const tempPos = new THREE.Vector3();
    const tempQuat = new THREE.Quaternion();
    const tempScale = new THREE.Vector3();

    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        const isNephronChild = NEPHRON_CHILD_NAMES.has(m.name);
        const structureId = isNephronChild ? 'nephron-unit' : m.name;
        const struct = structureMap.get(structureId);

        m.matrixWorld.decompose(tempPos, tempQuat, tempScale);

        m.geometry.computeBoundingBox();
        if (m.geometry.boundingBox) {
          const meshWorldBox = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
          if (!isNephronChild) {
            totalBox.union(meshWorldBox);
          } else {
            nephronBox.union(meshWorldBox);
          }
        }

        if (CAPPED_STRUCTURES.has(m.name) && !caps.has(m.name)) {
          const cap = buildCoronalCapGeometry(m.geometry, CORONAL_CUT_Z);
          if (cap) caps.set(m.name, cap);
        }

        list.push({
          name: m.name,
          structureId,
          mesh: m,
          structure: struct,
          position: [tempPos.x, tempPos.y, tempPos.z],
          quaternion: [tempQuat.x, tempQuat.y, tempQuat.z, tempQuat.w],
          scale: [tempScale.x, tempScale.y, tempScale.z],
        });
      }
    });

    const center = new THREE.Vector3();
    const size = new THREE.Vector3(2.6, 3.5, 2.0);
    if (!totalBox.isEmpty()) {
      totalBox.getCenter(center);
      totalBox.getSize(size);
    }

    const nephronCenter = center.clone();
    const nephronSize = size.clone();
    if (!nephronBox.isEmpty()) {
      nephronBox.getCenter(nephronCenter);
      nephronBox.getSize(nephronSize);
    }

    return {
      structureMeshes: list,
      boundsInfo: { center, size, nephronCenter, nephronSize },
      capGeometries: caps,
    };
  }, [scene, structureMap]);

  useEffect(() => {
    return () => {
      for (const cap of capGeometries.values()) {
        cap.dispose();
      }
    };
  }, [capGeometries]);

  useEffect(() => {
    onBoundsComputed(boundsInfo);
  }, [boundsInfo, onBoundsComputed]);

  const shouldRenderStructure = (structureId: string): boolean => {
    if (hiddenStructureIds.has(structureId)) return false;
    if (isolatedStructureId) {
      return isolatedStructureId === structureId;
    }

    // Remove microscopic nephron diagram clutter from gross organ views unless explicitly selected
    if (viewMode !== 'nephron' && structureId === 'nephron-unit') {
      return selectedStructureId === 'nephron-unit';
    }

    // In Nephron Unit view, keep only the nephron and a faint outer kidney outline unless selected
    if (viewMode === 'nephron' && GROSS_INTERNAL_STRUCTURES.has(structureId)) {
      return selectedStructureId === structureId;
    }

    return true;
  };

  const getOpacity = (structureId: string) => {
    if (isolatedStructureId) {
      return isolatedStructureId === structureId ? systemOpacity : 0;
    }

    if (viewMode === 'nephron') {
      if (structureId === 'nephron-unit') return systemOpacity;
      if (selectedStructureId === structureId) return systemOpacity;
      return Math.min(systemOpacity, 0.1);
    }

    // Automatically fade outer shell when user selects an internal structure for inspection
    if (selectedStructureId && selectedStructureId !== structureId) {
      if (structureId === 'renal-capsule') return Math.min(systemOpacity, 0.08);
      if (structureId === 'renal-cortex' && GROSS_INTERNAL_STRUCTURES.has(selectedStructureId)) {
        return Math.min(systemOpacity, 0.16);
      }
      return Math.max(0.15, systemOpacity * 0.35);
    }

    if (structureId === 'renal-capsule') {
      if (selectedStructureId === 'renal-capsule') return Math.min(systemOpacity, 0.65);
      // Subtle complete silhouette envelope in cutaway mode; clear translucent membrane in external mode
      return isCoronalCutaway ? Math.min(systemOpacity, 0.12) : Math.min(systemOpacity, 0.55);
    }

    return systemOpacity;
  };

  const getEmissive = (structureId: string, baseColor: string) => {
    if (hoveredId === structureId) return '#ffffff';
    if (selectedStructureId === structureId) return baseColor;
    return '#000000';
  };

  const getEmissiveIntensity = (structureId: string) => {
    if (hoveredId === structureId) return 0.55;
    if (selectedStructureId === structureId) return 0.75;
    return 0;
  };

  const modelOffset: [number, number, number] = [
    -boundsInfo.center.x,
    -boundsInfo.center.y,
    -boundsInfo.center.z,
  ];

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <group ref={innerGroupRef} position={modelOffset}>
        {structureMeshes.map(({ name, structureId, mesh, structure, position, quaternion, scale }) => {
          if (!shouldRenderStructure(structureId)) return null;

          const struct = structure || structureMap.get(structureId);
          const baseColor = NEPHRON_CHILD_COLORS[name] || struct?.color || '#991b1b';
          const opacity = getOpacity(structureId);
          if (opacity <= 0.005) return null;

          const explodedOffset = struct?.explodedOffset || [0, 0, 0];
          const posX = position[0] + explodedOffset[0] * explodedAmount;
          const posY = position[1] + explodedOffset[1] * explodedAmount;
          const posZ = position[2] + explodedOffset[2] * explodedAmount;

          const activePlane = isCoronalCutaway ? clipPlaneMap.get(structureId) : undefined;
          const activeClip = activePlane ? [activePlane] : [];
          const isTransparent = opacity < 0.98;

          // Let clicks pass through ghosted outer capsule so internal anatomy is directly selectable
          const isCapsuleGhost =
            structureId === 'renal-capsule' &&
            selectedStructureId !== 'renal-capsule' &&
            isolatedStructureId !== 'renal-capsule' &&
            opacity < 0.45;

          const capGeom = isCoronalCutaway && CAPPED_STRUCTURES.has(name) ? capGeometries.get(name) : undefined;
          const capColor = name === 'renal-cortex' ? '#b91c1c' : '#6b21a8';

          const pointerProps = isCapsuleGhost
            ? {}
            : {
                onClick: (e: { stopPropagation: () => void }) => {
                  e.stopPropagation();
                  onSelectStructure(selectedStructureId === structureId ? null : struct || null);
                },
                onPointerOver: (e: { stopPropagation: () => void }) => {
                  e.stopPropagation();
                  setHoveredId(structureId);
                  document.body.style.cursor = 'pointer';
                },
                onPointerOut: () => {
                  setHoveredId(null);
                  document.body.style.cursor = 'default';
                },
              };

          return (
            <group
              key={name}
              position={[posX, posY, posZ]}
              quaternion={quaternion}
              scale={scale}
              {...pointerProps}
            >
              <mesh geometry={mesh.geometry}>
                <meshStandardMaterial
                  color={baseColor}
                  roughness={0.4}
                  metalness={0.1}
                  transparent={isTransparent}
                  opacity={opacity}
                  depthWrite={!isTransparent}
                  emissive={getEmissive(structureId, baseColor)}
                  emissiveIntensity={getEmissiveIntensity(structureId)}
                  clippingPlanes={activeClip}
                  clipShadows={true}
                  side={activePlane ? THREE.DoubleSide : THREE.FrontSide}
                />
              </mesh>

              {/* Solid coronal cross-section cap to eliminate hollow half-shell appearance */}
              {capGeom && (
                <mesh geometry={capGeom}>
                  <meshStandardMaterial
                    color={capColor}
                    roughness={0.5}
                    metalness={0.05}
                    transparent={isTransparent}
                    opacity={opacity}
                    depthWrite={!isTransparent}
                    emissive={getEmissive(structureId, capColor)}
                    emissiveIntensity={getEmissiveIntensity(structureId) * 0.7}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              )}
            </group>
          );
        })}

        {/* 3D Leader Line Labels (filtered to only active visible structures) */}
        {showLabels &&
          labels.map((lbl) => {
            if (!lbl.visible) return null;
            if (!shouldRenderStructure(lbl.structureId)) return null;

            const struct = structureMap.get(lbl.structureId);
            const isSelected = selectedStructureId === lbl.structureId;
            const isActive = activeLabelId === lbl.id;
            const offset = struct?.explodedOffset || [0, 0, 0];
            const explodedOffset: [number, number, number] = [
              offset[0] * explodedAmount,
              offset[1] * explodedAmount,
              offset[2] * explodedAmount,
            ];

            return (
              <Global3DLeaderLineLabel
                key={lbl.id}
                label={lbl}
                structure={struct}
                isSelected={isSelected}
                isActive={isActive}
                explodedOffset={explodedOffset}
                onClick={() => {
                  if (struct) onSelectStructure(struct);
                  if (onSelectLabel) onSelectLabel(lbl);
                }}
              />
            );
          })}
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// 3. MAIN KIDNEY 3D CANVAS COMPONENT
// ---------------------------------------------------------------------------

export const Kidney3DCanvas: React.FC<Kidney3DCanvasProps> = ({
  hierarchyLevel: _hierarchyLevel,
  viewMode = 'coronal_section',
  onViewModeChange,
  selectedStructureId,
  onSelectStructure,
  systemOpacity,
  explodedAmount,
  isolatedStructureId,
  showLabels,
  hiddenStructureIds,
  leftPanelOpen = true,
  rightPanelOpen = true,
  resetTrigger = 0,
  labels = [],
  activeLabelId = null,
  onSelectLabel,
}) => {
  const [activeTab, setActiveTab] = useState<'filtration' | 'countercurrent' | 'raas'>('filtration');
  const [standaloneCutaway, setStandaloneCutaway] = useState(viewMode === 'coronal_section');
  const [showHud, setShowHud] = useState(true);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [boundsInfo, setBoundsInfo] = useState<KidneyBoundsInfo | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const handleSceneReady = useCallback(() => setIsSceneReady(true), []);

  // Derive cutaway state directly from viewMode when controlled by BiologicalModelViewer
  const isCoronalCutaway =
    viewMode === 'nephron'
      ? false
      : onViewModeChange
        ? viewMode === 'coronal_section'
        : standaloneCutaway;

  const handleToggleCutaway = () => {
    if (onViewModeChange) {
      onViewModeChange(isCoronalCutaway ? 'external' : 'coronal_section');
    } else {
      setStandaloneCutaway((prev) => !prev);
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-[#030712] overflow-hidden select-none">
      {/* =========================================================================
          TOP HUD STACK (COLLAPSIBLE VIA HIDE/SHOW HUD + NON-OVERLAPPING SLOTS)
         ========================================================================= */}
      {showHud && (
        <div
          data-testid="kidney-hud-stack"
          className={`shrink-0 z-20 bg-[#060c18]/95 border-b border-cyan-950/60 backdrop-blur-md py-2 sm:py-2.5 px-2.5 sm:px-3 flex flex-col gap-2 sm:gap-2.5 max-h-[38dvh] overflow-y-auto sm:max-h-none sm:overflow-visible ${
            !leftPanelOpen ? 'pl-14' : ''
          } ${!rightPanelOpen ? 'pr-14' : ''}`}
        >
          {/* Slot 1: Renal Physiology & Nephron Simulator Header + Hide HUD Toggle */}
          <div className="flex items-start justify-between gap-2 w-full">
            <div className="min-w-0 flex-1">
              <GlobalSimulationPanel
                title="Renal Physiology & Nephron Simulator"
                icon={<Activity className="w-4 h-4 text-emerald-400" />}
                accentColor="emerald"
                rightPanelOpen={rightPanelOpen}
                defaultMinimized={true}
                minimizedStatus="NFP +10 mmHg"
                layout="inline"
              >
                <div className="flex flex-col gap-2 w-full text-xs">
                  {/* Sub-Navigation Tabs */}
                  <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setActiveTab('filtration')}
                      className={`flex-1 py-1 px-2 rounded text-[11px] font-medium transition-colors ${
                        activeTab === 'filtration' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Glomerular GFR
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('countercurrent')}
                      className={`flex-1 py-1 px-2 rounded text-[11px] font-medium transition-colors ${
                        activeTab === 'countercurrent' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Countercurrent
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('raas')}
                      className={`flex-1 py-1 px-2 rounded text-[11px] font-medium transition-colors ${
                        activeTab === 'raas' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      RAAS Endocrine
                    </button>
                  </div>

                  {activeTab === 'filtration' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs leading-relaxed text-slate-300">
                      <div className="bg-cyan-950/40 border border-cyan-800/50 p-2.5 rounded-xl">
                        <span className="font-bold text-cyan-300 block mb-1">Net Filtration Pressure (NFP = 10 mmHg):</span>
                        <div className="space-y-1 text-[11px] font-mono">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Glomerular Hydrostatic (P_GC):</span>
                            <span className="text-cyan-400 font-bold">+55 mmHg</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Bowman's Hydrostatic (P_BS):</span>
                            <span className="text-rose-400 font-bold">-15 mmHg</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Glomerular Oncotic (π_GC):</span>
                            <span className="text-rose-400 font-bold">-30 mmHg</span>
                          </div>
                          <div className="flex justify-between pt-1 border-t border-slate-800">
                            <span className="text-emerald-300 font-bold font-sans">NFP = 55 - (15 + 30):</span>
                            <span className="text-emerald-400 font-bold">+10 mmHg</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl text-[11px] space-y-1">
                        <div className="font-semibold text-slate-200">Tubular Reabsorption Breakdown:</div>
                        <ul className="list-disc list-inside space-y-0.5 text-[10px] text-slate-400">
                          <li><strong className="text-slate-200">PCT:</strong> 65% H2O, 65% Na+, 100% Glucose & Amino Acids.</li>
                          <li><strong className="text-slate-200">Loop of Henle:</strong> 15% H2O, 25% Na+ (Countercurrent).</li>
                          <li><strong className="text-slate-200">DCT & Collecting Duct:</strong> Hormonally tuned by Aldosterone & ADH.</li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {activeTab === 'countercurrent' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs leading-relaxed text-slate-300">
                      <div className="bg-purple-950/40 border border-purple-800/50 p-2.5 rounded-xl">
                        <span className="font-bold text-purple-300 block mb-1">Corticomedullary Osmotic Gradient:</span>
                        <p className="text-[11px] leading-relaxed">
                          Maintains an osmotic gradient from <strong>300 mOsm/kg</strong> in the outer cortex up to <strong>1,200 mOsm/kg</strong> at the medullary hairpin papilla.
                        </p>
                      </div>

                      <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl text-[11px] space-y-1.5">
                        <div>
                          <span className="text-blue-400 font-bold">Descending Thin Limb:</span>
                          <p className="text-[10px] text-slate-400">Permeable to water via AQP1, impermeable to solutes. Tubular fluid concentrates to 1200 mOsm/kg.</p>
                        </div>
                        <div>
                          <span className="text-amber-400 font-bold">Ascending Thick Limb (TAL):</span>
                          <p className="text-[10px] text-slate-400">Impermeable to water. Active Na+-K+-2Cl- (NKCC2) cotransport pumps salt into interstitium (diluting segment, 100 mOsm/kg).</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'raas' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs leading-relaxed text-slate-300">
                      <div className="bg-rose-950/40 border border-rose-800/50 p-2.5 rounded-xl">
                        <span className="font-bold text-rose-300 block mb-1">Renin-Angiotensin-Aldosterone System:</span>
                        <p className="text-[11px] leading-relaxed">
                          Juxtaglomerular Apparatus (JGA) senses reduced perfusion or tubular NaCl, releasing <strong>Renin</strong> to convert Angiotensinogen → Angiotensin I → Angiotensin II.
                        </p>
                      </div>

                      <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl space-y-1 text-[10px]">
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Angiotensin II:</span>
                          <span className="text-slate-200 text-right">Eff. arteriolar constriction, ↑ Na+</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Aldosterone:</span>
                          <span className="text-slate-200 text-right">Principal cells: ↑ Na+ reabsorb, ↑ K+ secret</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">ADH (Vasopressin):</span>
                          <span className="text-slate-200 text-right">Aquaporin-2 insertion in Collecting Duct</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </GlobalSimulationPanel>
            </div>

            <button
              type="button"
              onClick={() => setShowHud(false)}
              data-testid="toggle-hud-btn"
              title="Hide HUD cards for unobstructed 3D inspection"
              className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/50 text-xs font-semibold text-slate-300 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
              <span>Hide HUD</span>
            </button>
          </div>

          {/* Slot 2: Non-Overlapping Physiological Metrics & Cutaway Toggle Row */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex flex-wrap items-center gap-x-2 gap-y-0.5 bg-[#090e1f]/95 border border-cyan-800/60 px-3 py-1.5 rounded-xl shadow-md text-xs"
              title="Glomerular Filtration Rate (GFR): 125 mL/min (180 L/day Ultrafiltered)"
            >
              <Filter className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="font-semibold text-cyan-200">Glomerular Filtration Rate (GFR)</span>
              <span className="font-mono text-cyan-400 font-bold tabular-nums">125 mL/min</span>
              <span className="text-[10px] text-slate-400 sm:border-l sm:border-slate-700 sm:pl-2">
                180 L/day Ultrafiltered
              </span>
            </div>

            <div
              className="flex flex-wrap items-center gap-x-2 gap-y-0.5 bg-[#090e1f]/95 border border-amber-800/60 px-3 py-1.5 rounded-xl shadow-md text-xs"
              title="Daily Urine Volume: 1.5 L/day (99.2% Reabsorbed)"
            >
              <Droplet className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="font-semibold text-amber-200">Daily Urine Volume</span>
              <span className="font-mono text-amber-400 font-bold tabular-nums">1.5 L/day</span>
              <span className="text-[10px] text-emerald-400 sm:border-l sm:border-slate-700 sm:pl-2">
                99.2% Reabsorbed
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleCutaway}
              data-testid="kidney-cutaway-toggle-btn"
              title={
                isCoronalCutaway
                  ? 'Coronal Cutaway Active — click to close into intact external kidney'
                  : 'Enable Coronal Cutaway — click to open solid coronal cross-section'
              }
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border shadow-md transition-all cursor-pointer ${
                isCoronalCutaway
                  ? 'bg-rose-950/85 border-rose-500/60 text-rose-200 hover:bg-rose-900/80'
                  : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:text-white hover:border-slate-600'
              }`}
            >
              <Scissors className="w-3.5 h-3.5 shrink-0" />
              <span>{isCoronalCutaway ? 'Coronal Cutaway Active' : 'Enable Coronal Cutaway'}</span>
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          CENTER 3D VIEWPORT (UNOBSTRUCTED CORRIDOR + LOADING OVERLAY)
         ========================================================================= */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        {!showHud && (
          <button
            type="button"
            onClick={() => setShowHud(true)}
            data-testid="toggle-hud-btn"
            title="Show Renal Physiology & Cutaway HUD"
            className={`absolute top-3 ${!leftPanelOpen ? 'left-14' : 'left-3'} z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#080d1a]/90 hover:bg-[#0d162a] border border-cyan-800/60 hover:border-cyan-500/70 text-xs font-semibold text-cyan-200 backdrop-blur-md shadow-lg transition-all cursor-pointer`}
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            <span>Show HUD</span>
          </button>
        )}

        <ResponsiveCanvas
          camera={{ position: [0.0, 0.0, 6.8], fov: 38, near: 0.05, far: 100 }}
          gl={{ antialias: true, alpha: true, localClippingEnabled: true }}
        >
          <color attach="background" args={['#030712']} />
          <ambientLight intensity={1.15} />
          <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />
          <directionalLight position={[-5, 4, -5]} intensity={0.8} />
          <pointLight position={[0, -2, 2]} intensity={0.65} />

          <Suspense fallback={null}>
            <KidneyMeshModel
              viewMode={viewMode}
              selectedStructureId={selectedStructureId}
              onSelectStructure={onSelectStructure}
              systemOpacity={systemOpacity}
              explodedAmount={explodedAmount}
              isolatedStructureId={isolatedStructureId}
              showLabels={showLabels}
              hiddenStructureIds={hiddenStructureIds}
              labels={labels}
              activeLabelId={activeLabelId}
              onSelectLabel={onSelectLabel}
              isCoronalCutaway={isCoronalCutaway}
              resetTrigger={resetTrigger}
              onBoundsComputed={setBoundsInfo}
              onReady={handleSceneReady}
            />
          </Suspense>

          <KidneyCameraController
            viewMode={viewMode}
            boundsInfo={boundsInfo}
            resetTrigger={resetTrigger}
            showLabels={showLabels}
            controlsRef={controlsRef}
          />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            enableDamping
            dampingFactor={0.06}
            minDistance={1.5}
            maxDistance={14.0}
            maxPolarAngle={Math.PI / 1.05}
          />
        </ResponsiveCanvas>

        <ViewportLoadingOverlay
          modelName="Human Kidney"
          subtitle="Mounting WebGL scene, coronal parenchyma & renal vasculature..."
          visible={!isSceneReady}
        />
      </div>
    </div>
  );
};
