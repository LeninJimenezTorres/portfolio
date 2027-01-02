// src/components/hand/Hand.jsx

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import handModelUrl from "../../assets/models/hand/hand.glb?url";

export const HAND_SCALE = [0.6, 0.6, 0.6];
export const HAND_POSITION = [0, -1.0, 0];
export const HAND_ROTATION = [0.12, 3.14, 0];

export const HAND_CONFIG = {
  scale: HAND_SCALE,
  position: HAND_POSITION,
  rotation: HAND_ROTATION,
  floatAmplitude: 0.08,
  floatSpeed: 1.1,
  idleRotationYAmplitude: 0.14,
  idleRotationYSpeed: 0.45,
  castShadow: true,
  receiveShadow: true,
};

export function Hand({
                       config = HAND_CONFIG,
                       scale = config.scale,
                       position = config.position,
                       rotation = config.rotation,
                       ...props
                     }) {
  const groupRef = useRef(null);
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
  
  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const t = clock.getElapsedTime();
    group.position.y =
      position[1] + Math.sin(t * config.floatSpeed) * config.floatAmplitude;
    group.rotation.y =
      rotation[1] +
      Math.sin(t * config.idleRotationYSpeed) * config.idleRotationYAmplitude;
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