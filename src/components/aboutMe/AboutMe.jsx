import React, { useEffect, useRef } from 'react';

import skyVideo from '../../assets/AboutMe/sky.mp4';
import staticSceneImg from '../../assets/AboutMe/AboutMe_StaticScene.png';
import chestImg from '../../assets/AboutMe/AboutMe_Chest.png';
import headImg from '../../assets/AboutMe/AboutMe_Head.png';
import armImg from '../../assets/AboutMe/AboutMe_Arm.png';
import handImg from '../../assets/AboutMe/AboutMe_Hand.png';
import codeImg from '../../assets/AboutMe/AboutMe_Code.png';

// ============================================================================
// CONTROLES MAESTROS DE LA ESCENA
// ============================================================================
// Nota: Todas las coordenadas de pivote (pivotX, pivotY) están en porcentaje (%)
// respecto al lienzo completo (16:9) para garantizar responsividad absoluta.
// ============================================================================

export const SCENE_Z_INDEX = {
  sky: 1,
  code: 2,
  staticScene: 3,
  chestGroup: 4, // Controla la profundidad del torso y sus hijos (cabeza, brazo, mano)
  head: 2,       // Z-index interno relativo dentro de chestGroup
  arm: 3,        // Z-index interno relativo dentro de chestGroup
  hand: 2,       // Z-index interno relativo dentro de armGroup
};

export const SCENE_CONFIG = {
  chest: {
    pivotX: 31.5,       // Base de la espalda / cintura
    pivotY: 79.0,
    minAngle: -1.2,     // Grados de inclinación hacia atrás (inhalar)
    maxAngle: 1.4,      // Grados de inclinación hacia adelante (exhalar)
    duration: 4.8,      // Duración de un ciclo completo en segundos
    phaseOffset: 0,     // Desfase inicial en radianes
  },
  head: {
    pivotX: 40.5,       // Base del cuello
    pivotY: 42.0,
    minAngle: -2.0,     // Levanta ligeramente la mirada
    maxAngle: 2.5,      // Asiente hacia la pantalla
    duration: 5.5,
    phaseOffset: 0.8,
  },
  arm: {
    pivotX: 31.0,       // Articulación del hombro
    pivotY: 47.0,
    minAngle: -1.8,
    maxAngle: 2.2,
    duration: 3.2,
    phaseOffset: 0.4,
  },
  hand: {
    pivotX: 50.8,       // Articulación de la muñeca
    pivotY: 73.5,
    minAngle: -3.5,     // Movimiento sutil de tecleo
    maxAngle: 3.0,
    duration: 1.4,
    phaseOffset: 1.2,
  },
  code: {
    pivotX: 103.0,       // Centro del monitor CRT
    pivotY: 40.0,
    scaleX: 0.4,          // Escala horizontal de la imagen de código
    scaleY: 0.4,          // Escala vertical de la imagen de código
    minY: -0.2,         // Desplazamiento vertical superior (%)
    maxY: 2.6,          // Desplazamiento vertical inferior (%)
    duration: 6.0,      // Velocidad del scroll de código
    phaseOffset: 0,
  },
};

const BASE_ASPECT_RATIO = 16 / 9;

// ============================================================================
// FUNCIONES AUXILIARES DE CINEMÁTICA Y ESCALA
// ============================================================================

/**
 * Calcula una oscilación sinusoidal suave entre min y max según el tiempo transcurrido.
 */
const calculateOscillation = (elapsedSeconds, { min, max, duration, phaseOffset = 0 }) => {
  if (duration <= 0) return (min + max) / 2;
  const angularFrequency = (2 * Math.PI) / duration;
  const normalizedWave = (Math.sin(elapsedSeconds * angularFrequency + phaseOffset) + 1) / 2;
  return min + normalizedWave * (max - min);
};

/**
 * Calcula las dimensiones (en px) del lienzo 16:9 para cubrir todo el contenedor
 * padre sin distorsión (modo cover) en cualquier relación de aspecto.
 */
