//  src/components/mainScene/player/PlayerController.jsx

import { PLAYER_CONFIG } from '../MainScene';
import { useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import jumpSoundUrl from '../../../assets/sounds/jump.wav';

export const JUMP_SOUND_VOLUME = 0.8;
export const INITIAL_FOV_OFFSET = 18; // Simula un scroll out desde el inicio

/**
 * Componente del usuario con físicas (gravedad + colisión contra paredes del elevador)
 * y cámara en primera persona (flechas para moverse, mouse/touch para mirar, scroll para zoom,
 * Q/E para ajustar la altura de los ojos en vivo).
 */
export default function PlayerController({
                                           cabinRef,
                                           config = PLAYER_CONFIG,
                                           eyeHeight = config.eyeHeight,
                                           jumpSoundVolume = JUMP_SOUND_VOLUME,
                                           initialFovOffset = INITIAL_FOV_OFFSET,
                                         }) {
  const { camera, gl } = useThree();
  const playerBodyRef = useRef(null);
  const jumpAudioRef = useRef(null);
  
  const localPosRef = useRef(new THREE.Vector3(...config.spawnLocal));
  const velocityYRef = useRef(0);
  const groundedRef = useRef(false);
  const eyeOffsetRef = useRef(0);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const draggingRef = useRef(false);
  const activePointerIdRef = useRef(null);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const keysRef = useRef({
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    Space: false,
  });
  
  const tempWorldPos = useMemo(() => new THREE.Vector3(), []);
  const tempForward = useMemo(() => new THREE.Vector3(), []);
  const tempRight = useMemo(() => new THREE.Vector3(), []);
  const tempMove = useMemo(() => new THREE.Vector3(), []);
  const tempInvMatrix = useMemo(() => new THREE.Matrix4(), []);
  
  useEffect(() => {
    const audio = new Audio(jumpSoundUrl);
    audio.preload = 'auto';
    audio.volume = THREE.MathUtils.clamp(jumpSoundVolume, 0, 1);
    jumpAudioRef.current = audio;
    
    return () => {
      audio.pause();
      audio.src = '';
      jumpAudioRef.current = null;
    };
  }, [jumpSoundVolume]);
  
  useEffect(() => {
    const nextFov = THREE.MathUtils.clamp(
      camera.fov + initialFovOffset,
      config.minFov,
      config.maxFov
    );
    if (camera.fov !== nextFov) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, config.maxFov, config.minFov, initialFovOffset]);
  
  const playJumpSound = useCallback(() => {
    const baseAudio = jumpAudioRef.current;
    if (!baseAudio) return;
    
    const shot = baseAudio.cloneNode();
    shot.volume = baseAudio.volume;
    shot.currentTime = 0;
    shot.play().catch(() => {});
  }, []);
  
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'KeyE') {
        e.preventDefault();
        eyeOffsetRef.current = THREE.MathUtils.clamp(eyeOffsetRef.current + 0.1, -1.5, 2.5);
        return;
      }
      if (e.code === 'KeyQ') {
        e.preventDefault();
        eyeOffsetRef.current = THREE.MathUtils.clamp(eyeOffsetRef.current - 0.1, -1.5, 2.5);
        return;
      }
      if (e.code in keysRef.current) {
        e.preventDefault();
        keysRef.current[e.code] = true;
      }
    };
    const onKeyUp = (e) => {
      if (e.code in keysRef.current) {
        keysRef.current[e.code] = false;
      }
    };
    
    const dom = gl.domElement;
    const prevTouchAction = dom.style.touchAction;
    dom.style.touchAction = 'none';
    
    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (draggingRef.current) return;
      
      draggingRef.current = true;
      activePointerIdRef.current = e.pointerId;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      
      try {
        dom.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignorar si el navegador no permite captura en este puntero
      }
    };
    
    const onPointerMove = (e) => {
      const isLocked = document.pointerLockElement === dom;
      if (!isLocked && (!draggingRef.current || e.pointerId !== activePointerIdRef.current)) {
        return;
      }
      
      const dx = isLocked
        ? e.movementX
        : e.clientX - lastPointerRef.current.x;
      const dy = isLocked
        ? e.movementY
        : e.clientY - lastPointerRef.current.y;
      
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      const sensitivity = e.pointerType === 'touch'
        ? config.lookSensitivity * 1.35
        : config.lookSensitivity;
      
      yawRef.current -= dx * sensitivity;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current - dy * sensitivity,
        config.minPitch,
        config.maxPitch
      );
    };
    
    const releasePointer = (e) => {
      if (e && activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) {
        return;
      }
      if (e && activePointerIdRef.current !== null) {
        try {
          dom.releasePointerCapture?.(activePointerIdRef.current);
        } catch {
          // Ignorar si ya no tenía captura
        }
      }
      draggingRef.current = false;
      activePointerIdRef.current = null;
    };
    
    const onWheel = (e) => {
      e.preventDefault();
      const dir = Math.sign(e.deltaY);
      camera.fov = THREE.MathUtils.clamp(
        camera.fov + dir * config.fovStep,
        config.minFov,
        config.maxFov
      );
      camera.updateProjectionMatrix();
    };
    
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('wheel', onWheel, { passive: false });
    
    return () => {
      dom.style.touchAction = prevTouchAction;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', releasePointer);
      window.removeEventListener('pointercancel', releasePointer);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [camera, gl, config]);
  
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const cabin = cabinRef.current;
    if (!cabin) return;
    
    cabin.updateWorldMatrix(true, false);
    
    // Movimiento horizontal con flechas en el plano XZ relativo al yaw del usuario
    const forwardInput = (keysRef.current.ArrowUp ? 1 : 0) - (keysRef.current.ArrowDown ? 1 : 0);
    const strafeInput = (keysRef.current.ArrowRight ? 1 : 0) - (keysRef.current.ArrowLeft ? 1 : 0);
    
    tempForward.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
    tempRight.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));
    
    tempMove
      .set(0, 0, 0)
      .addScaledVector(tempForward, forwardInput)
      .addScaledVector(tempRight, strafeInput);
    
    if (tempMove.lengthSq() > 0) {
      tempMove.normalize().multiplyScalar(config.moveSpeed * delta);
    }
    
    // Convertir posición actual a espacio local de la cabina para colisiones
    tempWorldPos.copy(localPosRef.current);
    cabin.localToWorld(tempWorldPos);
    tempWorldPos.add(tempMove);
    
    tempInvMatrix.copy(cabin.matrixWorld).invert();
    tempWorldPos.applyMatrix4(tempInvMatrix);
    
    // Salto si está apoyado en el suelo
    if (keysRef.current.Space && groundedRef.current) {
      velocityYRef.current = config.jumpVelocity;
      groundedRef.current = false;
      playJumpSound();
    }
    
    // Gravedad y choque contra suelo/techo de la cabina
    velocityYRef.current -= config.gravity * delta;
    tempWorldPos.y += velocityYRef.current * delta;
    
    const { minX, maxX, minZ, maxZ, floorY, ceilingY } = config.cabinBounds;
    const r = config.radius;
    const effectiveEyeHeight = Math.max(0.4, eyeHeight + eyeOffsetRef.current);
    
    tempWorldPos.x = THREE.MathUtils.clamp(tempWorldPos.x, minX + r, maxX - r);
    tempWorldPos.z = THREE.MathUtils.clamp(tempWorldPos.z, minZ + r, maxZ - r);
    
    if (tempWorldPos.y <= floorY) {
      tempWorldPos.y = floorY;
      velocityYRef.current = 0;
      groundedRef.current = true;
    } else {
      groundedRef.current = false;
    }
    
    if (tempWorldPos.y + effectiveEyeHeight >= ceilingY) {
      tempWorldPos.y = ceilingY - effectiveEyeHeight;
      if (velocityYRef.current > 0) velocityYRef.current = 0;
    }
    
    localPosRef.current.copy(tempWorldPos);
    
    // Actualizar cuerpo 3D del usuario y cámara en sus ojos
    if (playerBodyRef.current) {
      playerBodyRef.current.position.copy(localPosRef.current);
      playerBodyRef.current.rotation.set(0, yawRef.current, 0);
    }
    
    tempWorldPos.set(
      localPosRef.current.x,
      localPosRef.current.y + effectiveEyeHeight,
      localPosRef.current.z
    );
    cabin.localToWorld(tempWorldPos);
    
    camera.position.copy(tempWorldPos);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yawRef.current + cabin.rotation.y;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;
  });
  
  return (
    <mesh
      ref={playerBodyRef}
      name="Player_Body"
      position={config.spawnLocal}
      visible={false}
    >
      <capsuleGeometry args={[config.radius, 1.1, 4, 8]} />
      <meshBasicMaterial wireframe />
    </mesh>
  );
}
