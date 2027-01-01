import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Build, { BUILD_CONFIG } from '../mainScene/build/Build';
import Elevator, { ELEVATOR_CONFIG } from '../mainScene/elevator/Elevator';
import PlayerController from './player/PlayerController';
import elevatorSoundUrl from '../../assets/sounds/elevatorSound.m4a';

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
export const ELEVATOR_SOUND_VOLUME = 0.7;
export const FLOOR_ARRIVAL_EPSILON = 0.03;
export const INITIAL_SCENE_LOAD_PROGRESS = 100;

// --- Configuración de ondas irregulares multicolores por piso ---
export const WAVE_CYCLE_SPEED = 0.42;       // Velocidad del ciclo infinito de ondas
export const WAVE_MAX_RADIUS = 2.8;         // Radio máximo (mayor que la pantalla para que salga por completo)
export const WAVE_MOUSE_RADIUS = 0.28;      // Radio alrededor del mouse donde se disipa la onda
export const WAVE_MOUSE_SOFTNESS = 0.18;    // Difuminado del borde de la "burbuja" del mouse
export const WAVE_MOUSE_SMOOTHING = 0.14;   // Suavidad de seguimiento del cursor (0..1)

export const FLOOR_WAVE_CONFIGS = {
  0: {
    colors: ['#00f0ff', '#38bdf8', '#a855f7', '#fef08a'],
    lobes: 5.0,
    warp: 0.22,
    rings: 2.6,
    speed: 1.0,
    strength: 0.58,
  },
  1: {
    colors: ['#ff2a85', '#ff9e00', '#ffe600', '#f472b6'],
    lobes: 7.0,
    warp: 0.28,
    rings: 3.1,
    speed: 1.15,
    strength: 0.64,
  },
  2: {
    colors: ['#00ff88', '#00f0ff', '#eab308', '#34d399'],
    lobes: 6.0,
    warp: 0.24,
    rings: 2.8,
    speed: 1.1,
    strength: 0.6,
  },
  3: {
    colors: ['#ffe600', '#00e5ff', '#ff3b81', '#fde047'],
    lobes: 8.0,
    warp: 0.3,
    rings: 3.3,
    speed: 1.2,
    strength: 0.62,
  },
  4: {
    colors: ['#a855f7', '#22d3ee', '#f43f5e', '#c084fc'],
    lobes: 9.0,
    warp: 0.34,
    rings: 3.0,
    speed: 1.05,
    strength: 0.65,
  },
  5: {
    colors: ['#ff5e00', '#ffe600', '#ff007a', '#fb923c'],
    lobes: 11.0,
    warp: 0.38,
    rings: 3.5,
    speed: 1.3,
    strength: 0.68,
  },
  6: {
    colors: ['#38bdf8', '#e879f9', '#facc15', '#2dd4bf'],
    lobes: 13.0,
    warp: 0.4,
    rings: 3.7,
    speed: 1.25,
    strength: 0.66,
  },
};

