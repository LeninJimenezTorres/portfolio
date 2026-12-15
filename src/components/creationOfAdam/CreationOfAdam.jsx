import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import backgroundScene from "../../assets/CreationOfAdam/BackgroundScene.jpeg";
import adamBody from "../../assets/CreationOfAdam/Adam_Body.png";
import adamChest from "../../assets/CreationOfAdam/Adam_Chest.png";
import adamHead from "../../assets/CreationOfAdam/Adam_Head.png";
import adamArm from "../../assets/CreationOfAdam/Adam_Arm.png";
import adamForearm from "../../assets/CreationOfAdam/Adam_Forearm.png";
import adamHand from "../../assets/CreationOfAdam/Adam_Hand.png";

import godBackground from "../../assets/CreationOfAdam/God_Background.png";
import godSupportArm from "../../assets/CreationOfAdam/God_SupportArm.png";
import godBody from "../../assets/CreationOfAdam/God_Body.png";
import godHead from "../../assets/CreationOfAdam/God_Head.png";
import godArm from "../../assets/CreationOfAdam/God_Arm.png";
import godHandForearm from "../../assets/CreationOfAdam/God_Hand_Forearm.png";
import { useIsExposed } from "../stackSelector/useIsExposed";

/**
 * ============================================================================
 * VARIABLES GLOBALES DE ZOOM INICIAL
 * ============================================================================
 */
export const ZOOM_ENABLED = true;
export const ZOOM_START_SCALE = 5; // 500%
export const ZOOM_END_SCALE = 1; // 100% (tamaño original)
export const ZOOM_DELAY_SEC = 1; // Tiempo de lanzamiento (segundos)
export const ZOOM_DURATION_SEC = 7; // Duración de la reducción (segundos)
export const ZOOM_ORIGIN = "50% 50%"; // Punto central del componente

/**
 * ============================================================================
 * CONFIGURACIÓN DECLARATIVA DE LA ESCENA
 * ============================================================================
 */
