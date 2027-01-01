import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { useIsExposed } from '../../hooks/useIsExposed';
import { SnowParticlesLayer } from '../scenes/frontend/SnowParticlesLayer';
import roadBgUrl from '../../assets/road.jpeg';
import {
  CAMERA_FAR,
  CAMERA_FOV,
  CAMERA_NEAR,
  MOUSE_LOOK_MAX_PITCH_RAD,
  MOUSE_LOOK_MAX_YAW_RAD,
  MOUSE_LOOK_SMOOTHING,
  SCROLL_ACCUMULATOR_DECAY,
  SCROLL_TRIGGER_THRESHOLD,
  TOUR_ACCEL_CURVE,
  TOUR_LOCK_BUFFER_MS,
  TOUR_STOPS,
} from './cameraTourConfig';
import { createSceneLabelSprite } from './sceneLabelSprite';
import { STREET_SCENE_MODEL_CONFIG } from './StreetSceneModel';
import { ME_MODEL_CONFIG } from './1_MeModel';
import { DEVELOPING_MODEL_CONFIG } from './2_DevelopingModel';
import { PRODUCTS_MODEL_CONFIG } from './3_ProductsModel';
import { MATHEMATICS_MODEL_CONFIG } from './4_MathematicsModel';
import { LEGO_BLOCKS_MODEL_CONFIG } from './5_LegoBlocksModel';
import { SERVER_RACK_MODEL_CONFIG } from './6_ServerRackModel';
import { CLOUD_SERVICE_MODEL_CONFIG } from './7_CloudServiceModel';
import { BOTS_MODEL_CONFIG } from './8_BotsModel';
import { AI_AGENT_MODEL_CONFIG } from './9_AiAgentModel';
import { AI_SYSTEMS_MODEL_CONFIG } from './10_AiSystemsModel';

const MODEL_CONFIGS = [
  ME_MODEL_CONFIG,
  DEVELOPING_MODEL_CONFIG,
  PRODUCTS_MODEL_CONFIG,
  MATHEMATICS_MODEL_CONFIG,
  LEGO_BLOCKS_MODEL_CONFIG,
  SERVER_RACK_MODEL_CONFIG,
  CLOUD_SERVICE_MODEL_CONFIG,
  BOTS_MODEL_CONFIG,
  AI_AGENT_MODEL_CONFIG,
  AI_SYSTEMS_MODEL_CONFIG,
];

const STREET_AMBIENT_LIGHT_COLOR = 0xcbd5e1;
const STREET_AMBIENT_LIGHT_GROUND_COLOR = 0x1e293b;
const STREET_AMBIENT_LIGHT_INTENSITY = 1.95;

const CAMERA_LIGHT_COLOR = 0xdbeaff;
const CAMERA_LIGHT_INTENSITY = 1.4;
const CAMERA_LIGHT_DISTANCE = 28;
const CAMERA_LIGHT_DECAY = 1.2;

const SPOTLIGHT_HEIGHT_OFFSET = 110.5;
const SPOTLIGHT_Z_OFFSET = 10.2;
const SPOTLIGHT_INTENSITY = 0;
const SPOTLIGHT_DISTANCE = 36;
const SPOTLIGHT_ANGLE = Math.PI / 6.5;
const SPOTLIGHT_PENUMBRA = 0.1;
const SPOTLIGHT_DECAY = 1.5;
const SPOTLIGHT_LERP_SPEED = 0.08;
const SCENE_FOG_COLOR = 0x05070d;
const SCENE_FOG_DENSITY = 0.012;

const MOBILE_ASPECT_BREAKPOINT = 0.85;
const MOBILE_MAX_FOV = 68;
const MOBILE_PULLBACK_FACTOR = 1.35;

const ZOOM_STEP_FOV = 6;
const ZOOM_MIN_FOV = 22;
const ZOOM_MAX_FOV = 95;

function getResponsiveFraming(width, height) {
  const aspect = width / Math.max(1, height);
  if (aspect >= MOBILE_ASPECT_BREAKPOINT) {
    return { fov: CAMERA_FOV, pullBack: 1, spriteScale: 1 };
  }
  const t = Math.min(1, (MOBILE_ASPECT_BREAKPOINT - aspect) / 0.45);
  return {
    fov: CAMERA_FOV + (MOBILE_MAX_FOV - CAMERA_FOV) * t,
    pullBack: 1 + (MOBILE_PULLBACK_FACTOR - 1) * t,
    spriteScale: 0.78,
  };
}

