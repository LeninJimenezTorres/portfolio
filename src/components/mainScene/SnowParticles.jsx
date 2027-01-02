import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// --- Variables globales de control de nieve ---
export const SNOW_COUNT = 1400;                  // Cantidad de copos de nieve
export const SNOW_SPEED_MULTIPLIER = 1.0;        // Multiplicador global de velocidad
export const SNOW_DIRECTION = [1, -0.65, 0.18];  // Dirección del flujo (desde -X hacia +X, cayendo en -Y)

export const SNOW_WIND_SPEED_X = 2.35;
export const SNOW_FALL_SPEED_Y = 1.55;
export const SNOW_DRIFT_SPEED_Z = 0.45;

export const SNOW_BOUNDS = {
  x: [-26, 26],
  y: [-12, 42],
  z: [-22, 22],
};

export const SNOW_PARTICLES_CONFIG = {
  count: SNOW_COUNT,
  speedMultiplier: SNOW_SPEED_MULTIPLIER,
  direction: SNOW_DIRECTION,
  boundsX: SNOW_BOUNDS.x,
  boundsY: SNOW_BOUNDS.y,
  boundsZ: SNOW_BOUNDS.z,
  windSpeedX: SNOW_WIND_SPEED_X,
  fallSpeedY: SNOW_FALL_SPEED_Y,
  driftSpeedZ: SNOW_DRIFT_SPEED_Z,
  swayAmplitude: 0.38,
  swayFrequency: 1.35,
  baseSize: 0.52,
  opacity: 0.9,
  color: '#ffffff',
};

const SNOW_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aSpin;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uBaseSize;
  uniform float uSwayAmplitude;
  uniform float uSwayFrequency;

  varying float vPhase;
  varying float vSpin;
  varying float vDepthFade;

  void main() {
    vec3 pos = position;

    float swayY = sin(uTime * uSwayFrequency + aPhase) * uSwayAmplitude;
    float swayZ = cos(uTime * (uSwayFrequency * 0.75) + aPhase * 1.3) * (uSwayAmplitude * 0.65);
    pos.y += swayY;
    pos.z += swayZ;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(1.0, -mvPosition.z);

    gl_PointSize = clamp((uBaseSize * aScale * uPixelRatio * 220.0) / dist, 2.0, 28.0);
    gl_Position = projectionMatrix * mvPosition;

    vPhase = aPhase;
    vSpin = uTime * aSpin + aPhase;
    vDepthFade = smoothstep(95.0, 8.0, dist);
  }
`;

const SNOW_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vPhase;
  varying float vSpin;
  varying float vDepthFade;

  float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h);
  }

  void main() {
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    float r = length(uv);
    if (r > 1.0) discard;

    // Rotación individual de cada copo
    float c = cos(vSpin);
    float s = sin(vSpin);
    vec2 p = mat2(c, -s, s, c) * uv;

    // Núcleo suave
    float core = exp(-r * r * 14.0);

    // 6 brazos simétricos + ramificaciones cristalinas
    float crystal = 0.0;
    for (int i = 0; i < 6; i++) {
      float angle = float(i) * 1.04719755; // PI / 3
      vec2 dir = vec2(cos(angle), sin(angle));
      vec2 perp = vec2(-dir.y, dir.x);

      // Brazo principal
      float arm = smoothstep(0.11, 0.015, sdSegment(p, vec2(0.0), dir * 0.86));
      crystal = max(crystal, arm);

      // Ramas secundarias en el tercio medio y superior
      vec2 b1Origin = dir * 0.44;
      vec2 b1Left = b1Origin + (dir * 0.22 + perp * 0.22);
      vec2 b1Right = b1Origin + (dir * 0.22 - perp * 0.22);
      crystal = max(crystal, smoothstep(0.085, 0.012, sdSegment(p, b1Origin, b1Left)));
      crystal = max(crystal, smoothstep(0.085, 0.012, sdSegment(p, b1Origin, b1Right)));

      vec2 b2Origin = dir * 0.68;
      vec2 b2Left = b2Origin + (dir * 0.14 + perp * 0.14);
      vec2 b2Right = b2Origin + (dir * 0.14 - perp * 0.14);
      crystal = max(crystal, smoothstep(0.075, 0.01, sdSegment(p, b2Origin, b2Left)));
      crystal = max(crystal, smoothstep(0.075, 0.01, sdSegment(p, b2Origin, b2Right)));
    }

    float radialMask = 1.0 - smoothstep(0.68, 1.0, r);
    float shape = clamp(max(core * 0.85, crystal * 0.95) * radialMask, 0.0, 1.0);
    if (shape <= 0.02) discard;

    float twinkle = 0.88 + 0.12 * sin(vPhase * 3.0);
    float alpha = shape * uOpacity * vDepthFade * twinkle;

    gl_FragColor = vec4(uColor, alpha);
  }
`;

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function normalizeDirection(dir) {
  const vec = new THREE.Vector3(
    dir?.[0] ?? 1,
    dir?.[1] ?? -0.65,
    dir?.[2] ?? 0
  );
  if (vec.lengthSq() < 1e-6) {
    vec.set(1, -0.65, 0);
  }
  return vec.normalize();
}

