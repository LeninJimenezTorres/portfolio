import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import elevatorModel from '../../../assets/models/elevator/elevator.glb?url';
import pushSoundUrl from '../../../assets/sounds/pushSound.wav?url';
import elevatorDoorsSoundUrl from '../../../assets/sounds/elevatorDoors.m4a';

// --- Constantes globales de geometría y puertas ---
export const ELEVATOR_SCALE = 3;
export const ELEVATOR_POSITION = [0, 0, 0];
export const ELEVATOR_ROTATION = [0, 0.25, 0];
export const ELEVATOR_WIDTH_METERS = 2;
export const DOOR_MAX_TRAVEL_METERS = ELEVATOR_WIDTH_METERS / 2; // 1m por hoja
export const DOOR_SPEED_UNITS_PER_SEC = 1.6;
export const DOOR_SNAP_EPSILON = 0.005;
export const DOOR_SOUND_VOLUME = 0.8;
export const ELEVATOR_CAST_SHADOW = true;
export const ELEVATOR_RECEIVE_SHADOW = true;

// --- Constantes globales de animación y sonido de botones de piso ---
export const BUTTON_PRESS_TRAVEL_UNITS = 0.035; // Qué tanto se hunde y vuelve a salir
export const BUTTON_PRESS_SPEED_UNITS_PER_SEC = 0.45;
export const BUTTON_PRESS_SNAP_EPSILON = 0.001;
export const BUTTON_PRESS_SOUND_VOLUME = 0.8;

// --- Constantes internas de luz blanca de cabina (no exportadas) ---
const CABIN_LIGHT_COLOR = '#ffffff';
const CABIN_LIGHT_INTENSITY = 2.0;
const CABIN_LIGHT_DISTANCE = 70;
const CABIN_LIGHT_DECAY = 0.2;
const CABIN_LIGHT_POSITION = [0, 1.85, 0];
const CABIN_FILL_AMBIENT_INTENSITY = 0.55;
const CABIN_FILL_AMBIENT_COLOR = '#ffffff';

// --- Nombres exactos de nodos en elevator.glb ---
export const ELEVATOR_NODES = {
  leftDoor: 'Left_Door',
  rightDoor: 'Right_Door',
  buttons: {
    groundFloor: 'Button_GroundFloor',
    me: 'Button_Me',
    mobile: 'Button_Mobile',
    web: 'Button_Web',
    backend: 'Button_Backend',
    game: 'Button_Game',
    ai: 'Button_Ai',
    open: 'Button_Open',
    close: 'Button_Close',
    stop: 'Button_Stop',
    sound: 'Button_Sound',
  },
};

export const FLOOR_BUTTON_TO_INDEX = {
  [ELEVATOR_NODES.buttons.groundFloor]: 0,
  [ELEVATOR_NODES.buttons.me]: 1,
  [ELEVATOR_NODES.buttons.mobile]: 2,
  [ELEVATOR_NODES.buttons.web]: 3,
  [ELEVATOR_NODES.buttons.backend]: 4,
  [ELEVATOR_NODES.buttons.game]: 5,
  [ELEVATOR_NODES.buttons.ai]: 6,
};

const CABIN_LIGHT_CONFIG = {
  color: CABIN_LIGHT_COLOR,
  intensity: CABIN_LIGHT_INTENSITY,
  distance: CABIN_LIGHT_DISTANCE,
  decay: CABIN_LIGHT_DECAY,
  position: CABIN_LIGHT_POSITION,
};

const CABIN_AMBIENT_CONFIG = {
  color: CABIN_FILL_AMBIENT_COLOR,
  intensity: CABIN_FILL_AMBIENT_INTENSITY,
};

export const ELEVATOR_CONFIG = {
  scale: ELEVATOR_SCALE,
  position: ELEVATOR_POSITION,
  rotation: ELEVATOR_ROTATION,
  doorTravel: DOOR_MAX_TRAVEL_METERS,
  doorSpeed: DOOR_SPEED_UNITS_PER_SEC,
  doorEpsilon: DOOR_SNAP_EPSILON,
  doorSoundVolume: DOOR_SOUND_VOLUME,
  buttonPressTravel: BUTTON_PRESS_TRAVEL_UNITS,
  buttonPressSpeed: BUTTON_PRESS_SPEED_UNITS_PER_SEC,
  buttonPressEpsilon: BUTTON_PRESS_SNAP_EPSILON,
  buttonSoundVolume: BUTTON_PRESS_SOUND_VOLUME,
  cabinLight: CABIN_LIGHT_CONFIG,
  cabinAmbient: CABIN_AMBIENT_CONFIG,
};

