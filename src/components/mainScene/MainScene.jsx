import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Build, { BUILD_CONFIG } from '../mainScene/build/Build';
import Elevator, { ELEVATOR_CONFIG } from '../mainScene/elevator/Elevator';
import PlayerController from './player/PlayerController';
import elevatorSoundUrl from '../../assets/sounds/elevatorSound.m4a';
import SnowParticles, { SNOW_PARTICLES_CONFIG } from './SnowParticles';
import { Demogorgon, DEMOGORGON_CONFIG } from './baseFloor/Demogorgon';

// --- Constantes globales de ubicación del edificio en MainScene ---
export const BUILD_IN_SCENE_SCALE = BUILD_CONFIG.scale;
export const BUILD_IN_SCENE_POSITION = BUILD_CONFIG.position;
export const BUILD_IN_SCENE_ROTATION = BUILD_CONFIG.rotation;

// --- Constantes globales de ubicación del elevador dentro de Build ---
export const ELEVATOR_IN_BUILD_POSITION = [0, -1, 0];
export const ELEVATOR_IN_BUILD_ROTATION = [0, 0, 0];
export const ELEVATOR_IN_BUILD_SCALE = 2;

// --- Constantes globales del jugador / usuario (físicas y cámara en primera persona) ---
export const PLAYER_CONFIG = {
  eyeHeight: 3.95,          // Altura de cámara sobre el suelo local de la cabina
  radius: 0.35,             // Radio de colisión contra paredes
  moveSpeed: 3.4,           // Unidades/seg con flechas
  gravity: 18.0,            // Gravedad hacia el piso de la cabina
  jumpVelocity: 4.8,        // Impulso opcional con Space
  lookSensitivity: 0.003,   // Sensibilidad de rotación con mouse
  minPitch: -Math.PI * 0.45,
  maxPitch: Math.PI * 0.45,
  minFov: 1,
  maxFov: 91,
  fovStep: 3,
  spawnLocal: [0, 0.2, 0.4], // Ligeramente elevado para caer y chocar con el suelo
  // Límites internos aproximados de la cabina en espacio local de Elevator_Root
  cabinBounds: {
    minX: -1.85,
    maxX: 1.85,
    minZ: -1.98,
    maxZ: 1.98,
    floorY: 0,
    ceilingY: 5.2,
  },
};

// --- Constantes globales de inspección (debug) ---
export const DEBUG_HELPERS_ENABLED = true;
export const DEBUG_GRID_SIZE = 40;
export const DEBUG_GRID_DIVISIONS = 40;
export const DEBUG_AXES_SIZE = 5;

// --- Constantes globales de desplazamiento vertical por piso ---
export const FLOOR_HEIGHTS = {
  0: 1.7,     // Planta baja (entrada)
  1: 19.9,    // About Me
  2: 41.1,    // Mobile Development
  3: 55.1,    // Web Development
  4: 76.8,    // Backend and Cloud Services
  5: 91.15,   // Game Development
  6: 126.9,   // AI Engineering
};

// --- Constantes globales de mapeo piso -> sección de AppContent ---
export const FLOOR_TO_STACK_ID = {
  2: 'mobile',
  3: 'web',
  4: 'backend',
  5: 'game',
  6: 'ai',
};
export const ABOUT_ME_FLOOR_INDEX = 1;

// Pisos donde debe sonar DreamOfLove-Franz-Liszt.mp3:
// 1: About Me, 2: Mobile Dev, 3: Web Dev, 4: Backend and Cloud
export const DREAM_OF_LOVE_FLOORS = new Set([1, 2, 3, 4]);

export const ELEVATOR_MOVE_SPEED_UNITS_PER_SEC = 4.2;
export const ELEVATOR_SOUND_VOLUME = 0.7;
export const FLOOR_ARRIVAL_EPSILON = 0.03;
export const INITIAL_SCENE_LOAD_PROGRESS = 100;

// --- Constantes globales de iluminación general ---
export const SCENE_AMBIENT_LIGHT = {
  color: '#d8e0ff',
  intensity: 0.14,
};