const WAVE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const WAVE_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uMix;           // 0.0 = piso anterior, 1.0 = piso actual
  uniform float uAspect;
  uniform float uCycleSpeed;
  uniform float uMaxRadius;

  // Interacción con mouse (en UV 0..1)
  uniform vec2 uMouse;
  uniform float uMouseActive;   // 0.0 fuera de pantalla, 1.0 dentro
  uniform float uMouseRadius;
  uniform float uMouseSoftness;

  uniform vec3 uColorA0;
  uniform vec3 uColorB0;
  uniform vec3 uColorC0;
  uniform vec3 uColorD0;
  uniform float uLobes0;
  uniform float uWarp0;
  uniform float uRings0;
  uniform float uSpeed0;
  uniform float uStrength0;

  uniform vec3 uColorA1;
  uniform vec3 uColorB1;
  uniform vec3 uColorC1;
  uniform vec3 uColorD1;
  uniform float uLobes1;
  uniform float uWarp1;
  uniform float uRings1;
  uniform float uSpeed1;
  uniform float uStrength1;

  vec3 palette(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
    float k = fract(t);
    vec3 c1 = mix(a, b, smoothstep(0.0, 0.33, k));
    vec3 c2 = mix(c1, c, smoothstep(0.33, 0.66, k));
    return mix(c2, d, smoothstep(0.66, 1.0, k));
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    p.x *= uAspect;

    float angle = atan(p.y, p.x);
    float radius = length(p);

    float lobes = mix(uLobes0, uLobes1, uMix);
    float warp = mix(uWarp0, uWarp1, uMix);
    float rings = mix(uRings0, uRings1, uMix);
    float speed = mix(uSpeed0, uSpeed1, uMix);
    float strength = mix(uStrength0, uStrength1, uMix);

    float t = uTime * speed;

    float irregularity =
      sin(angle * lobes + t * 1.15) * 0.52 +
      cos(angle * (lobes * 0.5 + 2.0) - t * 0.85 + radius * 2.4) * 0.31 +
      sin(angle * 3.0 + t * 1.65) * 0.17;

    float warpedRadius = radius + irregularity * warp * (0.35 + radius * 0.9);

    float cycle0 = fract(uTime * uCycleSpeed);
    float cycle1 = fract(uTime * uCycleSpeed + 0.3333);
    float cycle2 = fract(uTime * uCycleSpeed + 0.6666);

    float r0 = cycle0 * uMaxRadius;
    float r1 = cycle1 * uMaxRadius;
    float r2 = cycle2 * uMaxRadius;

    float w0 = exp(-pow((warpedRadius - r0) * 1.65, 2.0)) * sin(cycle0 * 3.14159265);
    float w1 = exp(-pow((warpedRadius - r1) * 1.65, 2.0)) * sin(cycle1 * 3.14159265);
    float w2 = exp(-pow((warpedRadius - r2) * 1.65, 2.0)) * sin(cycle2 * 3.14159265);

    float continuousWave = pow(
      0.5 + 0.5 * sin(warpedRadius * rings * 4.2 - t * 2.3),
      1.85
    );

    float centerFade = smoothstep(0.0, 0.25, radius);
    float energy = (w0 + w1 + w2) * 0.62 + continuousWave * 0.22 * centerFade;

    vec3 col0 = palette(
      warpedRadius * 0.72 - uTime * 0.22 + angle * 0.12,
      uColorA0, uColorB0, uColorC0, uColorD0
    );
    vec3 col1 = palette(
      warpedRadius * 0.72 - uTime * 0.22 + angle * 0.12,
      uColorA1, uColorB1, uColorC1, uColorD1
    );
    vec3 color = mix(col0, col1, uMix);

    vec2 m = uMouse * 2.0 - 1.0;
    m.x *= uAspect;
    float mouseDist = length(p - m);
    float clearZone = smoothstep(
      uMouseRadius,
      uMouseRadius + uMouseSoftness,
      mouseDist
    );
    float mouseMask = mix(1.0, clearZone, uMouseActive);

    float alpha = clamp(energy * strength * mouseMask * 0.62, 0.0, 0.72);
    if (alpha <= 0.004) discard;

    gl_FragColor = vec4(color * (0.95 + (w0 + w1 + w2) * 0.35), alpha);
  }
