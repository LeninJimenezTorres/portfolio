import React, { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import buildModel from '../../assets/models/build/build.glb?url';

// --- Constantes globales de transformación del edificio ---
export const BUILD_SCALE = 1.2;
export const BUILD_POSITION = [-4, 0, 2.5];
export const BUILD_ROTATION = [0, Math.PI * 0.578, 0]; // En radianes: [x, y, z]
export const BUILD_CAST_SHADOW = true;
export const BUILD_RECEIVE_SHADOW = true;

export const BUILD_CONFIG = {
  scale: BUILD_SCALE,
  position: BUILD_POSITION,
  rotation: BUILD_ROTATION,
  castShadow: BUILD_CAST_SHADOW,
  receiveShadow: BUILD_RECEIVE_SHADOW,
};

export function Build({
                        scale = BUILD_CONFIG.scale,
                        position = BUILD_CONFIG.position,
                        rotation = BUILD_CONFIG.rotation,
                        castShadow = BUILD_CONFIG.castShadow,
                        receiveShadow = BUILD_CONFIG.receiveShadow,
                        ...props
                      }) {
  const { scene } = useGLTF(buildModel);
  
  const buildScene = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
      }
    });
    return cloned;
  }, [scene, castShadow, receiveShadow]);
  
  useEffect(() => {
    return () => {
      buildScene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose?.();
        }
      });
    };
  }, [buildScene]);
  
  return (
    <group
      name="Build_Root"
      scale={scale}
      position={position}
      rotation={rotation}
      dispose={null}
      {...props}
    >
      <primitive object={buildScene} />
    </group>
  );
}

useGLTF.preload(buildModel);

export default Build;