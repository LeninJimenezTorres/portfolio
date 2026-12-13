import React, { useEffect, useRef, useState } from "react";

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

/**
 * ============================================================================
 * VARIABLES GLOBALES DE CONTROL (AJUSTA TODO DESDE AQUÍ)
 * ============================================================================
 */
export const SCENE_CONFIG = {
  // Proporción original del escenario para evitar distorsiones
  aspectRatio: "21 / 10",
  
  // Ajuste responsive en pantallas verticales (celulares en portrait)
  responsive: {
    rotateOnPortrait: true, // Rota automáticamente cuando height > width
    portraitAngleDeg: 90,   // 90 o -90 grados
    fillPortraitScreen: true, // Expande para cubrir todo el contenedor vertical sin huecos
  },
  
  // Controles maestros globales
  master: {
    enabled: true,
    speedMultiplier: 1.65,
    angleAmplitudeMultiplier: 1,
    moveAmplitudeMultiplier: 1,
    offsetX: 0,
    offsetY: 0,
    parentFollowRatio: 0.55,
  },
  
  // Contenedores padres independientes para Adam y Dios (coordenadas en % del lienzo)
  containers: {
    adamGroup: {
      x: 1, // Desplazamiento horizontal del bloque de Adam (%)
      y: 7, // Desplazamiento vertical del bloque de Adam (%)
      scale: 0.67, // Escala del bloque de Adam (ej. 1.15 para agrandar)
      origin: "25% 55%", // Punto de origen para escalar/posicionar el grupo
      zIndex: 2,
    },
    godGroup: {
      x: 5, // Desplazamiento horizontal del bloque de Dios (%)
      y: -7, // Desplazamiento vertical del bloque de Dios (%)
      scale: 0.85, // Escala del bloque de Dios (ej. 1.15 para agrandar)
      origin: "72% 45%", // Punto de origen para escalar/posicionar el grupo
      zIndex: 3,
    },
  },
  
  // Configuración individual de cada capa:
  // - group: "none" | "adamGroup" | "godGroup"
  // - pivot: [x%, y%] centro de rotación relativo a su contenedor
  layers: {
    background: {
      src: backgroundScene,
      alt: "Escenario de fondo",
      group: "none",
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
      zIndex: 2,
      pivot: [24, 72],
      baseOffset: [0, 0],
      rotRange: 0.35,
      moveRange: [0.08, 0.06],
      periodSec: 14,
      phase: 0.2,
      parent: null,
    },
    adamChest: {
      src: adamChest,
      alt: "Torso de Adam",
      group: "adamGroup",
      zIndex: 3,
      pivot: [16, 42],
      baseOffset: [0, 0],
      rotRange: 0.55,
      moveRange: [0.1, 0.12],
      periodSec: 12,
      phase: 0.8,
      parent: "adamBody",
    },
    adamHead: {
      src: adamHead,
      alt: "Cabeza de Adam",
      group: "adamGroup",
      zIndex: 4,
      pivot: [15, 22],
      baseOffset: [0, 0],
      rotRange: 1.1,
      moveRange: [0.08, 0.1],
      periodSec: 10,
      phase: 1.5,
      parent: "adamChest",
    },
    adamArm: {
      src: adamArm,
      alt: "Brazo superior de Adam",
      group: "adamGroup",
      zIndex: 5,
      pivot: [21, 26],
      baseOffset: [0, 0],
      rotRange: 0.9,
      moveRange: [0.12, 0.12],
      periodSec: 11,
      phase: 2.1,
      parent: "adamChest",
    },
    adamForearm: {
      src: adamForearm,
      alt: "Antebrazo de Adam",
      group: "adamGroup",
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
      zIndex: 7,
      pivot: [46.5, 15.5],
      baseOffset: [0, 0],
      rotRange: 1.6,
      moveRange: [0.16, 0.16],
      periodSec: 8.5,
      phase: 3.3,
      parent: "adamForearm",
    },
    
    // --- BLOQUE DERECHO: MANTO, ÁNGELES Y DIOS ---
    godBackground: {
      src: godBackground,
      alt: "Manto y ángeles",
      group: "godGroup",
      zIndex: 2,
      pivot: [74, 48],
      baseOffset: [0, 0],
      rotRange: 0.3,
      moveRange: [0.12, 0.1],
      periodSec: 15,
      phase: 0.5,
      parent: null,
    },
    godBody: {
      src: godBody,
      alt: "Cuerpo de Dios",
      group: "godGroup",
      zIndex: 3,
      pivot: [68, 36],
      baseOffset: [0, 0],
      rotRange: 0.45,
      moveRange: [0.12, 0.1],
      periodSec: 13,
      phase: 1.1,
      parent: "godBackground",
    },
    godHead: {
      src: godHead,
      alt: "Cabeza de Dios",
      group: "godGroup",
      zIndex: 4,
      pivot: [60.5, 22],
      baseOffset: [0, 0],
      rotRange: 1.0,
      moveRange: [0.08, 0.1],
      periodSec: 10.5,
      phase: 1.8,
      parent: "godBody",
    },
    godArm: {
      src: godArm,
      alt: "Brazo de Dios",
      group: "godGroup",
      zIndex: 5,
      pivot: [57.5, 32.5],
      baseOffset: [0, 0],
      rotRange: 0.85,
      moveRange: [0.12, 0.1],
      periodSec: 11.5,
      phase: 2.4,
      parent: "godBody",
    },
    godHandForearm: {
      src: godHandForearm,
      alt: "Antebrazo y mano de Dios",
      group: "godGroup",
      zIndex: 6,
      pivot: [52.2, 39.5],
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
      zIndex: 7,
      pivot: [76, 24],
      baseOffset: [0, 0],
      rotRange: 0.75,
      moveRange: [0.1, 0.1],
      periodSec: 12.5,
      phase: 3.8,
      parent: "godBackground",
    },
  },
};