`;

function buildWaveUniformSlice(cfg) {
  const safe = cfg ?? FLOOR_WAVE_CONFIGS[0];
  return {
    colorA: new THREE.Color(safe.colors[0]),
    colorB: new THREE.Color(safe.colors[1]),
    colorC: new THREE.Color(safe.colors[2]),
    colorD: new THREE.Color(safe.colors[3]),
    lobes: safe.lobes,
    warp: safe.warp,
    rings: safe.rings,
    speed: safe.speed,
    strength: safe.strength,
  };
}

function FloorWavePulse({ waveTrigger }) {
  const { size, gl } = useThree();
  const materialRef = useRef(null);
  
  const pointerRef = useRef({
    targetX: 0.5,
    targetY: 0.5,
    currentX: 0.5,
    currentY: 0.5,
    targetActive: 0,
    currentActive: 0,
  });
  
  const animRef = useRef({
    clock: 0,
    mix: 1,
    fromCfg: buildWaveUniformSlice(FLOOR_WAVE_CONFIGS[0]),
    toCfg: buildWaveUniformSlice(FLOOR_WAVE_CONFIGS[0]),
  });
  
  const uniforms = useMemo(() => {
    const init = buildWaveUniformSlice(FLOOR_WAVE_CONFIGS[0]);
    return {
      uTime: { value: 0 },
      uMix: { value: 1 },
      uAspect: { value: 1 },
      uCycleSpeed: { value: WAVE_CYCLE_SPEED },
      uMaxRadius: { value: WAVE_MAX_RADIUS },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseActive: { value: 0 },
      uMouseRadius: { value: WAVE_MOUSE_RADIUS },
      uMouseSoftness: { value: WAVE_MOUSE_SOFTNESS },
      uColorA0: { value: init.colorA.clone() },
      uColorB0: { value: init.colorB.clone() },
      uColorC0: { value: init.colorC.clone() },
      uColorD0: { value: init.colorD.clone() },
      uLobes0: { value: init.lobes },
      uWarp0: { value: init.warp },
      uRings0: { value: init.rings },
      uSpeed0: { value: init.speed },
      uStrength0: { value: init.strength },
      uColorA1: { value: init.colorA.clone() },
      uColorB1: { value: init.colorB.clone() },
      uColorC1: { value: init.colorC.clone() },
      uColorD1: { value: init.colorD.clone() },
      uLobes1: { value: init.lobes },
      uWarp1: { value: init.warp },
      uRings1: { value: init.rings },
      uSpeed1: { value: init.speed },
      uStrength1: { value: init.strength },
    };
  }, []);
  
  useEffect(() => {
    const onPointerMove = (e) => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      
      pointerRef.current.targetX = (e.clientX - rect.left) / rect.width;
      pointerRef.current.targetY = 1.0 - (e.clientY - rect.top) / rect.height;
      pointerRef.current.targetActive = 1.0;
    };
    
    const onPointerLeave = () => {
      pointerRef.current.targetActive = 0.0;
    };
    
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [gl]);
  
  useEffect(() => {
    if (!waveTrigger || waveTrigger.seq === 0) return;
    const prevCfg = buildWaveUniformSlice(FLOOR_WAVE_CONFIGS[waveTrigger.fromFloor]);
    const nextCfg = buildWaveUniformSlice(FLOOR_WAVE_CONFIGS[waveTrigger.toFloor]);
    
    animRef.current.fromCfg = prevCfg;
    animRef.current.toCfg = nextCfg;
    animRef.current.mix = waveTrigger.fromFloor === waveTrigger.toFloor ? 1 : 0;
  }, [waveTrigger]);
  
  useFrame((_, rawDelta) => {
    const mat = materialRef.current;
    if (!mat) return;
    
    const delta = Math.min(rawDelta, 0.05);
    const anim = animRef.current;
    const ptr = pointerRef.current;
    
    anim.clock += delta;
    anim.mix = Math.min(1, anim.mix + delta * 0.9);
    
    ptr.currentX += (ptr.targetX - ptr.currentX) * WAVE_MOUSE_SMOOTHING;
    ptr.currentY += (ptr.targetY - ptr.currentY) * WAVE_MOUSE_SMOOTHING;
    ptr.currentActive += (ptr.targetActive - ptr.currentActive) * 0.12;
    
    const u = mat.uniforms;
    u.uTime.value = anim.clock;
    u.uMix.value = anim.mix;
    u.uAspect.value = size.height > 0 ? size.width / size.height : 1;
    u.uCycleSpeed.value = WAVE_CYCLE_SPEED;
    u.uMaxRadius.value = WAVE_MAX_RADIUS;
    
    u.uMouse.value.set(ptr.currentX, ptr.currentY);
    u.uMouseActive.value = ptr.currentActive;
    u.uMouseRadius.value = WAVE_MOUSE_RADIUS;
    u.uMouseSoftness.value = WAVE_MOUSE_SOFTNESS;
    
    u.uColorA0.value.copy(anim.fromCfg.colorA);
    u.uColorB0.value.copy(anim.fromCfg.colorB);
    u.uColorC0.value.copy(anim.fromCfg.colorC);
    u.uColorD0.value.copy(anim.fromCfg.colorD);
    u.uLobes0.value = anim.fromCfg.lobes;
    u.uWarp0.value = anim.fromCfg.warp;
    u.uRings0.value = anim.fromCfg.rings;
    u.uSpeed0.value = anim.fromCfg.speed;
    u.uStrength0.value = anim.fromCfg.strength;
    
    u.uColorA1.value.copy(anim.toCfg.colorA);
    u.uColorB1.value.copy(anim.toCfg.colorB);
    u.uColorC1.value.copy(anim.toCfg.colorC);
    u.uColorD1.value.copy(anim.toCfg.colorD);
    u.uLobes1.value = anim.toCfg.lobes;
    u.uWarp1.value = anim.toCfg.warp;
    u.uRings1.value = anim.toCfg.rings;
    u.uSpeed1.value = anim.toCfg.speed;
    u.uStrength1.value = anim.toCfg.strength;
  });
  
  return (
    <mesh name="Floor_Wave_Overlay" frustumCulled={false} renderOrder={999}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={WAVE_VERTEX_SHADER}
        fragmentShader={WAVE_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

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
                            elevatorSoundVolume = ELEVATOR_SOUND_VOLUME,
                            arrivalEpsilon = FLOOR_ARRIVAL_EPSILON,
                            forceStart = true,
                            onOpenCredentials,
                            onSeeIntro,
                            onLoadProgress,
                            onSelectStack,
                            onToggleMusic,
                          }) {
  const elevatorGroupRef = useRef(null);
  const cabinRootRef = useRef(null);
  const elevatorMoveAudioRef = useRef(null);
  
  const [currentFloor, setCurrentFloor] = useState(0);
  const [targetFloor, setTargetFloor] = useState(0);
  const [doorState, setDoorState] = useState('open'); // Planta baja abierta al iniciar
  const [isMoving, setIsMoving] = useState(false);
  const [waveTrigger, setWaveTrigger] = useState({
    seq: 0,
    fromFloor: 0,
    toFloor: 0,
  });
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
    
    const shouldPlay = isMoving && doorState !== 'stopped';
    if (shouldPlay) {
      if (audio.paused) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    } else if (!audio.paused) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [isMoving, doorState]);
  
  useEffect(() => {
    if (!forceStart) return;
    onLoadProgress?.(INITIAL_SCENE_LOAD_PROGRESS);
  }, [forceStart, onLoadProgress]);
  
  const triggerFloorWave = useCallback((fromFloor, toFloor) => {
    setWaveTrigger((prev) => ({
      seq: prev.seq + 1,
      fromFloor,
      toFloor,
    }));
  }, []);
  
  const handleSelectFloor = useCallback(
    (floorIndex) => {
      if (floorHeights[floorIndex] === undefined) return;
      pendingFloorRef.current = floorIndex;
      setTargetFloor(floorIndex);
      triggerFloorWave(currentFloor, floorIndex);
      
      if (doorState === 'open' || doorState === 'opening') {
        setIsMoving(false);
        setDoorState('closing');
      } else {
        setDoorState('closed');
        setIsMoving(true);
      }
    },
    [currentFloor, doorState, floorHeights, triggerFloorWave]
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
      triggerFloorWave(currentFloor, targetFloor);
      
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
            onToggleMusic={onToggleMusic}
          />
          <PlayerController cabinRef={cabinRootRef} />
        </group>
      </group>
      
      <FloorWavePulse waveTrigger={waveTrigger} />
    </group>
  );
}

export default MainScene;
