import React, { useMemo, useEffect } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Biological3DLabel } from '../../../data/biologicalLibrary/models/globalModelLabels';
import type { BiologicalStructure } from '../../../data/biologicalLibrary/biologicalModelTypes';

interface Global3DLeaderLineLabelProps {
  label: Biological3DLabel;
  structure?: BiologicalStructure;
  isSelected?: boolean;
  isActive?: boolean;
  explodedOffset?: [number, number, number];
  onClick?: () => void;
}

/**
 * Universal 3D Leader Line & Billboarded Label for all BioSphere AI models.
 * Automatically disposes Three.js line geometries, materials, and Drei DOM overlays
 * when removed from the active label list.
 */
export const Global3DLeaderLineLabel: React.FC<Global3DLeaderLineLabelProps> = ({
  label,
  structure,
  isSelected = false,
  isActive = false,
  explodedOffset = [0, 0, 0],
  onClick,
}) => {
  const anchorPos = useMemo<[number, number, number]>(
    () => [
      label.anchorPosition[0] + explodedOffset[0],
      label.anchorPosition[1] + explodedOffset[1],
      label.anchorPosition[2] + explodedOffset[2],
    ],
    [label.anchorPosition, explodedOffset]
  );

  const targetPos = useMemo<[number, number, number]>(
    () => [
      anchorPos[0] + label.labelOffset[0],
      anchorPos[1] + label.labelOffset[1],
      anchorPos[2] + label.labelOffset[2],
    ],
    [anchorPos, label.labelOffset]
  );

  const { lineGeo, lineMat, lineObj } = useMemo(() => {
    const points = [
      new THREE.Vector3(...anchorPos),
      new THREE.Vector3(...targetPos),
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const color = new THREE.Color(structure?.color || '#38bdf8');
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: isActive || isSelected ? 0.95 : 0.65,
      linewidth: 1.5,
    });
    const line = new THREE.Line(geo, mat);
    return { lineGeo: geo, lineMat: mat, lineObj: line };
  }, [anchorPos, targetPos, structure?.color, isActive, isSelected]);

  // Clean up WebGL resources immediately when component unmounts
  useEffect(() => {
    return () => {
      lineGeo.dispose();
      lineMat.dispose();
    };
  }, [lineGeo, lineMat]);

  const color = structure?.color || '#38bdf8';

  return (
    <group data-label-id={label.id}>
      {/* Anchor Pinpoint on Structure Mesh */}
      <mesh position={anchorPos}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isActive || isSelected ? 1.6 : 0.7}
        />
      </mesh>

      {/* Subtly Pulsing Anchor Ring */}
      <mesh position={anchorPos} rotation={[0, Math.PI / 2, 0]}>
        <ringGeometry args={[0.055, 0.08, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>

      {/* 3D Leader Line */}
      <primitive object={lineObj} />

      {/* Billboarded HTML Badge */}
      <Html
        position={targetPos}
        center
        distanceFactor={8}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'auto' }}
      >
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (onClick) onClick();
          }}
          className={`cursor-pointer px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shadow-xl backdrop-blur-md border transition-all flex items-center gap-1.5 select-none ${
            isActive || isSelected
              ? 'bg-cyan-950/95 text-cyan-100 border-cyan-400 ring-2 ring-cyan-500/50 scale-105'
              : 'bg-slate-900/90 text-slate-200 border-slate-700/80 hover:border-slate-500 hover:bg-slate-800/90'
          }`}
          data-testid={`canvas-label-${label.id}`}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: color }}
          />
          <div className="flex flex-col text-left">
            <span className="leading-tight">{label.text}</span>
            {label.scientificName && (
              <span className="text-[9px] text-slate-400 italic font-serif leading-tight">
                {label.scientificName}
              </span>
            )}
          </div>
        </div>
      </Html>
    </group>
  );
};
