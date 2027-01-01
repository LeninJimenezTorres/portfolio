// src/components/logos/PlatformLogos.jsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import androidLogoUrl from '../../assets/models/android_logo.glb';
import appleLogoUrl from '../../assets/models/apple_logo.glb';

const TOP_SLOT_Y_FRACTION = 0.24;
const BOTTOM_SLOT_Y_FRACTION = -0.24;
const SLOT_TARGET_SIZE = 1.45;
const CAMERA_FOV = 35;
const CAMERA_DISTANCE = 6.2;
const ANDROID_SPIN_SPEED = 0.65;
const IOS_SPIN_SPEED = -0.65;
const DRAG_SENSITIVITY = 0.012;
const DRAG_DAMPING = 0.94;

function disposeObject3D(root) {
  if (!root) return;
  root.traverse((node) => {
    if (node.geometry) {
      node.geometry.dispose();
    }
    const materials = Array.isArray(node.material)
      ? node.material
      : node.material
        ? [node.material]
        : [];
    for (const mat of materials) {
      for (const value of Object.values(mat)) {
        if (value && typeof value === 'object' && value.isTexture) {
          value.dispose();
        }
      }
      mat.dispose();
    }
  });
}

function normalizeAndAttachModel(gltfScene, slotGroup, targetSize) {
  const pivot = new THREE.Group();
  pivot.add(gltfScene);
  
  const rawBox = new THREE.Box3().setFromObject(gltfScene);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);
  
  const maxAxis = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;
  const uniformScale = targetSize / maxAxis;
  
  gltfScene.scale.setScalar(uniformScale);
  gltfScene.position.set(
    -rawCenter.x * uniformScale,
    -rawCenter.y * uniformScale,
    -rawCenter.z * uniformScale
  );
  
  pivot.add(gltfScene);
  slotGroup.add(pivot);
  return pivot;
}

function computeVisibleHeightAtZ(camera, zPos) {
  const distance = Math.abs(camera.position.z - zPos);
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  return 2 * Math.tan(vFov / 2) * distance;
}

