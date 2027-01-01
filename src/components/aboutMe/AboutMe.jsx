// src/components/aboutMe/AboutMe.jsx
import React, { useEffect, useRef } from 'react';

import skyVideo from '../../assets/AboutMe/sky.mp4';
import staticSceneImg from '../../assets/AboutMe/AboutMe_StaticScene.png';
import chestImg from '../../assets/AboutMe/AboutMe_Chest.png';
import headImg from '../../assets/AboutMe/AboutMe_Head.png';
import armImg from '../../assets/AboutMe/AboutMe_Arm.png';
import handImg from '../../assets/AboutMe/AboutMe_Hand.png';
import codeImg from '../../assets/AboutMe/AboutMe_Code.png';
import { Z_INDEX_ABOUT_ME } from "../../constants/zIndexComponents";
import { useIsExposed } from "../../hooks/useIsExposed";

export const SCENE_Z_INDEX = {
  sky: 1,
  code: 2,
  staticScene: 3,
  chestGroup: 4,
  head: 2,
  arm: 3,
  hand: 2,
};

export const SCENE_CONFIG = {
  chest: {
    pivotX: 31.5,
    pivotY: 79.0,
    minAngle: -1.2,
    maxAngle: 1.4,
    duration: 4.8,
    phaseOffset: 0,
  },
  head: {
    pivotX: 40.5,
    pivotY: 42.0,
    minAngle: -2.0,
    maxAngle: 2.5,
    duration: 5.5,
    phaseOffset: 0.8,
  },
  arm: {
    pivotX: 31.0,
    pivotY: 47.0,
    minAngle: -1.8,
    maxAngle: 2.2,
    duration: 3.2,
    phaseOffset: 0.4,
  },
  hand: {
    pivotX: 50.8,
    pivotY: 73.5,
    minAngle: -3.5,
    maxAngle: 3.0,
    duration: 1.4,
    phaseOffset: 1.2,
  },
  code: {
    pivotX: 103.0,
    pivotY: 40.0,
    scaleX: 0.4,
    scaleY: 0.4,
    minY: -0.2,
    maxY: 2.6,
    duration: 6.0,
    phaseOffset: 0,
  },
};

const BASE_ASPECT_RATIO = 16 / 9;
const TIME_SHOW_COMPONENT = 1500;

const calculateOscillation = (elapsedSeconds, { min, max, duration, phaseOffset = 0 }) => {
  if (duration <= 0) return (min + max) / 2;
  const angularFrequency = (2 * Math.PI) / duration;
  const normalizedWave = (Math.sin(elapsedSeconds * angularFrequency + phaseOffset) + 1) / 2;
  return min + normalizedWave * (max - min);
};

const calculateCoverStageSize = (containerWidth, containerHeight) => {
  if (containerWidth <= 0 || containerHeight <= 0) {
    return { width: 0, height: 0 };
  }
  const containerRatio = containerWidth / containerHeight;
  
  if (containerRatio > BASE_ASPECT_RATIO) {
    return {
      width: containerWidth,
      height: containerWidth / BASE_ASPECT_RATIO,
    };
  }
  
  return {
    width: containerHeight * BASE_ASPECT_RATIO,
    height: containerHeight,
  };
};