export function Elevator({
                           scale = ELEVATOR_CONFIG.scale,
                           position = ELEVATOR_CONFIG.position,
                           rotation = ELEVATOR_CONFIG.rotation,
                           doorTravel = ELEVATOR_CONFIG.doorTravel,
                           doorSpeed = ELEVATOR_CONFIG.doorSpeed,
                           doorEpsilon = ELEVATOR_CONFIG.doorEpsilon,
                           doorSoundVolume = ELEVATOR_CONFIG.doorSoundVolume,
                           buttonPressTravel = ELEVATOR_CONFIG.buttonPressTravel,
                           buttonPressSpeed = ELEVATOR_CONFIG.buttonPressSpeed,
                           buttonPressEpsilon = ELEVATOR_CONFIG.buttonPressEpsilon,
                           buttonSoundVolume = ELEVATOR_CONFIG.buttonSoundVolume,
                           cabinLight = CABIN_LIGHT_CONFIG,
                           cabinAmbient = CABIN_AMBIENT_CONFIG,
                           doorState = 'closed', // 'closed' | 'closing' | 'opening' | 'open' | 'stopped'
                           onDoorStateChange,
                           onSelectFloor,
                           onStopElevator,
                           onOpenRequest,
                           onCloseRequest,
                           onToggleMusic,
                           ...props
                         }) {
  const { scene } = useGLTF(elevatorModel);
  const elevatorScene = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = ELEVATOR_CAST_SHADOW;
        obj.receiveShadow = ELEVATOR_RECEIVE_SHADOW;
        obj.frustumCulled = true;
      }
    });
    return cloned;
  }, [scene]);
  
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const leftClosedXRef = useRef(0);
  const rightClosedXRef = useRef(0);
  const currentTravelRef = useRef(0); // 0 = cerradas, doorTravel = abiertas
  const notifiedStateRef = useRef(null);
  const pushAudioRef = useRef(null);
  const doorAudioRef = useRef(null);
  const activeDoorShotsRef = useRef(new Set());
  const prevDoorStateRef = useRef(doorState);
  
  // Estado de animación solo para botones de cambio de piso
  const floorButtonsRef = useRef(new Map());
  const buttonAnimStateRef = useRef(new Map());
  
  useEffect(() => {
    const audio = new Audio(pushSoundUrl);
    audio.preload = 'auto';
    audio.volume = THREE.MathUtils.clamp(buttonSoundVolume, 0, 1);
    pushAudioRef.current = audio;
    
    return () => {
      audio.pause();
      audio.src = '';
      pushAudioRef.current = null;
    };
  }, [buttonSoundVolume]);
  
  useEffect(() => {
    const audio = new Audio(elevatorDoorsSoundUrl);
    audio.preload = 'auto';
    audio.volume = THREE.MathUtils.clamp(doorSoundVolume, 0, 1);
    doorAudioRef.current = audio;
    
    return () => {
      activeDoorShotsRef.current.forEach((shot) => {
        shot.pause();
        shot.src = '';
      });
      activeDoorShotsRef.current.clear();
      audio.pause();
      audio.src = '';
      doorAudioRef.current = null;
    };
  }, [doorSoundVolume]);
  
  const playPushSound = useCallback(() => {
    const baseAudio = pushAudioRef.current;
    if (!baseAudio) return;
    
    const shot = baseAudio.cloneNode();
    shot.volume = baseAudio.volume;
    shot.currentTime = 0;
    shot.play().catch(() => {});
  }, []);
  
  const stopDoorSounds = useCallback(() => {
    activeDoorShotsRef.current.forEach((shot) => {
      shot.pause();
      shot.currentTime = 0;
    });
    activeDoorShotsRef.current.clear();
  }, []);
  
  const playDoorSound = useCallback(() => {
    const baseAudio = doorAudioRef.current;
    if (!baseAudio) return;
    
    const shot = baseAudio.cloneNode();
    shot.volume = baseAudio.volume;
    shot.currentTime = 0;
    activeDoorShotsRef.current.add(shot);
    
    const cleanup = () => {
      activeDoorShotsRef.current.delete(shot);
    };
    shot.addEventListener('ended', cleanup, { once: true });
    shot.addEventListener('error', cleanup, { once: true });
    
    shot.play().catch(cleanup);
  }, []);
  
  useEffect(() => {
    const prevState = prevDoorStateRef.current;
    prevDoorStateRef.current = doorState;
    
    if (doorState === 'stopped') {
      stopDoorSounds();
      return;
    }
    
    if (
      prevState !== doorState &&
      (doorState === 'opening' || doorState === 'closing')
    ) {
      playDoorSound();
    }
  }, [doorState, playDoorSound, stopDoorSounds]);
  
  useEffect(() => {
    leftDoorRef.current = null;
    rightDoorRef.current = null;
    floorButtonsRef.current.clear();
    buttonAnimStateRef.current.clear();
    
    const floorButtonNames = new Set(Object.keys(FLOOR_BUTTON_TO_INDEX));
    
    elevatorScene.traverse((obj) => {
      if (obj.name === ELEVATOR_NODES.leftDoor) {
        leftDoorRef.current = obj;
        leftClosedXRef.current = obj.position.x;
      }
      if (obj.name === ELEVATOR_NODES.rightDoor) {
        rightDoorRef.current = obj;
        rightClosedXRef.current = obj.position.x;
      }
      if (floorButtonNames.has(obj.name)) {
        floorButtonsRef.current.set(obj.name, obj);
        buttonAnimStateRef.current.set(obj.name, {
          baseX: obj.position.x,
          currentDepth: 0,
          phase: 'idle', // 'idle' | 'pressing' | 'releasing'
        });
      }
    });
  }, [elevatorScene]);
  
  useEffect(() => {
    notifiedStateRef.current = null;
  }, [doorState]);
  
  const triggerFloorButtonPress = (buttonName) => {
    const state = buttonAnimStateRef.current.get(buttonName);
    if (!state) return;
    state.phase = 'pressing';
  };
  
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    
    // 1. Animación toggle (hundir -> volver) de botones de piso
    buttonAnimStateRef.current.forEach((state, buttonName) => {
      if (state.phase === 'idle') return;
      
      const obj = floorButtonsRef.current.get(buttonName);
      if (!obj) {
        state.phase = 'idle';
        return;
      }
      
      const targetDepth = state.phase === 'pressing' ? buttonPressTravel : 0;
      const diff = targetDepth - state.currentDepth;
      
      if (Math.abs(diff) <= buttonPressEpsilon) {
        state.currentDepth = targetDepth;
        state.phase = state.phase === 'pressing' ? 'releasing' : 'idle';
      } else {
        const step = Math.sign(diff) * Math.min(Math.abs(diff), buttonPressSpeed * delta);
        state.currentDepth = THREE.MathUtils.clamp(
          state.currentDepth + step,
          0,
          buttonPressTravel
        );
      }
      
      obj.position.x = state.baseX - state.currentDepth;
    });
    
    // 2. Animación de puertas del elevador
    if (doorState === 'stopped') return;
    
    let targetTravel = currentTravelRef.current;
    if (doorState === 'opening' || doorState === 'open') {
      targetTravel = 0;
    } else if (doorState === 'closing' || doorState === 'closed') {
      targetTravel = doorTravel;
    }
    
    const diff = targetTravel - currentTravelRef.current;
    if (Math.abs(diff) <= doorEpsilon) {
      currentTravelRef.current = targetTravel;
      if (doorState === 'opening' && notifiedStateRef.current !== 'open') {
        notifiedStateRef.current = 'open';
        onDoorStateChange?.('open');
      }
      if (doorState === 'closing' && notifiedStateRef.current !== 'closed') {
        notifiedStateRef.current = 'closed';
        onDoorStateChange?.('closed');
      }
    } else {
      const step = Math.sign(diff) * Math.min(Math.abs(diff), doorSpeed * delta);
      currentTravelRef.current = THREE.MathUtils.clamp(
        currentTravelRef.current + step,
        0,
        doorTravel
      );
    }
    
    const travel = currentTravelRef.current;
    if (leftDoorRef.current) {
      leftDoorRef.current.position.x = leftClosedXRef.current - travel;
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = rightClosedXRef.current + travel;
    }
  });
  
  const handlePointerDown = (event) => {
    event.stopPropagation();
    let current = event.object;
    let matchedName = null;
    
    while (current) {
      if (Object.values(ELEVATOR_NODES.buttons).includes(current.name)) {
        matchedName = current.name;
        break;
      }
      current = current.parent;
    }
    
    if (!matchedName) return;
    
    if (matchedName === ELEVATOR_NODES.buttons.sound) {
      playPushSound();
      onToggleMusic?.();
      return;
    }
    if (matchedName === ELEVATOR_NODES.buttons.open) {
      playPushSound();
      onCloseRequest?.();
      return;
    }
    if (matchedName === ELEVATOR_NODES.buttons.close) {
      playPushSound();
      onOpenRequest?.();
      return;
    }
    if (matchedName === ELEVATOR_NODES.buttons.stop) {
      playPushSound();
      onStopElevator?.();
      return;
    }
    
    const floorIndex = FLOOR_BUTTON_TO_INDEX[matchedName];
    if (floorIndex !== undefined) {
      playPushSound();
      triggerFloorButtonPress(matchedName);
      onSelectFloor?.(floorIndex);
    }
  };
  
  return (
    <group
      name="Elevator_Root"
      scale={scale}
      position={position}
      rotation={rotation}
      dispose={null}
      onPointerDown={handlePointerDown}
      {...props}
    >
      <ambientLight color={cabinAmbient.color} intensity={cabinAmbient.intensity} />
      <pointLight
        name="Cabin_Interior_Light"
        color={cabinLight.color}
        intensity={cabinLight.intensity}
        distance={cabinLight.distance}
        decay={cabinLight.decay}
        position={cabinLight.position}
        castShadow
      />
      <primitive object={elevatorScene} />
    </group>
  );
}

useGLTF.preload(elevatorModel);

export default Elevator;