export function SnowParticles({
                                config = SNOW_PARTICLES_CONFIG,
                                position = [0, 0, 0],
                                enabled = true,
                              }) {
  const pointsRef = useRef(null);
  
  const { geometry, material, velocities, dirVec } = useMemo(() => {
    const count = Math.max(1, Math.floor(config.count ?? SNOW_COUNT));
    const speedMultiplier = config.speedMultiplier ?? SNOW_SPEED_MULTIPLIER;
    const normalizedDir = normalizeDirection(config.direction ?? SNOW_DIRECTION);
    
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const spins = new Float32Array(count);
    const vel = new Float32Array(count * 3);
    
    const [minX, maxX] = config.boundsX ?? SNOW_BOUNDS.x;
    const [minY, maxY] = config.boundsY ?? SNOW_BOUNDS.y;
    const [minZ, maxZ] = config.boundsZ ?? SNOW_BOUNDS.z;
    
    const baseWindX = config.windSpeedX ?? SNOW_WIND_SPEED_X;
    const baseFallY = config.fallSpeedY ?? SNOW_FALL_SPEED_Y;
    const baseDriftZ = config.driftSpeedZ ?? SNOW_DRIFT_SPEED_Z;
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = randRange(minX, maxX);
      positions[i3 + 1] = randRange(minY, maxY);
      positions[i3 + 2] = randRange(minZ, maxZ);
      
      scales[i] = randRange(0.55, 1.45);
      phases[i] = randRange(0, Math.PI * 2);
      spins[i] = randRange(-1.4, 1.4) * (Math.random() > 0.5 ? 1 : -1);
      
      const jitter = randRange(0.75, 1.35);
      vel[i3] = normalizedDir.x * baseWindX * speedMultiplier * jitter;
      vel[i3 + 1] = normalizedDir.y * baseFallY * speedMultiplier * jitter;
      vel[i3 + 2] = (normalizedDir.z * baseDriftZ + randRange(-0.15, 0.15)) * speedMultiplier;
    }
    
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geom.setAttribute('aSpin', new THREE.BufferAttribute(spins, 1));
    
    const pixelRatio =
      typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    
    const mat = new THREE.ShaderMaterial({
      vertexShader: SNOW_VERTEX_SHADER,
      fragmentShader: SNOW_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uBaseSize: { value: config.baseSize ?? 0.52 },
        uSwayAmplitude: { value: config.swayAmplitude ?? 0.38 },
        uSwayFrequency: { value: config.swayFrequency ?? 1.35 },
        uColor: { value: new THREE.Color(config.color ?? '#ffffff') },
        uOpacity: { value: config.opacity ?? 0.9 },
      },
    });
    
    return {
      geometry: geom,
      material: mat,
      velocities: vel,
      dirVec: normalizedDir,
    };
  }, [config]);
  
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);
  
  useFrame((state, rawDelta) => {
    if (!enabled) return;
    const points = pointsRef.current;
    if (!points) return;
    
    const delta = Math.min(rawDelta, 0.05);
    material.uniforms.uTime.value = state.clock.elapsedTime;
    
    const posAttr = geometry.getAttribute('position');
    const arr = posAttr.array;
    const count = posAttr.count;
    
    const [minX, maxX] = config.boundsX ?? SNOW_BOUNDS.x;
    const [minY, maxY] = config.boundsY ?? SNOW_BOUNDS.y;
    const [minZ, maxZ] = config.boundsZ ?? SNOW_BOUNDS.z;
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      arr[i3] += velocities[i3] * delta;
      arr[i3 + 1] += velocities[i3 + 1] * delta;
      arr[i3 + 2] += velocities[i3 + 2] * delta;
      
      if (dirVec.x >= 0 && arr[i3] > maxX) {
        arr[i3] = minX;
        arr[i3 + 1] = randRange(minY, maxY);
      } else if (dirVec.x < 0 && arr[i3] < minX) {
        arr[i3] = maxX;
        arr[i3 + 1] = randRange(minY, maxY);
      }
      
      if (dirVec.y <= 0 && arr[i3 + 1] < minY) {
        arr[i3 + 1] = maxY;
        arr[i3] = randRange(minX, maxX);
      } else if (dirVec.y > 0 && arr[i3 + 1] > maxY) {
        arr[i3 + 1] = minY;
        arr[i3] = randRange(minX, maxX);
      }
      
      if (arr[i3 + 2] > maxZ) arr[i3 + 2] = minZ;
      if (arr[i3 + 2] < minZ) arr[i3 + 2] = maxZ;
    }
    
    posAttr.needsUpdate = true;
  });
  
  return (
    <points
      ref={pointsRef}
      name="Snow_Particles"
      position={position}
      geometry={geometry}
      material={material}
      visible={enabled}
      frustumCulled={false}
    />
  );
}

export default SnowParticles;