export const SCENE_CONFIG = {
  aspectRatio: "21 / 10",
  
  progressiveLoading: {
    enabled: true,
    // Orden por prioridad de red para no saturar conexiones iniciales en móvil/GH Pages
    priorityOrder: [
      "background",
      "adamBody",
      "godBackground",
      "adamChest",
      "godBody",
      "adamHead",
      "godHead",
      "adamArm",
      "godArm",
      "godSupportArm",
      "adamForearm",
      "godHandForearm",
      "adamHand",
    ],
    staggerMs: 65,
  },
  
  responsive: {
    rotateOnPortrait: true,
    portraitAngleDeg: 90,
    fillPortraitScreen: true,
  },
  
  master: {
    enabled: true,
    pauseWhenOffscreen: true,
    respectReducedMotion: true,
    speedMultiplier: 1.65,
    angleAmplitudeMultiplier: 1,
    moveAmplitudeMultiplier: 1,
    offsetX: 0,
    offsetY: 0,
    parentFollowRatio: 0.55,
  },
  
  containers: {
    adamGroup: {
      x: 1,
      y: 7,
      scale: 0.67,
      origin: "25% 55%",
      zIndex: 2,
    },
    godGroup: {
      x: 5,
      y: -7,
      scale: 0.85,
      origin: "72% 45%",
      zIndex: 3,
    },
  },
  
  layers: {
    background: {
      src: backgroundScene,
      alt: "Escenario de fondo",
      group: "none",
      fit: "cover",
      zIndex: 1,
      static: true,
      pivot: [50, 50],
      baseOffset: [0, 0],
      rotRange: 0,
      moveRange: [0, 0],
      periodSec: 20,
      phase: 0,
      parent: null,
    },
    
    // --- BLOQUE IZQUIERDO: ADAM ---
    adamBody: {
      src: adamBody,
      alt: "Cuerpo y piernas de Adam",
      group: "adamGroup",
      fit: "contain",
      zIndex: 2,
      pivot: [24, 72],
      baseOffset: [0, 0],
      rotRange: 0.85,
      moveRange: [0.1, 0.06],
      periodSec: 14,
      phase: 0.2,
      parent: null,
    },
    adamChest: {
      src: adamChest,
      alt: "Torso de Adam",
      group: "adamGroup",
      fit: "contain",
      zIndex: 3,
      pivot: [16, 42],
      baseOffset: [0, 0],
      rotRange: 0.75,
      moveRange: [0.4, 0.17],
      periodSec: 12,
      phase: 0.8,
      parent: "adamBody",
    },
    adamHead: {
      src: adamHead,
      alt: "Cabeza de Adam",
      group: "adamGroup",
      fit: "contain",
      zIndex: 4,
      pivot: [15, 22],
      baseOffset: [0, 0],
      rotRange: 3.3,
      moveRange: [0.1, 0.2],
      periodSec: 10,
      phase: 1.2,
      parent: "adamChest",
    },
    adamArm: {
      src: adamArm,
      alt: "Brazo superior de Adam",
      group: "adamGroup",
      fit: "contain",
      zIndex: 5,
      pivot: [21, 26],
      baseOffset: [0, 0],
      rotRange: 0.9,
      moveRange: [0.12, 0.32],
      periodSec: 11,
      phase: 2.1,
      parent: "adamChest",
    },
    adamForearm: {
      src: adamForearm,
      alt: "Antebrazo de Adam",
      group: "adamGroup",
      fit: "contain",
      zIndex: 6,
      pivot: [33.5, 27.5],
      baseOffset: [0, 0],
      rotRange: 1.25,
      moveRange: [0.14, 0.14],
      periodSec: 9.5,
      phase: 2.7,
      parent: "adamArm",
    },
    adamHand: {
      src: adamHand,
      alt: "Mano de Adam",
      group: "adamGroup",
      fit: "contain",
      zIndex: 7,
      pivot: [47.5, 15.5],
      baseOffset: [0, 0],
      rotRange: 3.6,
      moveRange: [0.13, 0.10],
      periodSec: 8.5,
      phase: 3.3,
      parent: "adamForearm",
    },
    
    // --- BLOQUE DERECHO: MANTO, ÁNGELES Y DIOS ---
    godBackground: {
      src: godBackground,
      alt: "Manto y ángeles",
      group: "godGroup",
      fit: "contain",
      zIndex: 2,
      pivot: [74, 48],
      baseOffset: [0, 0],
      rotRange: 0.95,
      moveRange: [0.12, 0.1],
      periodSec: 15,
      phase: 0.5,
      parent: null,
    },
    godBody: {
      src: godBody,
      alt: "Cuerpo de Dios",
      group: "godGroup",
      fit: "contain",
      zIndex: 3,
      pivot: [68, 36],
      baseOffset: [0, 0],
      rotRange: 0.65,
      moveRange: [0.12, 0.1],
      periodSec: 13,
      phase: 1.1,
      parent: "godBackground",
    },
    godHead: {
      src: godHead,
      alt: "Cabeza de Dios",
      group: "godGroup",
      fit: "contain",
      zIndex: 4,
      pivot: [60.5, 22],
      baseOffset: [0, 0],
      rotRange: 2.0,
      moveRange: [0.08, 0.1],
      periodSec: 10.5,
      phase: 1.8,
      parent: "godBody",
    },
    godArm: {
      src: godArm,
      alt: "Brazo de Dios",
      group: "godGroup",
      fit: "contain",
      zIndex: 5,
      pivot: [57.5, 32.5],
      baseOffset: [0, 0],
      rotRange: 0.85,
      moveRange: [0.15, 0.1],
      periodSec: 11.5,
      phase: 2.4,
      parent: "godBody",
    },
    godHandForearm: {
      src: godHandForearm,
      alt: "Antebrazo y mano de Dios",
      group: "godGroup",
      fit: "contain",
      zIndex: 6,
      pivot: [57.2, 39.5],
      baseOffset: [0, 0],
      rotRange: 1.35,
      moveRange: [0.15, 0.14],
      periodSec: 9,
      phase: 3.0,
      parent: "godArm",
    },
    godSupportArm: {
      src: godSupportArm,
      alt: "Ángel y brazo de soporte",
      group: "godGroup",
      fit: "contain",
      zIndex: 7,
      pivot: [76, 24],
      baseOffset: [0, 0],
      rotRange: 0.75,
      moveRange: [0.2, 0.0],
      periodSec: 12.5,
      phase: 3.8,
      parent: "godBackground",
    },
  },
};