function applyPullBack(cameraPos, lookAt, pullBack) {
  if (pullBack === 1) return new THREE.Vector3(...cameraPos);
  const camV = new THREE.Vector3(...cameraPos);
  const lookV = new THREE.Vector3(...lookAt);
  return lookV.clone().addScaledVector(camV.sub(lookV), pullBack);
}

function disposeObject(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    mats.forEach((m) => {
      Object.values(m).forEach((v) => {
        if (v && typeof v === 'object' && v.isTexture) v.dispose();
      });
      m.dispose();
    });
  });
}

function StackSelector({
                         forceStart = false,
                         onOpenCredentials,
                         onSeeIntro,
                         onLoadProgress,
                       }) {
  const sectionRef = useRef(null);
  const canvasHostRef = useRef(null);
  const isExposed = useIsExposed(sectionRef);
  const shouldStart = forceStart || isExposed;
  const openCredentialsRef = useRef(onOpenCredentials);
  openCredentialsRef.current = onOpenCredentials;
  const loadProgressRef = useRef(onLoadProgress);
  loadProgressRef.current = onLoadProgress;
  
  const [stopIndex, setStopIndex] = useState(0);
  const stopIndexRef = useRef(0);
  const scrollAccRef = useRef(0);
  const moveStateRef = useRef(null);
  const lockUntilRef = useRef(0);
  const framingRef = useRef({ fov: CAMERA_FOV, pullBack: 1, spriteScale: 1 });
  const zoomOffsetRef = useRef(0);
  const cameraRef = useRef(null);
  
  const applyZoomOffset = useCallback((deltaFov) => {
    const baseFov = framingRef.current.fov;
    const nextOffset = Math.max(
      ZOOM_MIN_FOV - baseFov,
      Math.min(ZOOM_MAX_FOV - baseFov, zoomOffsetRef.current + deltaFov)
    );
    zoomOffsetRef.current = nextOffset;
    
    const cam = cameraRef.current;
    if (cam) {
      cam.fov = Math.max(ZOOM_MIN_FOV, Math.min(ZOOM_MAX_FOV, baseFov + nextOffset));
      cam.updateProjectionMatrix();
    }
  }, []);
  
  const triggerStopChange = useCallback((nextIdx) => {
    const clamped = Math.max(0, Math.min(TOUR_STOPS.length - 1, nextIdx));
    if (clamped === stopIndexRef.current) return;
    
    const targetStop = TOUR_STOPS[clamped];
    const now = performance.now();
    stopIndexRef.current = clamped;
    setStopIndex(clamped);
    lockUntilRef.current = now + targetStop.durationSec * 1000 + TOUR_LOCK_BUFFER_MS;
    
    moveStateRef.current = {
      startTime: now,
      durationMs: targetStop.durationSec * 1000,
      fromPos: null,
      toPos: applyPullBack(targetStop.cameraPos, targetStop.lookAt, framingRef.current.pullBack),
      fromLook: null,
      toLook: new THREE.Vector3(...targetStop.lookAt),
    };
  }, []);
  
  useEffect(() => {
    if (!shouldStart) return;
    const host = canvasHostRef.current;
    if (!host) return;
    
    let disposed = false;
    let rafId = null;
    let resizeRafId = null;
    
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    framingRef.current = getResponsiveFraming(width, height);
    
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(SCENE_FOG_COLOR, SCENE_FOG_DENSITY);
    
    const streetAmbientLight = new THREE.HemisphereLight(
      STREET_AMBIENT_LIGHT_COLOR,
      STREET_AMBIENT_LIGHT_GROUND_COLOR,
      STREET_AMBIENT_LIGHT_INTENSITY
    );
    scene.add(streetAmbientLight);
    
    const textureLoader = new THREE.TextureLoader();
    const roadTexture = textureLoader.load(roadBgUrl);
    roadTexture.colorSpace = THREE.SRGBColorSpace;
    scene.background = roadTexture;
    
    const initialStop = TOUR_STOPS[stopIndexRef.current] || TOUR_STOPS[0];
    const initialFov = Math.max(
      ZOOM_MIN_FOV,
      Math.min(ZOOM_MAX_FOV, framingRef.current.fov + zoomOffsetRef.current)
    );
    const camera = new THREE.PerspectiveCamera(
      initialFov,
      width / height,
      CAMERA_NEAR,
      CAMERA_FAR
    );
    cameraRef.current = camera;
    camera.position.copy(
      applyPullBack(initialStop.cameraPos, initialStop.lookAt, framingRef.current.pullBack)
    );
    
    const cameraLight = new THREE.PointLight(
      CAMERA_LIGHT_COLOR,
      CAMERA_LIGHT_INTENSITY,
      CAMERA_LIGHT_DISTANCE,
      CAMERA_LIGHT_DECAY
    );
    camera.add(cameraLight);
    scene.add(camera);
    
    const baseLookAt = new THREE.Vector3(...initialStop.lookAt);
    const currentLookAt = baseLookAt.clone();
    camera.lookAt(currentLookAt);
    
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);
    
    const spotLight = new THREE.SpotLight(
      0xffffff,
      SPOTLIGHT_INTENSITY,
      SPOTLIGHT_DISTANCE,
      SPOTLIGHT_ANGLE,
      SPOTLIGHT_PENUMBRA,
      SPOTLIGHT_DECAY
    );
    spotLight.position.set(
      initialStop.lookAt[0],
      initialStop.lookAt[1] + SPOTLIGHT_HEIGHT_OFFSET,
      initialStop.lookAt[2] + SPOTLIGHT_Z_OFFSET
    );
    spotLight.target.position.set(...initialStop.lookAt);
    scene.add(spotLight);
    scene.add(spotLight.target);
    
    const desiredSpotPos = spotLight.position.clone();
    const desiredSpotTarget = spotLight.target.position.clone();
    
    const loadedRoots = [];
    const labelDisposers = [];
    const clickableSprites = [];
    const spriteBaseScales = [];
    let aboutMeSprite = null;
    const loader = new GLTFLoader();
    
    const totalModels = 1 + MODEL_CONFIGS.length;
    let settledModels = 0;
    loadProgressRef.current?.(0);
    
    const markModelSettled = () => {
      settledModels += 1;
      if (!disposed) {
        loadProgressRef.current?.(
          Math.min(100, Math.round((settledModels / totalModels) * 100))
        );
      }
    };
    
    loader.load(
      STREET_SCENE_MODEL_CONFIG.url,
      (gltf) => {
        if (disposed) {
          disposeObject(gltf.scene);
          return;
        }
        const streetRoot = gltf.scene;
        streetRoot.position.set(...STREET_SCENE_MODEL_CONFIG.position);
        streetRoot.rotation.set(...STREET_SCENE_MODEL_CONFIG.rotation);
        streetRoot.scale.setScalar(STREET_SCENE_MODEL_CONFIG.scale);
        scene.add(streetRoot);
        loadedRoots.push(streetRoot);
        markModelSettled();
      },
      undefined,
      () => markModelSettled()
    );
    
    MODEL_CONFIGS.forEach((cfg) => {
      if (cfg.label) {
        const { sprite, dispose } = createSceneLabelSprite({
          title: cfg.label.title,
          subtitle: cfg.label.subtitle,
          position: [
            cfg.position[0] + cfg.label.offset[0],
            cfg.position[1] + cfg.label.offset[1],
            cfg.position[2] + cfg.label.offset[2],
          ],
        });
        const baseScale = sprite.scale.clone();
        sprite.scale.multiplyScalar(framingRef.current.spriteScale);
        spriteBaseScales.push({ sprite, baseScale });
        scene.add(sprite);
        labelDisposers.push(dispose);
        
        if (cfg === ME_MODEL_CONFIG) {
          aboutMeSprite = sprite;
          clickableSprites.push(sprite);
        }
      }
      
      loader.load(
        cfg.url,
        (gltf) => {
          if (disposed) {
            disposeObject(gltf.scene);
            return;
          }
          const root = gltf.scene;
          root.position.set(...cfg.position);
          root.rotation.set(...cfg.rotation);
          root.scale.setScalar(cfg.scale);
          scene.add(root);
          loadedRoots.push(root);
          markModelSettled();
        },
        undefined,
        () => markModelSettled()
      );
    });
    
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downPos = null;
    
    const onPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    
    const onClick = (e) => {
      if (!clickableSprites.length) return;
      if (downPos && Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 8) {
        return;
      }
      
      const rect = host.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableSprites, false);
      if (hits.some((h) => h.object === aboutMeSprite)) {
        openCredentialsRef.current?.();
      }
    };
    
    const pointerNorm = { x: 0, y: 0 };
    const lookOffset = { yaw: 0, pitch: 0 };
    
    const onPointerMove = (e) => {
      const rect = host.getBoundingClientRect();
      pointerNorm.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNorm.y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      
      if (clickableSprites.length) {
        pointerNdc.x = pointerNorm.x;
        pointerNdc.y = -pointerNorm.y;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(clickableSprites, false);
        host.style.cursor = hits.length ? 'pointer' : 'default';
      }
    };
    
    const onWheel = (e) => {
      e.preventDefault();
      if (performance.now() < lockUntilRef.current) return;
      
      scrollAccRef.current = scrollAccRef.current * SCROLL_ACCUMULATOR_DECAY + e.deltaY;
      if (Math.abs(scrollAccRef.current) >= SCROLL_TRIGGER_THRESHOLD) {
        const dir = scrollAccRef.current > 0 ? 1 : -1;
        scrollAccRef.current = 0;
        triggerStopChange(stopIndexRef.current + dir);
      }
    };
    
    let lastTouchY = null;
    const onTouchStart = (e) => {
      if (e.touches.length === 1) lastTouchY = e.touches[0].clientY;
    };
    const onTouchMove = (e) => {
      if (lastTouchY === null || e.touches.length !== 1) return;
      const dy = lastTouchY - e.touches[0].clientY;
      lastTouchY = e.touches[0].clientY;
      if (performance.now() < lockUntilRef.current) return;
      scrollAccRef.current = scrollAccRef.current * SCROLL_ACCUMULATOR_DECAY + dy * 2.2;
      if (Math.abs(scrollAccRef.current) >= SCROLL_TRIGGER_THRESHOLD) {
        const dir = scrollAccRef.current > 0 ? 1 : -1;
        scrollAccRef.current = 0;
        triggerStopChange(stopIndexRef.current + dir);
      }
    };
    
    host.addEventListener('pointerdown', onPointerDown);
    host.addEventListener('click', onClick);
    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('wheel', onWheel, { passive: false });
    host.addEventListener('touchstart', onTouchStart, { passive: true });
    host.addEventListener('touchmove', onTouchMove, { passive: true });
    
    let lastW = width;
    let lastH = height;
    
    const resizeObserver = new ResizeObserver((entries) => {
      if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = null;
        if (disposed) return;
        const entry = entries[0];
        const nextW = Math.max(1, Math.round(entry?.contentRect?.width ?? host.clientWidth));
        const nextH = Math.max(1, Math.round(entry?.contentRect?.height ?? host.clientHeight));
        if (nextW === lastW && nextH === lastH) return;
        lastW = nextW;
        lastH = nextH;
        
        const nextFraming = getResponsiveFraming(nextW, nextH);
        framingRef.current = nextFraming;
        camera.fov = Math.max(
          ZOOM_MIN_FOV,
          Math.min(ZOOM_MAX_FOV, nextFraming.fov + zoomOffsetRef.current)
        );
        camera.aspect = nextW / nextH;
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH, false);
        
        spriteBaseScales.forEach(({ sprite, baseScale }) => {
          sprite.scale.copy(baseScale).multiplyScalar(nextFraming.spriteScale);
        });
        
        if (!moveStateRef.current) {
          const activeStop = TOUR_STOPS[stopIndexRef.current] || TOUR_STOPS[0];
          camera.position.copy(
            applyPullBack(activeStop.cameraPos, activeStop.lookAt, nextFraming.pullBack)
          );
        }
      });
    });
    resizeObserver.observe(host);
    
    const animate = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      
      const move = moveStateRef.current;
      if (move) {
        if (!move.fromPos) {
          move.fromPos = camera.position.clone();
          move.fromLook = baseLookAt.clone();
        }
        const rawT = Math.min(1, (now - move.startTime) / Math.max(1, move.durationMs));
        const easedT = TOUR_ACCEL_CURVE(rawT);
        
        camera.position.lerpVectors(move.fromPos, move.toPos, easedT);
        baseLookAt.lerpVectors(move.fromLook, move.toLook, easedT);
        
        if (rawT >= 1) {
          moveStateRef.current = null;
        }
      }
      
      const activeStop = TOUR_STOPS[stopIndexRef.current] || TOUR_STOPS[0];
      desiredSpotTarget.set(...activeStop.lookAt);
      desiredSpotPos.set(
        activeStop.lookAt[0],
        activeStop.lookAt[1] + SPOTLIGHT_HEIGHT_OFFSET,
        activeStop.lookAt[2] + SPOTLIGHT_Z_OFFSET
      );
      spotLight.position.lerp(desiredSpotPos, SPOTLIGHT_LERP_SPEED);
      spotLight.target.position.lerp(desiredSpotTarget, SPOTLIGHT_LERP_SPEED);
      
      const targetYaw = -pointerNorm.x * MOUSE_LOOK_MAX_YAW_RAD;
      const targetPitch = pointerNorm.y * MOUSE_LOOK_MAX_PITCH_RAD;
      lookOffset.yaw += (targetYaw - lookOffset.yaw) * MOUSE_LOOK_SMOOTHING;
      lookOffset.pitch += (targetPitch - lookOffset.pitch) * MOUSE_LOOK_SMOOTHING;
      
      currentLookAt.copy(baseLookAt);
      currentLookAt.x += lookOffset.yaw * 4.5;
      currentLookAt.y += lookOffset.pitch * 3.0;
      camera.lookAt(currentLookAt);
      
      renderer.render(scene, camera);
    };
    
    rafId = requestAnimationFrame(animate);
    
    return () => {
      disposed = true;
      cameraRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
      resizeObserver.disconnect();
      host.style.cursor = 'default';
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('click', onClick);
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('wheel', onWheel);
      host.removeEventListener('touchstart', onTouchStart);
      host.removeEventListener('touchmove', onTouchMove);
      loadedRoots.forEach(disposeObject);
      labelDisposers.forEach((fn) => fn());
      roadTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [shouldStart, triggerStopChange]);
  
  return (
    <section
      ref={sectionRef}
      className="relative h-[100dvh] w-full overflow-hidden bg-slate-950 text-slate-100"
    >
      <div className="absolute inset-0 z-10 pointer-events-none">
        {shouldStart && <SnowParticlesLayer />}
      </div>
      
      <div ref={canvasHostRef} className="relative z-0 w-full h-full" />
      
      <div className="absolute top-4 left-4 z-20 flex items-center gap-1">
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => applyZoomOffset(-ZOOM_STEP_FOV)}
          className="w-8 h-8 rounded bg-slate-950/80 border border-white/20 text-xs font-mono leading-none flex items-center justify-center hover:bg-slate-900 cursor-pointer"
        >
          +
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => applyZoomOffset(ZOOM_STEP_FOV)}
          className="w-8 h-8 rounded bg-slate-950/80 border border-white/20 text-xs font-mono leading-none flex items-center justify-center hover:bg-slate-900 cursor-pointer"
        >
          -
        </button>
      </div>
      
      {onSeeIntro && (
        <button
          type="button"
          aria-pressed={!shouldStart}
          onClick={onSeeIntro}
          className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded bg-slate-950/80 border border-white/20 text-xs font-mono uppercase tracking-wider hover:bg-slate-900 cursor-pointer"
        >
          See Intro
        </button>
      )}
      
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
        <button
          type="button"
          aria-label="Previous stop"
          disabled={stopIndex === 0}
          onClick={() => triggerStopChange(stopIndexRef.current - 1)}
          className="px-3.5 py-2 rounded-full bg-slate-950/85 border border-white/20 text-xs font-mono disabled:opacity-40 cursor-pointer"
        >
          ←
        </button>
        <button
          type="button"
          aria-label="Next stop"
          disabled={stopIndex >= TOUR_STOPS.length - 1}
          onClick={() => triggerStopChange(stopIndexRef.current + 1)}
          className="px-3.5 py-2 rounded-full bg-slate-950/85 border border-white/20 text-xs font-mono disabled:opacity-40 cursor-pointer"
        >
          →
        </button>
      </div>
      
      <div className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-slate-950/80 border border-white/15 text-xs font-mono uppercase tracking-widest whitespace-nowrap">
        {String(stopIndex + 1).padStart(2, '0')} / {String(TOUR_STOPS.length).padStart(2, '0')} ·{' '}
        {TOUR_STOPS[stopIndex]?.id}
      </div>
    </section>
  );
}

export default StackSelector;