const LAYER_KEYS = Object.keys(SCENE_CONFIG.layers);

function renderLayerElement(key, layerRefs) {
  const cfg = SCENE_CONFIG.layers[key];
  return (
    <img
      key={key}
      ref={(node) => {
        layerRefs.current[key] = node;
      }}
      src={cfg.src}
      alt={cfg.alt}
      draggable={false}
      className="creation-of-adam-layer"
      style={{
        zIndex: cfg.zIndex,
        transformOrigin: `${cfg.pivot[0]}% ${cfg.pivot[1]}%`,
      }}
    />
  );
}

export default function CreationOfAdam({
                                         className = "",
                                         style = {},
                                         forceRotate90 = null, // null = automático por orientación, true/false = forzar
                                       }) {
  const rootRef = useRef(null);
  const layerRefs = useRef({});
  const [boxSize, setBoxSize] = useState({ width: 0, height: 0 });
  
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    
    const updateSize = () => {
      setBoxSize({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };
    
    updateSize();
    
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }
    
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);
  
  useEffect(() => {
    let rafId;
    const startTime = performance.now();
    
    const animate = (now) => {
      const elapsedSec =
        ((now - startTime) / 1000) * SCENE_CONFIG.master.speedMultiplier;
      const computedMotion = {};
      
      for (const key of LAYER_KEYS) {
        const cfg = SCENE_CONFIG.layers[key];
        
        if (cfg.static || !SCENE_CONFIG.master.enabled) {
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
      
      rafId = requestAnimationFrame(animate);
    };
    
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);
  
  const isPortraitContainer =
    boxSize.width > 0 && boxSize.height > boxSize.width;
  
  const shouldRotate =
    forceRotate90 !== null
      ? forceRotate90
      : SCENE_CONFIG.responsive.rotateOnPortrait && isPortraitContainer;
  
  const angleDeg = shouldRotate ? SCENE_CONFIG.responsive.portraitAngleDeg : 0;
  
  // Al rotar 90°, el ancho y alto del stage interior se intercambian para llenar el contenedor
  const stageStyle =
    shouldRotate && SCENE_CONFIG.responsive.fillPortraitScreen && boxSize.width > 0
      ? {
        position: "absolute",
        top: "50%",
        left: "50%",
        width: `${boxSize.height}px`,
        height: `${boxSize.width}px`,
        transform: `translate(-50%, -50%) rotate(${angleDeg}deg)`,
        transformOrigin: "center center",
      }
      : {
        position: "relative",
        width: "100%",
        height: "100%",
        aspectRatio: SCENE_CONFIG.aspectRatio,
        transform: angleDeg ? `rotate(${angleDeg}deg)` : "none",
        transformOrigin: "center center",
      };
  
  const { adamGroup, godGroup } = SCENE_CONFIG.containers;
  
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
          object-fit: cover;
          pointer-events: none;
          will-change: transform;
          transform: translate3d(var(--tx, 0%), var(--ty, 0%), 0) rotate(var(--rot, 0deg));
        }
      `}</style>
      
      <div className="creation-of-adam-stage" style={stageStyle}>
        {/* Fondo estático */}
        {renderLayerElement("background", layerRefs)}
        
        {/* Contenedor padre de Adam */}
        <div
          className="creation-of-adam-group creation-of-adam-group--adam"
          style={{
            zIndex: adamGroup.zIndex,
            transformOrigin: adamGroup.origin,
            transform: `translate3d(${adamGroup.x}%, ${adamGroup.y}%, 0) scale(${adamGroup.scale})`,
          }}
        >
          {LAYER_KEYS.filter(
            (key) => SCENE_CONFIG.layers[key].group === "adamGroup"
          ).map((key) => renderLayerElement(key, layerRefs))}
        </div>
        
        {/* Contenedor padre de Dios */}
        <div
          className="creation-of-adam-group creation-of-adam-group--god"
          style={{
            zIndex: godGroup.zIndex,
            transformOrigin: godGroup.origin,
            transform: `translate3d(${godGroup.x}%, ${godGroup.y}%, 0) scale(${godGroup.scale})`,
          }}
        >
          {LAYER_KEYS.filter(
            (key) => SCENE_CONFIG.layers[key].group === "godGroup"
          ).map((key) => renderLayerElement(key, layerRefs))}
        </div>
      </div>
    </div>
  );
}