const ALL_LAYER_KEYS = Object.keys(SCENE_CONFIG.layers);
const ADAM_LAYER_KEYS = ALL_LAYER_KEYS.filter(
  (k) => SCENE_CONFIG.layers[k].group === "adamGroup"
);
const GOD_LAYER_KEYS = ALL_LAYER_KEYS.filter(
  (k) => SCENE_CONFIG.layers[k].group === "godGroup"
);

function useContainerMetrics(rootRef) {
  const [metrics, setMetrics] = useState({ width: 0, height: 0, isVisible: true });
  
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    
    const updateSize = () => {
      setMetrics((prev) => {
        const width = el.clientWidth;
        const height = el.clientHeight;
        if (prev.width === width && prev.height === height) return prev;
        return { ...prev, width, height };
      });
    };
    
    updateSize();
    
    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(el);
    } else {
      window.addEventListener("resize", updateSize);
    }
    
    let intersectionObserver = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          const visible = Boolean(entry?.isIntersecting);
          setMetrics((prev) =>
            prev.isVisible === visible ? prev : { ...prev, isVisible: visible }
          );
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(el);
    }
    
    return () => {
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [rootRef]);
  
  return metrics;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  
  return reduced;
}

function useProgressiveLayerKeys(enabled, isVisible) {
  const priorityList = SCENE_CONFIG.progressiveLoading.priorityOrder;
  const [unlockedCount, setUnlockedCount] = useState(() =>
    enabled ? Math.min(3, priorityList.length) : priorityList.length
  );
  
  useEffect(() => {
    if (!enabled) {
      setUnlockedCount(priorityList.length);
      return undefined;
    }
    if (!isVisible) return undefined;
    if (unlockedCount >= priorityList.length) return undefined;
    
    const timer = window.setTimeout(() => {
      setUnlockedCount((c) => Math.min(c + 2, priorityList.length));
    }, SCENE_CONFIG.progressiveLoading.staggerMs);
    
    return () => window.clearTimeout(timer);
  }, [enabled, isVisible, unlockedCount, priorityList.length]);
  
  return useMemo(() => {
    const activeSet = new Set(priorityList.slice(0, unlockedCount));
    return ALL_LAYER_KEYS.filter((key) => activeSet.has(key));
  }, [priorityList, unlockedCount]);
}