export const BASE_FLOOR_DEMOGORGON_CONFIG = {
  ...DEMOGORGON_CONFIG,
  position: [1.5, 0.6, 9.5],
  rotation: [0, 3.7, 0],
  scale: [5, 5, 5],
};

export function MainScene({
                            floorHeights = FLOOR_HEIGHTS,
                            elevatorMoveSpeed = ELEVATOR_MOVE_SPEED_UNITS_PER_SEC,
                            elevatorSoundVolume = ELEVATOR_SOUND_VOLUME,
                            arrivalEpsilon = FLOOR_ARRIVAL_EPSILON,
                            forceStart = true,
                            onOpenCredentials,
                            onSeeIntro,
                            onLoadProgress,
                            onSelectStack,
                            onToggleMusic,
                            onFloorMusicChange,
                            onFloorChange,
                            isDemogorgonAudioEnabled = false,
                          }) {
  const elevatorGroupRef = useRef(null);
  const cabinRootRef = useRef(null);
  const elevatorMoveAudioRef = useRef(null);
  const lastMusicFloorRef = useRef(null);
  
  const [currentFloor, setCurrentFloor] = useState(0);
  const [targetFloor, setTargetFloor] = useState(0);
  const [doorState, setDoorState] = useState('open'); // Planta baja abierta al iniciar
  const [isMoving, setIsMoving] = useState(false);
  const pendingFloorRef = useRef(null);
  
  useEffect(() => {
    const audio = new Audio(elevatorSoundUrl);
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = THREE.MathUtils.clamp(elevatorSoundVolume, 0, 1);
    elevatorMoveAudioRef.current = audio;
    
    return () => {
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
      elevatorMoveAudioRef.current = null;
    };
  }, [elevatorSoundVolume]);
  
  useEffect(() => {
    const audio = elevatorMoveAudioRef.current;
    if (!audio) return;
    
    const shouldPlay = forceStart && isMoving && doorState !== 'stopped';
    if (shouldPlay) {
      if (audio.paused) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    } else if (!audio.paused) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [forceStart, isMoving, doorState]);
  
  useEffect(() => {
    if (forceStart) return;
    pendingFloorRef.current = null;
    setIsMoving(false);
    const audio = elevatorMoveAudioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [forceStart]);
  
  useEffect(() => {
    if (!forceStart) return;
    onLoadProgress?.(INITIAL_SCENE_LOAD_PROGRESS);
  }, [forceStart, onLoadProgress]);
  
  useEffect(() => {
    if (isMoving) return;
    if (lastMusicFloorRef.current === currentFloor) return;
    lastMusicFloorRef.current = currentFloor;
    
    const shouldEnableMusic = DREAM_OF_LOVE_FLOORS.has(currentFloor);
    onFloorMusicChange?.(shouldEnableMusic, currentFloor);
  }, [currentFloor, isMoving, onFloorMusicChange]);
  
  useEffect(() => {
    onFloorChange?.(currentFloor, isMoving);
  }, [currentFloor, isMoving, onFloorChange]);
  
  const handleSelectFloor = useCallback(
    (floorIndex) => {
      if (floorHeights[floorIndex] === undefined) return;
      pendingFloorRef.current = floorIndex;
      setTargetFloor(floorIndex);
      
      if (doorState === 'open' || doorState === 'opening') {
        setIsMoving(false);
        setDoorState('closing');
      } else {
        setDoorState('closed');
        setIsMoving(true);
      }
    },
    [doorState, floorHeights]
  );
  
  const handleDoorStateChange = useCallback((nextState) => {
    setDoorState(nextState);
    if (nextState === 'closed' && pendingFloorRef.current !== null) {
      setIsMoving(true);
    }
  }, []);
  
  const handleOpenRequest = useCallback(() => {
    if (isMoving) return;
    if (doorState === 'closed' || doorState === 'stopped') {
      setDoorState('opening');
    }
  }, [doorState, isMoving]);
  
  const handleCloseRequest = useCallback(() => {
    if (isMoving) return;
    if (doorState === 'open' || doorState === 'opening' || doorState === 'stopped') {
      setDoorState('closing');
    }
  }, [doorState, isMoving]);
  
  const handleStopElevator = useCallback(() => {
    pendingFloorRef.current = null;
    setIsMoving(false);
    setDoorState('stopped');
  }, []);
  
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!isMoving || !elevatorGroupRef.current) return;
    
    const destY =
      ELEVATOR_IN_BUILD_POSITION[1] + (floorHeights[targetFloor] ?? 0);
    const currentY = elevatorGroupRef.current.position.y;
    const diff = destY - currentY;
    
    if (Math.abs(diff) <= arrivalEpsilon) {
      elevatorGroupRef.current.position.y = destY;
      setIsMoving(false);
      setCurrentFloor(targetFloor);
      pendingFloorRef.current = null;
      setDoorState('opening');
      
      if (targetFloor === ABOUT_ME_FLOOR_INDEX) {
        onOpenCredentials?.();
      }
      const mappedStackId = FLOOR_TO_STACK_ID[targetFloor];
      if (mappedStackId) {
        onSelectStack?.(mappedStackId);
      }
    } else {
      const step = Math.sign(diff) * Math.min(Math.abs(diff), elevatorMoveSpeed * delta);
      elevatorGroupRef.current.position.y = currentY + step;
    }
  });
  
  const isGroundFloorActive = !isMoving && currentFloor === 0;
  const isDemogorgonActive = Boolean(isDemogorgonAudioEnabled) && isGroundFloorActive;
  
  return (
    <group name="MainScene_Root" userData={{ hasSeeIntroHandler: Boolean(onSeeIntro) }}>
      {DEBUG_HELPERS_ENABLED && (
        <>
          <gridHelper args={[DEBUG_GRID_SIZE, DEBUG_GRID_DIVISIONS]} />
          <axesHelper args={[DEBUG_AXES_SIZE]} />
        </>
      )}
      
      <ambientLight
        color={SCENE_AMBIENT_LIGHT.color}
        intensity={SCENE_AMBIENT_LIGHT.intensity}
      />
      
      <Build
        scale={BUILD_IN_SCENE_SCALE}
        position={BUILD_IN_SCENE_POSITION}
        rotation={BUILD_IN_SCENE_ROTATION}
      />
      
      <Demogorgon
        config={BASE_FLOOR_DEMOGORGON_CONFIG}
        isAtBaseFloor={isDemogorgonActive}
        paused={!isDemogorgonActive}
      />
      
      <group
        ref={elevatorGroupRef}
        name="Elevator_Container"
        position={[
          ELEVATOR_IN_BUILD_POSITION[0],
          ELEVATOR_IN_BUILD_POSITION[1] + (floorHeights[currentFloor] ?? 0),
          ELEVATOR_IN_BUILD_POSITION[2],
        ]}
        rotation={ELEVATOR_IN_BUILD_ROTATION}
        scale={ELEVATOR_IN_BUILD_SCALE}
      >
        <group ref={cabinRootRef} name="Elevator_Cabin_Space">
          <Elevator
            scale={ELEVATOR_CONFIG.scale}
            position={ELEVATOR_CONFIG.position}
            rotation={ELEVATOR_CONFIG.rotation}
            doorState={doorState}
            onDoorStateChange={handleDoorStateChange}
            onSelectFloor={handleSelectFloor}
            onOpenRequest={handleOpenRequest}
            onCloseRequest={handleCloseRequest}
            onStopElevator={handleStopElevator}
            onToggleMusic={onToggleMusic}
          />
          <PlayerController cabinRef={cabinRootRef} />
          
          <SnowParticles
            enabled={isGroundFloorActive}
            position={[0, 0, 0]}
            config={{
              ...SNOW_PARTICLES_CONFIG,
              count: 5500,
              direction: [0, -0, -1],
              speedMultiplier: 1.5,
            }}
          />
        </group>
      </group>
    </group>
  );
}

export default MainScene;