export default function PlatformLogos({ className = '', style = {} }) {
  const containerRef = useRef(null);
  
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    let disposed = false;
    let rafId = null;
    let resizeRafId = null;
    
    const scene = new THREE.Scene();
    
    const initialWidth = Math.max(1, container.clientWidth);
    const initialHeight = Math.max(1, container.clientHeight);
    
    const camera = new THREE.PerspectiveCamera(
      CAMERA_FOV,
      initialWidth / initialHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, CAMERA_DISTANCE);
    
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialWidth, initialHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambientLight);
    
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3.5, 5, 6);
    scene.add(keyLight);
    
    const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.1);
    rimLight.position.set(-4, -2, -4);
    scene.add(rimLight);
    
    const androidSlot = new THREE.Group();
    const iosSlot = new THREE.Group();
    scene.add(androidSlot);
    scene.add(iosSlot);
    
    const updateSlotPositions = (width, height) => {
      const visibleHeight = computeVisibleHeightAtZ(camera, 0);
      const visibleWidth = visibleHeight * (width / Math.max(1, height));
      const slotScale = THREE.MathUtils.clamp(
        Math.min(visibleWidth / 3.4, visibleHeight / 5.2),
        0.55,
        1.35
      );
      
      androidSlot.position.set(0, visibleHeight * TOP_SLOT_Y_FRACTION, 0);
      iosSlot.position.set(0, visibleHeight * BOTTOM_SLOT_Y_FRACTION, 0);
      
      androidSlot.scale.setScalar(slotScale);
      iosSlot.scale.setScalar(slotScale);
    };
    
    updateSlotPositions(initialWidth, initialHeight);
    
    const slotsState = {
      android: {
        pivot: null,
        baseSpeed: ANDROID_SPIN_SPEED,
        dragVelocity: 0,
        dragging: false,
        lastX: 0,
      },
      ios: {
        pivot: null,
        baseSpeed: IOS_SPIN_SPEED,
        dragVelocity: 0,
        dragging: false,
        lastX: 0,
      },
    };
    
    const loader = new GLTFLoader();
    
    const loadSlotModel = (url, slotGroup, key) => {
      loader.load(
        url,
        (gltf) => {
          if (disposed) {
            disposeObject3D(gltf.scene);
            return;
          }
          slotsState[key].pivot = normalizeAndAttachModel(
            gltf.scene,
            slotGroup,
            SLOT_TARGET_SIZE
          );
        },
        undefined,
        (err) => {
          console.error(`Failed to load ${key} logo:`, err);
        }
      );
    };
    
    loadSlotModel(androidLogoUrl, androidSlot, 'android');
    loadSlotModel(appleLogoUrl, iosSlot, 'ios');
    
    const pickSlotFromPointer = (clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const relY = (clientY - rect.top) / Math.max(1, rect.height);
      return relY < 0.5 ? 'android' : 'ios';
    };
    
    let activeSlotKey = null;
    let activePointerId = null;
    
    const onPointerDown = (e) => {
      activePointerId = e.pointerId;
      activeSlotKey = pickSlotFromPointer(e.clientY);
      const slot = slotsState[activeSlotKey];
      slot.dragging = true;
      slot.lastX = e.clientX;
      slot.dragVelocity = 0;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    
    const onPointerMove = (e) => {
      if (!activeSlotKey || e.pointerId !== activePointerId) return;
      const slot = slotsState[activeSlotKey];
      if (!slot.dragging) return;
      
      const deltaX = e.clientX - slot.lastX;
      slot.lastX = e.clientX;
      
      const angularDelta = deltaX * DRAG_SENSITIVITY;
      if (slot.pivot) {
        slot.pivot.rotation.y += angularDelta;
      }
      slot.dragVelocity = angularDelta * 14;
    };
    
    const releasePointer = (e) => {
      if (e.pointerId !== activePointerId) return;
      if (activeSlotKey) {
        slotsState[activeSlotKey].dragging = false;
      }
      renderer.domElement.releasePointerCapture?.(e.pointerId);
      activeSlotKey = null;
      activePointerId = null;
    };
    
    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', releasePointer);
    domEl.addEventListener('pointercancel', releasePointer);
    
    let lastW = initialWidth;
    let lastH = initialHeight;
    
    const resizeObserver = new ResizeObserver((entries) => {
      if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = null;
        if (disposed) return;
        
        const entry = entries[0];
        const rawW = entry?.contentRect?.width ?? container.clientWidth;
        const rawH = entry?.contentRect?.height ?? container.clientHeight;
        if (rawW <= 0 || rawH <= 0) return;
        
        const width = Math.max(1, Math.round(rawW));
        const height = Math.max(1, Math.round(rawH));
        if (width === lastW && height === lastH) return;
        
        lastW = width;
        lastH = height;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        updateSlotPositions(width, height);
      });
    });
    resizeObserver.observe(container);
    
    let lastTime = performance.now();
    
    const animate = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      
      for (const key of ['android', 'ios']) {
        const slot = slotsState[key];
        if (!slot.pivot) continue;
        
        if (!slot.dragging) {
          slot.pivot.rotation.y += slot.dragVelocity * dt;
          slot.dragVelocity *= Math.pow(DRAG_DAMPING, dt * 60);
          if (Math.abs(slot.dragVelocity) < 0.001) {
            slot.dragVelocity = 0;
          }
        }
        
        // Rotación axial continua: nunca se detiene
        slot.pivot.rotation.y += slot.baseSpeed * dt;
      }
      
      renderer.render(scene, camera);
    };
    
    rafId = requestAnimationFrame(animate);
    
    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
      resizeObserver.disconnect();
      
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', releasePointer);
      domEl.removeEventListener('pointercancel', releasePointer);
      
      disposeObject3D(androidSlot);
      disposeObject3D(iosSlot);
      renderer.dispose();
      
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);
  
  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none overflow-hidden cursor-grab active:cursor-grabbing ${className}`.trim()}
      style={style}
      aria-label="Interactive Android and iOS 3D logos showcase"
    />
  );
}