const SceneLayer = React.memo(function SceneLayer({ layerKey, registerRef }) {
  const cfg = SCENE_CONFIG.layers[layerKey];
  const objectFit = cfg.fit ?? (layerKey === "background" ? "cover" : "contain");
  
  const refCallback = useMemo(
    () => (node) => registerRef(layerKey, node),
    [layerKey, registerRef]
  );
  
  return (
    <img
      ref={refCallback}
      src={cfg.src}
      alt={cfg.alt}
      loading={layerKey === "background" ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className="creation-of-adam-layer"
      style={{
        zIndex: cfg.zIndex,
        objectFit,
        transformOrigin: `${cfg.pivot[0]}% ${cfg.pivot[1]}%`,
      }}
    />
  );
});

function CreationOfAdam({
                          className = "",
                          style = {},
                          forceRotate90 = null,
                          onZoomOutComplete,
                        }) {
  const rootRef = useRef(null);
  const layerRefs = useRef({});
  const zoomCompletedRef = useRef(false);
  const isExposed = useIsExposed(rootRef);
  const [zoomStarted, setZoomStarted] = useState(false);
  
  const registerLayerRef = useMemo(
    () => (key, node) => {
      layerRefs.current[key] = node;
    },
    []
  );
  
  const { width, height, isVisible } = useContainerMetrics(rootRef);
  const prefersReducedMotion = usePrefersReducedMotion();
  const visibleLayerKeys = useProgressiveLayerKeys(
    SCENE_CONFIG.progressiveLoading.enabled,
    isVisible
  );
  
  const activeLayerSet = useMemo(
    () => new Set(visibleLayerKeys),
    [visibleLayerKeys]
  );
  
  const shouldAnimate =
    SCENE_CONFIG.master.enabled &&
    (!SCENE_CONFIG.master.respectReducedMotion || !prefersReducedMotion) &&
    (!SCENE_CONFIG.master.pauseWhenOffscreen || isVisible);
  
  const notifyZoomOutComplete = useCallback(() => {
    if (zoomCompletedRef.current) return;
    zoomCompletedRef.current = true;
    onZoomOutComplete?.();
  }, [onZoomOutComplete]);
  
  // Lanza el zoom-out únicamente cuando el componente está enfocado/expuesto
  useEffect(() => {
    if (!ZOOM_ENABLED || zoomStarted) return undefined;
    if (SCENE_CONFIG.master.respectReducedMotion && prefersReducedMotion) {
      setZoomStarted(true);
      return undefined;
    }
    if (!isExposed) return undefined;
    
    const timer = window.setTimeout(() => {
      setZoomStarted(true);
    }, ZOOM_DELAY_SEC * 1000);
    
    return () => window.clearTimeout(timer);
  }, [isExposed, zoomStarted, prefersReducedMotion]);
  
  // Respaldo por si prefers-reduced-motion está activo o el navegador omite transitionend
  useEffect(() => {
    if (!zoomStarted || zoomCompletedRef.current) return undefined;
    
    if (!ZOOM_ENABLED || (SCENE_CONFIG.master.respectReducedMotion && prefersReducedMotion)) {
      notifyZoomOutComplete();
      return undefined;
    }
    
    const fallbackTimer = window.setTimeout(() => {
      notifyZoomOutComplete();
    }, ZOOM_DURATION_SEC * 1000 + 150);
    
    return () => window.clearTimeout(fallbackTimer);
  }, [zoomStarted, prefersReducedMotion, notifyZoomOutComplete]);
  
  const handleZoomTransitionEnd = useCallback(
    (e) => {
      if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
      notifyZoomOutComplete();
    },
    [notifyZoomOutComplete]
  );
  
  useEffect(() => {
    let rafId = null;
    const startTime = performance.now();
    
    const applyStaticOrReset = () => {
      for (const key of ALL_LAYER_KEYS) {
        const el = layerRefs.current[key];
        if (!el) continue;
        const cfg = SCENE_CONFIG.layers[key];
        const x = SCENE_CONFIG.master.offsetX + cfg.baseOffset[0];
        const y = SCENE_CONFIG.master.offsetY + cfg.baseOffset[1];
        el.style.setProperty("--tx", `${x.toFixed(4)}%`);
        el.style.setProperty("--ty", `${y.toFixed(4)}%`);
        el.style.setProperty("--rot", "0deg");
      }
    };
    
    if (!shouldAnimate) {
      applyStaticOrReset();
      return undefined;
    }
    
    const animate = (now) => {
      const elapsedSec =
        ((now - startTime) / 1000) * SCENE_CONFIG.master.speedMultiplier;
      const computedMotion = {};
      
      for (const key of ALL_LAYER_KEYS) {
        const cfg = SCENE_CONFIG.layers[key];
        
        if (cfg.static) {
          computedMotion[key] = {
            x: SCENE_CONFIG.master.offsetX + cfg.baseOffset[0],
            y: SCENE_CONFIG.master.offsetY + cfg.baseOffset[1],
            rot: 0,
          };
        } else {
          const omega = (Math.PI * 2) / Math.max(cfg.periodSec, 0.1);
          const wave = Math.sin(elapsedSec * omega + cfg.phase);
          
          let x =
            SCENE_CONFIG.master.offsetX +
            cfg.baseOffset[0] +
            wave * cfg.moveRange[0] * SCENE_CONFIG.master.moveAmplitudeMultiplier;
          
          let y =
            SCENE_CONFIG.master.offsetY +
            cfg.baseOffset[1] +
            Math.cos(elapsedSec * omega + cfg.phase) *
            cfg.moveRange[1] *
            SCENE_CONFIG.master.moveAmplitudeMultiplier;
          
          const rot =
            wave * cfg.rotRange * SCENE_CONFIG.master.angleAmplitudeMultiplier;
          
          if (cfg.parent && computedMotion[cfg.parent]) {
            x +=
              computedMotion[cfg.parent].x * SCENE_CONFIG.master.parentFollowRatio;
            y +=
              computedMotion[cfg.parent].y * SCENE_CONFIG.master.parentFollowRatio;
          }
          
          computedMotion[key] = { x, y, rot };
        }
        
        const el = layerRefs.current[key];
        if (el) {
          const m = computedMotion[key];
          el.style.setProperty("--tx", `${m.x.toFixed(4)}%`);
          el.style.setProperty("--ty", `${m.y.toFixed(4)}%`);
          el.style.setProperty("--rot", `${m.rot.toFixed(4)}deg`);
        }
      }
      
      rafId = window.requestAnimationFrame(animate);
    };
    
    rafId = window.requestAnimationFrame(animate);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [shouldAnimate]);
  
  const stageStyle = useMemo(() => {
    const isPortrait = width > 0 && height > width;
    const rotate =
      forceRotate90 !== null
        ? forceRotate90
        : SCENE_CONFIG.responsive.rotateOnPortrait && isPortrait;
    const angleDeg = rotate ? SCENE_CONFIG.responsive.portraitAngleDeg : 0;
    
    // En contenedores cuadrados/verticales sin rotación forzada, evitamos mezclar height:100% con aspect-ratio
    if (rotate && SCENE_CONFIG.responsive.fillPortraitScreen && width > 0) {
      return {
        position: "absolute",
        top: "50%",
        left: "50%",
        width: `${height}px`,
        height: `${width}px`,
        transform: `translate(-50%, -50%) rotate(${angleDeg}deg)`,
        transformOrigin: "center center",
      };
    }
    
    const isSquareish =
      width > 0 && height > 0 && Math.abs(width / height - 1) < 0.25;
    
    return {
      position: "relative",
      width: "100%",
      height: isSquareish ? "auto" : "100%",
      aspectRatio: SCENE_CONFIG.aspectRatio,
      transform: angleDeg ? `rotate(${angleDeg}deg)` : "none",
      transformOrigin: "center center",
    };
  }, [width, height, forceRotate90]);
  
  const currentZoomScale =
    !ZOOM_ENABLED || zoomStarted ? ZOOM_END_SCALE : ZOOM_START_SCALE;
  
  const { adamGroup, godGroup } = SCENE_CONFIG.containers;
  
  const adamKeysToRender = useMemo(
    () => ADAM_LAYER_KEYS.filter((k) => activeLayerSet.has(k)),
    [activeLayerSet]
  );
  const godKeysToRender = useMemo(
    () => GOD_LAYER_KEYS.filter((k) => activeLayerSet.has(k)),
    [activeLayerSet]
  );
  
  return (
    <div
      ref={rootRef}
      className={`creation-of-adam-root ${className}`}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        maxWidth: "100%",
        overflow: "hidden",
        userSelect: "none",
        ...style,
      }}
    >
      <style>{`
        .creation-of-adam-zoom-wrap {
          width: 100%;
          height: 100%;
          transform-origin: ${ZOOM_ORIGIN};
          transition: transform ${ZOOM_DURATION_SEC}s ease-out;
          will-change: transform;
        }

        .creation-of-adam-stage {
          position: relative;
          overflow: hidden;
        }

        .creation-of-adam-group {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          will-change: transform;
        }

        .creation-of-adam-layer {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          will-change: transform;
          transform: translate3d(var(--tx, 0%), var(--ty, 0%), 0) rotate(var(--rot, 0deg));
        }
      `}</style>
      
      <div
        className="creation-of-adam-zoom-wrap"
        style={{ transform: `scale(${currentZoomScale})` }}
        onTransitionEnd={handleZoomTransitionEnd}
      >
        <div className="creation-of-adam-stage" style={stageStyle}>
          {activeLayerSet.has("background") && (
            <SceneLayer layerKey="background" registerRef={registerLayerRef} />
          )}
          
          <div
            className="creation-of-adam-group creation-of-adam-group--adam"
            style={{
              zIndex: adamGroup.zIndex,
              transformOrigin: adamGroup.origin,
              transform: `translate3d(${adamGroup.x}%, ${adamGroup.y}%, 0) scale(${adamGroup.scale})`,
            }}
          >
            {adamKeysToRender.map((key) => (
              <SceneLayer
                key={key}
                layerKey={key}
                registerRef={registerLayerRef}
              />
            ))}
          </div>
          
          <div
            className="creation-of-adam-group creation-of-adam-group--god"
            style={{
              zIndex: godGroup.zIndex,
              transformOrigin: godGroup.origin,
              transform: `translate3d(${godGroup.x}%, ${godGroup.y}%, 0) scale(${godGroup.scale})`,
            }}
          >
            {godKeysToRender.map((key) => (
              <SceneLayer
                key={key}
                layerKey={key}
                registerRef={registerLayerRef}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default React.memo(CreationOfAdam);
