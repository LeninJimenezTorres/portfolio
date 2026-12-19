import * as THREE from 'three';

const DEFAULT_SNOW_CONFIG = {
  count: 1400,
  areaWidth: 16,
  areaHeight: 10,
  areaDepth: 10,
  minSpeed: 0.7,
  maxSpeed: 1.9,
  swayAmplitude: 0.45,
  size: 0.14,
  opacity: 0.88,
};

function createSnowflakeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  
  const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.45, 'rgba(255, 255, 255, 0.85)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(32, 32, 30, 0, Math.PI * 2);
  ctx.fill();
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSnowParticles(scene, userConfig = {}) {
  const config = { ...DEFAULT_SNOW_CONFIG, ...userConfig };
  const {
    count,
    areaWidth,
    areaHeight,
    areaDepth,
    minSpeed,
    maxSpeed,
    swayAmplitude,
    size,
    opacity,
  } = config;
  
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  const baseX = new Float32Array(count);
  
  const halfW = areaWidth / 2;
  const halfH = areaHeight / 2;
  const halfD = areaDepth / 2;
  
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const x = (Math.random() - 0.5) * areaWidth;
    const y = (Math.random() - 0.5) * areaHeight;
    const z = (Math.random() - 0.5) * areaDepth;
    
    baseX[i] = x;
    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
    
    speeds[i] = minSpeed + Math.random() * (maxSpeed - minSpeed);
    phases[i] = Math.random() * Math.PI * 2;
  }
  
  const geometry = new THREE.BufferGeometry();
  const positionAttr = new THREE.BufferAttribute(positions, 3);
  positionAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', positionAttr);
  
  const texture = createSnowflakeTexture();
  
  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size,
    map: texture,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.NormalBlending,
    sizeAttenuation: true,
  });
  
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);
  
  let elapsed = 0;
  
  function update(dt) {
    elapsed += dt;
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      let y = positions[i3 + 1] - speeds[i] * dt;
      
      if (y < -halfH) {
        y = halfH;
        baseX[i] = (Math.random() - 0.5) * areaWidth;
        positions[i3 + 2] = (Math.random() - 0.5) * areaDepth;
      }
      
      positions[i3] = baseX[i] + Math.sin(elapsed * 1.4 + phases[i]) * swayAmplitude;
      positions[i3 + 1] = y;
    }
    
    positionAttr.needsUpdate = true;
  }
  
  function dispose() {
    scene.remove(points);
    geometry.dispose();
    material.dispose();
    texture.dispose();
  }
  
  return { points, update, dispose };
}