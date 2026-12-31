import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Build, { BUILD_CONFIG } from '../build/Build';
import Elevator, { ELEVATOR_CONFIG } from '../elevator/Elevator';
import PlayerController from '../player/PlayerController';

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
  eyeHeight: 3.95,
  radius: 0.35,
  moveSpeed: 3.4,
  gravity: 18.0,
  jumpVelocity: 4.8,
  lookSensitivity: 0.003,
  minPitch: -Math.PI * 0.45,
  maxPitch: Math.PI * 0.45,
  minFov: 1,
  maxFov: 91,
  fovStep: 3,
  spawnLocal: [0, 0.2, 0.4],
  cabinBounds: {
    minX: -0.85,
    maxX: 0.85,
    minZ: -0.98,
    maxZ: 1.0,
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

export const ELEVATOR_MOVE_SPEED_UNITS_PER_SEC = 4.2;
export const FLOOR_ARRIVAL_EPSILON = 0.03;
export const FLOOR_ARRIVAL_DELAY_MS = 0;
export const INITIAL_SCENE_LOAD_PROGRESS = 100;

// --- Constantes globales de iluminación general y por piso ---
export const SCENE_AMBIENT_LIGHT = {
  color: '#d8e0ff',
  intensity: 0.14,
};

export const FLOOR_SPOT_CAST_SHADOW = false;

export const FLOOR_SPOT_DEFAULTS = {
  angle: 0.68,
  penumbra: 0.65,
  distance: 14,
  decay: 1.6,
  scale: [1, 1, 1],
  rotation: [-Math.PI / 2, 0, 0],
};

export const FLOOR_FILL_LIGHT_DEFAULTS = {
  distance: 12,
  decay: 1.8,
};

export const FLOOR_LIGHTS_CONFIG = [
  {
    floor: 0,
    color: '#00f0ff',
    intensity: 0,
    fillColor: '#0088aa',
    fillIntensity: 0,
    y: 3.1,
    spotOffsets: [
      [-3.5, 0, -1.5],
      [3.5, 0, -1.5],
      [0, 0, -4.2],
    ],
    fillPosition: [0, 1.8, -2.5],
    spotRotations: [FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation],
    spotScales: [FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale],
  },
  {
    floor: 1,
    color: '#ff2a85',
    intensity: 0,
    fillColor: '#991144',
    fillIntensity: 0,
    y: 26.7,
    spotOffsets: [
      [-3.5, 0, -1.5],
      [3.5, 0, -1.5],
      [0, 0, -4.2],
    ],
    fillPosition: [0, 5.4, -2.5],
    spotRotations: [FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation],
    spotScales: [FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale],
  },
  {
    floor: 2,
    color: '#00ff88',
    intensity: 0,
    fillColor: '#008844',
    fillIntensity: 0,
    y: 10.3,
    spotOffsets: [
      [-3.5, 0, -1.5],
      [3.5, 0, -1.5],
      [0, 0, -4.2],
    ],
    fillPosition: [0, 9.0, -2.5],
    spotRotations: [FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation],
    spotScales: [FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale],
  },
  {
    floor: 3,
    color: '#ffe600',
    intensity: 0,
    fillColor: '#998800',
    fillIntensity: 0,
    y: 13.9,
    spotOffsets: [
      [-3.5, 0, -1.5],
      [3.5, 0, -1.5],
      [0, 0, -4.2],
    ],
    fillPosition: [0, 12.6, -2.5],
    spotRotations: [FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation],
    spotScales: [FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale],
  },
  {
    floor: 4,
    color: '#a855f7',
    intensity: 0,
    fillColor: '#581c87',
    fillIntensity: 0,
    y: 17.5,
    spotOffsets: [
      [-3.5, 0, -1.5],
      [3.5, 0, -1.5],
      [0, 0, -4.2],
    ],
    fillPosition: [0, 16.2, -2.5],
    spotRotations: [FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation],
    spotScales: [FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale],
  },
  {
    floor: 5,
    color: '#ff5e00',
    intensity: 0,
    fillColor: '#993300',
    fillIntensity: 0,
    y: 21.1,
    spotOffsets: [
      [-3.5, 0, -1.5],
      [3.5, 0, -1.5],
      [0, 0, -4.2],
    ],
    fillPosition: [0, 19.8, -2.5],
    spotRotations: [FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation],
    spotScales: [FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale],
  },
  {
    floor: 6,
    color: '#38bdf8',
    intensity: 0,
    fillColor: '#0369a1',
    fillIntensity: 0,
    y: 24.7,
    spotOffsets: [
      [-3.5, 0, -1.5],
      [3.5, 0, -1.5],
      [0, 0, -4.2],
    ],
    fillPosition: [0, 23.4, -2.5],
    spotRotations: [FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation, FLOOR_SPOT_DEFAULTS.rotation],
    spotScales: [FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale, FLOOR_SPOT_DEFAULTS.scale],
  },
];

function FloorLightingRig({ config }) {
  const targetRefs = useRef([]);
  
  const targets = useMemo(
    () => config.spotOffsets.map(() => new THREE.Object3D()),
    [config.spotOffsets]
  );
  
  useEffect(() => {
    targets.forEach((obj, idx) => {
      const [ox, , oz] = config.spotOffsets[idx];
      obj.position.set(ox, config.y - FLOOR_HEIGHTS[1], oz);
    });
  }, [targets, config.spotOffsets, config.y]);
  
  return (
    <group name={`Floor_Lights_${config.floor}`}>
      <pointLight
        color={config.fillColor}
        intensity={config.fillIntensity}
        position={config.fillPosition}
        distance={FLOOR_FILL_LIGHT_DEFAULTS.distance}
        decay={FLOOR_FILL_LIGHT_DEFAULTS.decay}
      />
      
      {config.spotOffsets.map(([ox, oy, oz], idx) => (
        <React.Fragment key={idx}>
          <primitive
            ref={(el) => {
              targetRefs.current[idx] = el;
            }}
            object={targets[idx]}
          />
          <spotLight
            color={config.color}
            intensity={config.intensity}
            position={[ox, config.y + oy, oz]}
            rotation={config.spotRotations[idx]}
            scale={config.spotScales[idx]}
            angle={FLOOR_SPOT_DEFAULTS.angle}
            penumbra={FLOOR_SPOT_DEFAULTS.penumbra}
            distance={FLOOR_SPOT_DEFAULTS.distance}
            decay={FLOOR_SPOT_DEFAULTS.decay}
            target={targets[idx]}
            castShadow={FLOOR_SPOT_CAST_SHADOW}
          />
        </React.Fragment>
      ))}
    </group>
  );
}

export function MainScene({
                            floorHeights = FLOOR_HEIGHTS,
                            floorLightsConfig = FLOOR_LIGHTS_CONFIG,
                            elevatorMoveSpeed = ELEVATOR_MOVE_SPEED_UNITS_PER_SEC,
                            arrivalEpsilon = FLOOR_ARRIVAL_EPSILON,
                            arrivalDelayMs = FLOOR_ARRIVAL_DELAY_MS,
                            forceStart = true,
                            onOpenCredentials,
                            onSeeIntro,
                            onLoadProgress,
                            onSelectStack,
                          }) {
  const elevatorGroupRef = useRef(null);
  const cabinRootRef = useRef(null);
  const pendingFloorRef = useRef(null);
  const arrivalTimerRef = useRef(null);
  
  const [currentFloor, setCurrentFloor] = useState(0);
  const [targetFloor, setTargetFloor] = useState(0);
  const [doorState, setDoorState] = useState('open');
  const [isMoving, setIsMoving] = useState(false);
  
  const clearArrivalTimer = useCallback(() => {
    if (arrivalTimerRef.current !== null) {
      window.clearTimeout(arrivalTimerRef.current);
      arrivalTimerRef.current = null;
    }
  }, []);
  
  useEffect(() => {
    if (!forceStart) return;
    onLoadProgress?.(INITIAL_SCENE_LOAD_PROGRESS);
  }, [forceStart, onLoadProgress]);
  
  useEffect(() => () => clearArrivalTimer(), [clearArrivalTimer]);
  
  const handleSelectFloor = useCallback(
    (floorIndex) => {
      if (floorHeights[floorIndex] === undefined) return;
      clearArrivalTimer();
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
    [clearArrivalTimer, doorState, floorHeights]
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
    clearArrivalTimer();
    pendingFloorRef.current = null;
    setIsMoving(false);
    setDoorState('stopped');
  }, [clearArrivalTimer]);
  
  const triggerFloorView = useCallback(
    (arrivedFloor) => {
      if (arrivedFloor === ABOUT_ME_FLOOR_INDEX) {
        onOpenCredentials?.();
      }
      const mappedStackId = FLOOR_TO_STACK_ID[arrivedFloor];
      if (mappedStackId) {
        onSelectStack?.(mappedStackId);
      }
    },
    [onOpenCredentials, onSelectStack]
  );
  
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!isMoving || !elevatorGroupRef.current) return;
    
    const destY = ELEVATOR_IN_BUILD_POSITION[1] + (floorHeights[targetFloor] ?? 0);
    const currentY = elevatorGroupRef.current.position.y;
    const diff = destY - currentY;
    
    if (Math.abs(diff) <= arrivalEpsilon) {
      elevatorGroupRef.current.position.y = destY;
      setIsMoving(false);
      setCurrentFloor(targetFloor);
      pendingFloorRef.current = null;
      setDoorState('opening');
      
      if (arrivalDelayMs > 0) {
        clearArrivalTimer();
        arrivalTimerRef.current = window.setTimeout(() => {
          arrivalTimerRef.current = null;
          triggerFloorView(targetFloor);
        }, arrivalDelayMs);
      } else {
        triggerFloorView(targetFloor);
      }
    } else {
      const step = Math.sign(diff) * Math.min(Math.abs(diff), elevatorMoveSpeed * delta);
      elevatorGroupRef.current.position.y = currentY + step;
    }
  });
  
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
      
      {floorLightsConfig.map((cfg) => (
        <FloorLightingRig key={cfg.floor} config={cfg} />
      ))}
      
      <Build
        scale={BUILD_IN_SCENE_SCALE}
        position={BUILD_IN_SCENE_POSITION}
        rotation={BUILD_IN_SCENE_ROTATION}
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
          />
          <PlayerController cabinRef={cabinRootRef} />
        </group>
      </group>
    </group>
  );
}

export default MainScene;