const calculateCoverStageSize = (containerWidth, containerHeight) => {
  if (containerWidth <= 0 || containerHeight <= 0) {
    return { width: 0, height: 0 };
  }
  const containerRatio = containerWidth / containerHeight;
  
  if (containerRatio > BASE_ASPECT_RATIO) {
    // Contenedor más ancho que 16:9: ajustar al ancho y crecer en alto
    return {
      width: containerWidth,
      height: containerWidth / BASE_ASPECT_RATIO,
    };
  }
  
  // Contenedor más alto o cuadrado que 16:9 (móvil, tablet vertical, etc.): ajustar al alto y crecer en ancho
  return {
    width: containerHeight * BASE_ASPECT_RATIO,
    height: containerHeight,
  };
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

const AboutMe = () => {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  
  // Referencias directas al DOM para mutar transformaciones a 60fps sin re-renders de React
  const chestRef = useRef(null);
  const headRef = useRef(null);
  const armRef = useRef(null);
  const handRef = useRef(null);
  const codeRef = useRef(null);
  
  // Ajuste de escala tipo "cover" según el tamaño real del contenedor padre
  useEffect(() => {
    const containerEl = containerRef.current;
    const stageEl = stageRef.current;
    if (!containerEl || !stageEl) return;
    
    const applyCoverDimensions = () => {
      const rect = containerEl.getBoundingClientRect();
      const { width, height } = calculateCoverStageSize(rect.width, rect.height);
      stageEl.style.width = `${width}px`;
      stageEl.style.height = `${height}px`;
    };
    
    applyCoverDimensions();
    
    const resizeObserver = new ResizeObserver(applyCoverDimensions);
    resizeObserver.observe(containerEl);
    window.addEventListener('resize', applyCoverDimensions);
    
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', applyCoverDimensions);
    };
  }, []);
  
  useEffect(() => {
    let animationFrameId = null;
    let isVisible = true;
    const startTime = performance.now();
    
    const updateTransforms = (now) => {
      if (!isVisible) return;
      
      const elapsedSeconds = (now - startTime) / 1000;
      
      // 1. Oscilación del pecho (Padre raíz del personaje)
      if (chestRef.current) {
        const angle = calculateOscillation(elapsedSeconds, {
          min: SCENE_CONFIG.chest.minAngle,
          max: SCENE_CONFIG.chest.maxAngle,
          duration: SCENE_CONFIG.chest.duration,
          phaseOffset: SCENE_CONFIG.chest.phaseOffset,
        });
        chestRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      }
      
      // 2. Oscilación de la cabeza (Hijo de Chest)
      if (headRef.current) {
        const angle = calculateOscillation(elapsedSeconds, {
          min: SCENE_CONFIG.head.minAngle,
          max: SCENE_CONFIG.head.maxAngle,
          duration: SCENE_CONFIG.head.duration,
          phaseOffset: SCENE_CONFIG.head.phaseOffset,
        });
        headRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      }
      
      // 3. Oscilación del brazo (Hijo de Chest)
      if (armRef.current) {
        const angle = calculateOscillation(elapsedSeconds, {
          min: SCENE_CONFIG.arm.minAngle,
          max: SCENE_CONFIG.arm.maxAngle,
          duration: SCENE_CONFIG.arm.duration,
          phaseOffset: SCENE_CONFIG.arm.phaseOffset,
        });
        armRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      }
      
      // 4. Oscilación de la mano (Hijo de Arm)
      if (handRef.current) {
        const angle = calculateOscillation(elapsedSeconds, {
          min: SCENE_CONFIG.hand.minAngle,
          max: SCENE_CONFIG.hand.maxAngle,
          duration: SCENE_CONFIG.hand.duration,
          phaseOffset: SCENE_CONFIG.hand.phaseOffset,
        });
        handRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      }
      
      // 5. Desplazamiento vertical y escala del código en el monitor
      if (codeRef.current) {
        const translateY = calculateOscillation(elapsedSeconds, {
          min: SCENE_CONFIG.code.minY,
          max: SCENE_CONFIG.code.maxY,
          duration: SCENE_CONFIG.code.duration,
          phaseOffset: SCENE_CONFIG.code.phaseOffset,
        });
        const { scaleX, scaleY } = SCENE_CONFIG.code;
        codeRef.current.style.transform = `translate3d(0, ${translateY.toFixed(3)}%, 0) scale(${scaleX}, ${scaleY})`;
      }
      
      animationFrameId = requestAnimationFrame(updateTransforms);
    };
    
    // Pausa animación y video cuando el componente no está en pantalla
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          videoRef.current?.play().catch(() => {});
          cancelAnimationFrame(animationFrameId);
          animationFrameId = requestAnimationFrame(updateTransforms);
        } else {
          videoRef.current?.pause();
          cancelAnimationFrame(animationFrameId);
        }
      },
      { threshold: 0.05 }
    );
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    animationFrameId = requestAnimationFrame(updateTransforms);
    
    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, []);
  
  // Estilos base compartidos para mantener proporciones idénticas en cualquier contenedor padre
  const fullLayerStyle = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    userSelect: 'none',
  };
  
  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#0f0d0b',
      }}
    >
      {/* Lienzo interno 16:9 centrado y escalado proporcionalmente para cubrir el padre */}
      <div
        ref={stageRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        {/* CAPA 1: Video de fondo (cielo a través de la ventana) */}
        <video
          ref={videoRef}
          src={skyVideo}
          autoPlay
          loop
          muted
          playsInline
          style={{
            ...fullLayerStyle,
            objectFit: 'cover',
            zIndex: SCENE_Z_INDEX.sky,
          }}
        />
        
        {/* CAPA 2: Código en la pantalla CRT (desplazamiento vertical detrás del marco del monitor) */}
        <div
          ref={codeRef}
          style={{
            ...fullLayerStyle,
            zIndex: SCENE_Z_INDEX.code,
            transformOrigin: `${SCENE_CONFIG.code.pivotX}% ${SCENE_CONFIG.code.pivotY}%`,
            willChange: 'transform',
          }}
        >
          <img
            src={codeImg}
            alt=""
            draggable={false}
            style={fullLayerStyle}
          />
        </div>
        
        {/* CAPA 3: Escena estática (habitación, escritorio, monitor recortado, ventana recortada) */}
        <img
          src={staticSceneImg}
          alt="Programador en estudio clásico"
          draggable={false}
          style={{
            ...fullLayerStyle,
            zIndex: SCENE_Z_INDEX.staticScene,
          }}
        />
        
        {/* CAPA 4: Jerarquía articulada del personaje (Pecho -> Cabeza + Brazo -> Mano) */}
        <div
          ref={chestRef}
          style={{
            ...fullLayerStyle,
            zIndex: SCENE_Z_INDEX.chestGroup,
            transformOrigin: `${SCENE_CONFIG.chest.pivotX}% ${SCENE_CONFIG.chest.pivotY}%`,
            willChange: 'transform',
          }}
        >
          {/* Torso / Chaleco */}
          <img
            src={chestImg}
            alt=""
            draggable={false}
            style={{ ...fullLayerStyle, zIndex: 1 }}
          />
          
          {/* Cabeza (Hija de Chest) */}
          <div
            ref={headRef}
            style={{
              ...fullLayerStyle,
              zIndex: SCENE_Z_INDEX.head,
              transformOrigin: `${SCENE_CONFIG.head.pivotX}% ${SCENE_CONFIG.head.pivotY}%`,
              willChange: 'transform',
            }}
          >
            <img
              src={headImg}
              alt=""
              draggable={false}
              style={fullLayerStyle}
            />
          </div>
          
          {/* Brazo (Hijo de Chest) */}
          <div
            ref={armRef}
            style={{
              ...fullLayerStyle,
              zIndex: SCENE_Z_INDEX.arm,
              transformOrigin: `${SCENE_CONFIG.arm.pivotX}% ${SCENE_CONFIG.arm.pivotY}%`,
              willChange: 'transform',
            }}
          >
            <img
              src={armImg}
              alt=""
              draggable={false}
              style={{ ...fullLayerStyle, zIndex: 1 }}
            />
            
            {/* Mano (Hija de Arm) */}
            <div
              ref={handRef}
              style={{
                ...fullLayerStyle,
                zIndex: SCENE_Z_INDEX.hand,
                transformOrigin: `${SCENE_CONFIG.hand.pivotX}% ${SCENE_CONFIG.hand.pivotY}%`,
                willChange: 'transform',
              }}
            >
              <img
                src={handImg}
                alt=""
                draggable={false}
                style={fullLayerStyle}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(AboutMe);