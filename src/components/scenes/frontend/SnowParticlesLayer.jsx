import {useEffect, useRef} from "react";
import {createSnowParticles} from "./SnowParticles";
import * as THREE from 'three';

const SNOW_LAYER_CONFIG = {
  count: 900,
  areaWidth: 16,
  areaHeight: 10,
  areaDepth: 8,
  minSpeed: 0.1,
  maxSpeed: 0.35,
  swayAmplitude: 0.4,
  size: 0.18,
  opacity: 0.35,
  color: 0x64748b,
};

export function SnowParticlesLayer() {
  const containerRef = useRef(null);
  
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    let disposed = false;
    let rafId = null;
    
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 8);
    
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);
    
    const snow = createSnowParticles(scene, SNOW_LAYER_CONFIG);
    if (snow?.points?.material && SNOW_LAYER_CONFIG.color !== undefined) {
      snow.points.material.color.setHex(SNOW_LAYER_CONFIG.color);
    }
    
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      const nextW = Math.max(1, Math.round(entry?.contentRect?.width ?? container.clientWidth));
      const nextH = Math.max(1, Math.round(entry?.contentRect?.height ?? container.clientHeight));
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
    });
    resizeObserver.observe(container);
    
    let lastTime = performance.now();
    const animate = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      
      snow.update(dt);
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);
    
    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      snow.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);
  
  return <div ref={containerRef} className="w-full h-full" />;
}