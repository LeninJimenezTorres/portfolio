import React, { useEffect, useMemo, useRef } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import demogorgonModelUrl from '../../../assets/models/demogorgon.glb?url';
import demogorgonSoundUrl from '../../../assets/sounds/demogorgonSound.m4a';

export const DEMOGORGON_MODEL_URL = demogorgonModelUrl;
export const DEMOGORGON_SOUND_URL = demogorgonSoundUrl;
export const DEMOGORGON_SOUND_VOLUME = 0.65;
export const DEMOGORGON_SOUND_LOOP = true;

export const DEMOGORGON_ANIMATIONS = {
  stun: 'demogorgon_ref_demogorgon_head1_skeleton|Stun',
};

// --- Constantes globales de ubicación, orientación y animación en planta baja ---
export const DEMOGORGON_CONFIG = {
  position: [0, 0, -4.5],
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
  initialAnimation: DEMOGORGON_ANIMATIONS.stun,
  timeScale: 0.5,
  loopMode: THREE.LoopRepeat,
  crossFadeDuration: 0.25,
  castShadow: false,
  receiveShadow: false,
  soundVolume: DEMOGORGON_SOUND_VOLUME,
  soundLoop: DEMOGORGON_SOUND_LOOP,
};

function resolveClipName(names, requestedName) {
  if (!Array.isArray(names) || names.length === 0) return null;
  if (requestedName && names.includes(requestedName)) return requestedName;
  
  if (requestedName) {
    const lowerRequested = requestedName.toLowerCase();
    const partialMatch = names.find((n) => n.toLowerCase().includes(lowerRequested));
    if (partialMatch) return partialMatch;
  }
  
  const stunMatch = names.find((n) => n.toLowerCase().includes('stun'));
  return stunMatch ?? names[0];
}

export function Demogorgon({
                             config = DEMOGORGON_CONFIG,
                             position,
                             rotation,
                             scale,
                             animationName,
                             timeScale,
                             paused = false,
                             isAtBaseFloor = true,
                             soundVolume,
                             soundLoop,
                             onAnimationsLoaded,
                           }) {
  const groupRef = useRef(null);
  const currentActionRef = useRef(null);
  const soundAudioRef = useRef(null);
  
  const resolvedPosition = position ?? config.position;
  const resolvedRotation = rotation ?? config.rotation;
  const resolvedScale = scale ?? config.scale;
  const requestedAnim = animationName ?? config.initialAnimation;
  const resolvedTimeScale = timeScale ?? config.timeScale;
  const loopMode = config.loopMode ?? THREE.LoopRepeat;
  const crossFadeDuration = config.crossFadeDuration ?? 0.25;
  const resolvedVolume = THREE.MathUtils.clamp(
    soundVolume ?? config.soundVolume ?? DEMOGORGON_SOUND_VOLUME,
    0,
    1
  );
  const resolvedLoop = soundLoop ?? config.soundLoop ?? DEMOGORGON_SOUND_LOOP;
  
  const { scene, animations } = useGLTF(DEMOGORGON_MODEL_URL);
  const { actions, names } = useAnimations(animations, groupRef);
  
  useEffect(() => {
    const audio = new Audio(DEMOGORGON_SOUND_URL);
    audio.preload = 'auto';
    audio.loop = Boolean(resolvedLoop);
    audio.volume = resolvedVolume;
    soundAudioRef.current = audio;
    
    return () => {
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
      soundAudioRef.current = null;
    };
  }, [resolvedLoop, resolvedVolume]);
  
  useEffect(() => {
    const audio = soundAudioRef.current;
    if (!audio) return;
    
    const syncAudio = () => {
      const isHidden = typeof document !== 'undefined' && document.hidden;
      const shouldPlay = Boolean(isAtBaseFloor) && !paused && !isHidden;
      if (shouldPlay) {
        if (audio.paused) {
          audio.play().catch(() => {});
        }
      } else if (!audio.paused) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
    
    syncAudio();
    if (typeof document === 'undefined') return undefined;
    document.addEventListener('visibilitychange', syncAudio);
    return () => {
      document.removeEventListener('visibilitychange', syncAudio);
    };
  }, [isAtBaseFloor, paused]);
  
  useEffect(() => {
    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = Boolean(config.castShadow);
        obj.receiveShadow = Boolean(config.receiveShadow);
        obj.frustumCulled = true;
      }
    });
  }, [scene, config.castShadow, config.receiveShadow]);
  
  useEffect(() => {
    if (typeof onAnimationsLoaded === 'function') {
      onAnimationsLoaded(names);
    }
  }, [names, onAnimationsLoaded]);
  
  useEffect(() => {
    const targetName = resolveClipName(names, requestedAnim);
    if (!targetName || !actions?.[targetName]) return undefined;
    
    const nextAction = actions[targetName];
    const prevAction = currentActionRef.current;
    
    nextAction.enabled = true;
    nextAction.setLoop(loopMode, Infinity);
    nextAction.clampWhenFinished = loopMode === THREE.LoopOnce;
    nextAction.timeScale = resolvedTimeScale;
    nextAction.paused = paused;
    
    if (prevAction && prevAction !== nextAction) {
      nextAction.reset();
      nextAction.play();
      prevAction.crossFadeTo(nextAction, crossFadeDuration, false);
    } else if (!nextAction.isRunning()) {
      nextAction.reset();
      nextAction.play();
    }
    
    currentActionRef.current = nextAction;
    
    return () => {
      nextAction.stop();
    };
  }, [actions, names, requestedAnim, resolvedTimeScale, paused, loopMode, crossFadeDuration]);
  
  const memoizedScene = useMemo(() => scene, [scene]);
  
  return (
    <group
      ref={groupRef}
      name="BaseFloor_Demogorgon"
      position={resolvedPosition}
      rotation={resolvedRotation}
      scale={resolvedScale}
      dispose={null}
    >
      <primitive object={memoizedScene} />
    </group>
  );
}

useGLTF.preload(DEMOGORGON_MODEL_URL);