const AboutMe = ({ onAboutMeShowCompleted }) => {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  
  const isExposed = useIsExposed(containerRef);
  
  const chestRef = useRef(null);
  const headRef = useRef(null);
  const armRef = useRef(null);
  const handRef = useRef(null);
  const codeRef = useRef(null);
  
  const showTimerRef = useRef(null);
  const hasNotifiedRef = useRef(false);
  
  useEffect(() => {
    if (!isExposed) {
      hasNotifiedRef.current = false;
      if (showTimerRef.current !== null) {
        window.clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
      return undefined;
    }
    
    if (hasNotifiedRef.current) return undefined;
    
    showTimerRef.current = window.setTimeout(() => {
      hasNotifiedRef.current = true;
      onAboutMeShowCompleted?.();
    }, TIME_SHOW_COMPONENT);
    
    return () => {
      if (showTimerRef.current !== null) {
        window.clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
    };
  }, [isExposed, onAboutMeShowCompleted]);
  
  useEffect(() => {
    const containerEl = containerRef.current;
    const stageEl = stageRef.current;
    if (!containerEl || !stageEl) return undefined;
    
    let rafId = null;
    let isCancelled = false;
    let lastWidth = -1;
    let lastHeight = -1;
    
    const applyCoverDimensions = () => {
      rafId = null;
      if (isCancelled) return;
      
      const rect = containerEl.getBoundingClientRect();
      const { width, height } = calculateCoverStageSize(rect.width, rect.height);
      const roundedWidth = Math.round(width);
      const roundedHeight = Math.round(height);
      
      if (
        Math.abs(roundedWidth - lastWidth) <= 1 &&
        Math.abs(roundedHeight - lastHeight) <= 1
      ) {
        return;
      }
      
      lastWidth = roundedWidth;
      lastHeight = roundedHeight;
      stageEl.style.width = `${roundedWidth}px`;
      stageEl.style.height = `${roundedHeight}px`;
    };
    
    const scheduleCoverDimensions = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(applyCoverDimensions);
    };
    
    scheduleCoverDimensions();
    
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleCoverDimensions);
      resizeObserver.observe(containerEl);
    }
    
    return () => {
      isCancelled = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      resizeObserver?.disconnect();
    };
  }, []);
  
  useEffect(() => {
    let animationFrameId = null;
    let isVisible = false;
    const startTime = performance.now();
    
    const updateTransforms = (now) => {
      if (!isVisible) return;
      
      const elapsedSeconds = (now - startTime) / 1000;
      
      if (chestRef.current) {
        const angle = calculateOscillation(elapsedSeconds, {
          min: SCENE_CONFIG.chest.minAngle,
          max: SCENE_CONFIG.chest.maxAngle,
          duration: SCENE_CONFIG.chest.duration,
          phaseOffset: SCENE_CONFIG.chest.phaseOffset,
        });
        chestRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      }
      
      if (headRef.current) {
        const angle = calculateOscillation(elapsedSeconds, {
          min: SCENE_CONFIG.head.minAngle,
          max: SCENE_CONFIG.head.maxAngle,
          duration: SCENE_CONFIG.head.duration,
          phaseOffset: SCENE_CONFIG.head.phaseOffset,
        });
        headRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      }
      
      if (armRef.current) {
        const angle = calculateOscillation(elapsedSeconds, {
          min: SCENE_CONFIG.arm.minAngle,
          max: SCENE_CONFIG.arm.maxAngle,
          duration: SCENE_CONFIG.arm.duration,
          phaseOffset: SCENE_CONFIG.arm.phaseOffset,
        });
        armRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      }
      
      if (handRef.current) {
        const angle = calculateOscillation(elapsedSeconds, {
          min: SCENE_CONFIG.hand.minAngle,
          max: SCENE_CONFIG.hand.maxAngle,
          duration: SCENE_CONFIG.hand.duration,
          phaseOffset: SCENE_CONFIG.hand.phaseOffset,
        });
        handRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      }
      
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
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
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
    
    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, []);
  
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
        zIndex: Z_INDEX_ABOUT_ME,
      }}
    >
      <div
        ref={stageRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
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
        
        <img
          src={staticSceneImg}
          alt="Programador en estudio clásico"
          draggable={false}
          style={{
            ...fullLayerStyle,
            zIndex: SCENE_Z_INDEX.staticScene,
          }}
        />
        
        <div
          ref={chestRef}
          style={{
            ...fullLayerStyle,
            zIndex: SCENE_Z_INDEX.chestGroup,
            transformOrigin: `${SCENE_CONFIG.chest.pivotX}% ${SCENE_CONFIG.chest.pivotY}%`,
            willChange: 'transform',
          }}
        >
          <img
            src={chestImg}
            alt=""
            draggable={false}
            style={{ ...fullLayerStyle, zIndex: 1 }}
          />
          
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
