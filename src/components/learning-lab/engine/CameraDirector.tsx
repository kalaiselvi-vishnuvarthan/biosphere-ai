import React, { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationEngine } from './SimulationEngineContext';

export const CameraDirector: React.FC = () => {
  const { cameraCommand } = useSimulationEngine();
  const { camera } = useThree();

  const targetPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 4.5));
  const targetLookAtRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    if (!cameraCommand) return;

    if (cameraCommand.preset) {
      switch (cameraCommand.preset) {
        case 'front':
          targetPosRef.current.set(0, 0, 4.5);
          targetLookAtRef.current.set(0, 0, 0);
          break;
        case 'back':
          targetPosRef.current.set(0, 0, -4.5);
          targetLookAtRef.current.set(0, 0, 0);
          break;
        case 'left':
          targetPosRef.current.set(-4.5, 0, 0);
          targetLookAtRef.current.set(0, 0, 0);
          break;
        case 'right':
          targetPosRef.current.set(4.5, 0, 0);
          targetLookAtRef.current.set(0, 0, 0);
          break;
        case 'top':
          targetPosRef.current.set(0, 4.5, 0.01);
          targetLookAtRef.current.set(0, 0, 0);
          break;
        case 'reset':
          targetPosRef.current.set(0, 0.4, 4.2);
          targetLookAtRef.current.set(0, 0, 0);
          break;
      }
      isTransitioningRef.current = true;
    } else if (cameraCommand.position && cameraCommand.target) {
      targetPosRef.current.set(
        cameraCommand.position[0],
        cameraCommand.position[1],
        cameraCommand.position[2]
      );
      targetLookAtRef.current.set(
        cameraCommand.target[0],
        cameraCommand.target[1],
        cameraCommand.target[2]
      );
      isTransitioningRef.current = true;
    }
  }, [cameraCommand]);

  useFrame(() => {
    if (!isTransitioningRef.current) return;

    // Smooth spherical slerp / lerp interpolation
    camera.position.lerp(targetPosRef.current, 0.08);
    camera.lookAt(targetLookAtRef.current);

    if (camera.position.distanceTo(targetPosRef.current) < 0.05) {
      isTransitioningRef.current = false;
    }
  });

  return null;
};
