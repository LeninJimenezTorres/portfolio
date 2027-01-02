// src/components/hand/Hand.jsx

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import handModelUrl from "../../assets/models/hand/hand.glb?url";

export const HAND_SCALE = [0.6, 0.6, 0.6];
export const HAND_POSITION = [1, -1.0, 0];
export const HAND_ROTATION = [0.12, 3.14, 0];

// --- Constantes de giro continuo sobre su propio eje ---
export const HAND_SPIN_ENABLED = true;
export const HAND_SPIN_SPEED_RAD_PER_SEC = 0.15;
export const HAND_SPIN_AXIS = "y"; // 'x' | 'y' | 'z'
export const HAND_SPIN_DIRECTION = 1; // 1 horario/antihorario, -1 inverso

export const HAND_CONFIG = {
  scale: HAND_SCALE,
  position: HAND_POSITION,
  rotation: HAND_ROTATION,
  floatAmplitude: 0.08,
  floatSpeed: 1.1,
  idleRotationYAmplitude: 0.14,
  idleRotationYSpeed: 0.45,
  spinEnabled: HAND_SPIN_ENABLED,
  spinSpeed: HAND_SPIN_SPEED_RAD_PER_SEC,
  spinAxis: HAND_SPIN_AXIS,
  spinDirection: HAND_SPIN_DIRECTION,
  castShadow: true,
  receiveShadow: true,
};

export function Hand({
                       config = HAND_CONFIG,
                       scale = config.scale,
                       position = config.position,
                       rotation = config.rotation,
                       spinEnabled = config.spinEnabled ?? HAND_SPIN_ENABLED,
                       spinSpeed = config.spinSpeed ?? HAND_SPIN_SPEED_RAD_PER_SEC,
                       spinAxis = config.spinAxis ?? HAND_SPIN_AXIS,
                       spinDirection = config.spinDirection ?? HAND_SPIN_DIRECTION,
                       ...props
                     }) {
  const groupRef = useRef(null);
  const spinAngleRef = useRef(0);
  const { scene } = useGLTF(handModelUrl);
  
  const handScene = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = config.castShadow ?? true;
        obj.receiveShadow = config.receiveShadow ?? true;
        obj.frustumCulled = true;
      }
    });
    return cloned;
  }, [scene, config.castShadow, config.receiveShadow]);
  
  useEffect(() => {
    return () => {
      handScene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose?.();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m?.dispose?.());
          } else {
            obj.material?.dispose?.();
          }
        }
      });
    };
  }, [handScene]);
  
  useFrame(({ clock }, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;
    
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    
    group.position.y =
      position[1] + Math.sin(t * config.floatSpeed) * config.floatAmplitude;
    
    const baseRot = [rotation[0], rotation[1], rotation[2]];
    
    if (spinEnabled) {
      spinAngleRef.current += delta * spinSpeed * spinDirection;
      if (spinAxis === "x") {
        group.rotation.x = baseRot[0] + spinAngleRef.current;
        group.rotation.y = baseRot[1];
        group.rotation.z = baseRot[2];
      } else if (spinAxis === "z") {
        group.rotation.x = baseRot[0];
        group.rotation.y = baseRot[1];
        group.rotation.z = baseRot[2] + spinAngleRef.current;
      } else {
        group.rotation.x = baseRot[0];
        group.rotation.y = baseRot[1] + spinAngleRef.current;
        group.rotation.z = baseRot[2];
      }
    } else {
      group.rotation.x = baseRot[0];
      group.rotation.y =
        baseRot[1] +
        Math.sin(t * config.idleRotationYSpeed) * config.idleRotationYAmplitude;
      group.rotation.z = baseRot[2];
    }
  });
  
  return (
    <group
      ref={groupRef}
      name="Hand_Controller_Root"
      scale={scale}
      position={position}
      rotation={rotation}
      dispose={null}
      {...props}
    >
      <primitive object={handScene} />
    </group>
  );
}

useGLTF.preload(handModelUrl);

export default Hand;