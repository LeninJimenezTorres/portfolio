import React, { useState, useRef, useEffect, useCallback } from 'react';
import { stylesVariable } from '../../menustyles';
import { Z_INDEX_HERO } from '../../constants/zIndexComponents';
import SliderButton from "./components/SliderButton";
import VideoHero from "./components/VideoHero";

// ==========================================
// VARIABLES DE CONTROL DE PROGRESO Y VELOCIDAD
// ==========================================
const MIN_PROGRESS = 15;             // Progreso/opacidad mínima inicial (%)
const MAX_PROGRESS = 100;            // Progreso objetivo para disparar el scroll (%)
const CYCLIC_MAX_PROGRESS = 30;      // Límite superior de la oscilación en reposo (%)

const PRESS_STEP = 6;                // Cuánto sube por tick al mantener presionado
const PRESS_INTERVAL_MS = 100;        // Cada cuántos ms sube al mantener presionado

const DECAY_STEP = 3;                // Cuánto retrocede por tick al soltar antes de llegar al 100%
const DECAY_INTERVAL_MS = 150;        // Cada cuántos ms retrocede al soltar

const IDLE_STEP = 1;                 // Cuánto oscila por tick en estado reposo (idle)
const IDLE_INTERVAL_MS = 150;         // Cada cuántos ms oscila en estado reposo (idle)
// ==========================================

const Hero = ({ scrollFunc }) => {
  const [clickedOnce, setClickedOnce] = useState(false);
  const [progress, setProgress] = useState(MIN_PROGRESS);
  
  const progressRef = useRef(MIN_PROGRESS);
  const isPressingRef = useRef(false);
  const cyclicDirRef = useRef(1);
  const intervalRef = useRef(null);
  const decayRef = useRef(null);
  const idleRef = useRef(null);
  const completedRef = useRef(false);
  
  const clearTimer = useCallback((ref) => {
    if (ref.current) {
      clearInterval(ref.current);
      ref.current = null;
    }
  }, []);
  
  const clearAllTimers = useCallback(() => {
    clearTimer(intervalRef);
    clearTimer(decayRef);
    clearTimer(idleRef);
  }, [clearTimer]);
  
  const updateProgress = useCallback(
    (nextValue, minBound = MIN_PROGRESS, maxBound = MAX_PROGRESS) => {
      const clamped = Math.max(minBound, Math.min(maxBound, nextValue));
      if (clamped !== progressRef.current) {
        progressRef.current = clamped;
        setProgress(clamped);
      }
      return clamped;
    },
    []
  );
  
  const startIdleCycle = useCallback(() => {
    if (completedRef.current || isPressingRef.current || idleRef.current) return;
    
    clearTimer(decayRef);
    cyclicDirRef.current = progressRef.current >= CYCLIC_MAX_PROGRESS ? -1 : 1;
    
    idleRef.current = setInterval(() => {
      if (isPressingRef.current || completedRef.current) {
        clearTimer(idleRef);
        return;
      }
      
      const step = cyclicDirRef.current * IDLE_STEP;
      const next = updateProgress(
        progressRef.current + step,
        MIN_PROGRESS,
        CYCLIC_MAX_PROGRESS
      );
      
      if (next >= CYCLIC_MAX_PROGRESS) {
        cyclicDirRef.current = -1;
      } else if (next <= MIN_PROGRESS) {
        cyclicDirRef.current = 1;
      }
    }, IDLE_INTERVAL_MS);
  }, [clearTimer, updateProgress]);
  
  const handleScroll = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    isPressingRef.current = false;
    clearAllTimers();
    updateProgress(MAX_PROGRESS, MIN_PROGRESS, MAX_PROGRESS);
    setClickedOnce(true);
    scrollFunc?.();
  }, [clearAllTimers, scrollFunc, updateProgress]);
  
  const startPress = useCallback(
    (e) => {
      if (e?.cancelable && e.type === 'touchstart') {
        e.preventDefault();
      }
      if (completedRef.current || isPressingRef.current) return;
      
      isPressingRef.current = true;
      clearAllTimers();
      
      intervalRef.current = setInterval(() => {
        if (!isPressingRef.current || completedRef.current) {
          clearTimer(intervalRef);
          return;
        }
        const next = updateProgress(
          progressRef.current + PRESS_STEP,
          MIN_PROGRESS,
          MAX_PROGRESS
        );
        if (next >= MAX_PROGRESS) {
          handleScroll();
        }
      }, PRESS_INTERVAL_MS);
    },
    [clearAllTimers, clearTimer, handleScroll, updateProgress]
  );
  
  const cancelPress = useCallback(() => {
    if (completedRef.current || !isPressingRef.current) return;
    
    isPressingRef.current = false;
    clearTimer(intervalRef);
    
    if (progressRef.current <= CYCLIC_MAX_PROGRESS) {
      startIdleCycle();
      return;
    }
    
    if (decayRef.current) return;
    
    decayRef.current = setInterval(() => {
      if (isPressingRef.current || completedRef.current) {
        clearTimer(decayRef);
        return;
      }
      
      const next = updateProgress(
        progressRef.current - DECAY_STEP,
        MIN_PROGRESS,
        MAX_PROGRESS
      );
      if (next <= CYCLIC_MAX_PROGRESS) {
        clearTimer(decayRef);
        startIdleCycle();
      }
    }, DECAY_INTERVAL_MS);
  }, [clearTimer, startIdleCycle, updateProgress]);
  
  const getInterpolatedColor = (currentProgress) => {
    const startColor = { r: 0, g: 0, b: 0 };
    const endColor = { r: 255, g: 255, b: 255 };
    
    const range = MAX_PROGRESS - MIN_PROGRESS;
    const rawFactor = range > 0 ? (currentProgress - MIN_PROGRESS) / range : 1;
    const t = Math.max(0, Math.min(1, rawFactor));
    
    const r = Math.round(startColor.r + (endColor.r - startColor.r) * t);
    const g = Math.round(startColor.g + (endColor.g - startColor.g) * t);
    const b = Math.round(startColor.b + (endColor.b - startColor.b) * t);
    
    return `rgb(${r}, ${g}, ${b})`;
  };
  
  useEffect(() => {
    startIdleCycle();
    return () => clearAllTimers();
  }, [clearAllTimers, startIdleCycle]);
  
  return (
    <section
      data-clicked-once={clickedOnce ? 'true' : 'false'}
      className="absolute w-screen h-screen mx-auto bg-white"
    >
      <div
        className={`${stylesVariable.paddingX} absolute inset-0 justify-center max-w-7cl mx-auto flex flex-col items-center gap-5 pointer-events-none`}
        style={{ zIndex: Z_INDEX_HERO }}
      >
        <h1 className={`${stylesVariable.heroHeadText} font-mono text-black`}>
          Software & AI Engineer
        </h1>
        <p
          className={`${stylesVariable.heroSubText} mt-2`}
          style={{
            opacity: progress / 100,
            color: getInterpolatedColor(progress),
          }}
        >
          More than just a developer.
        </p>
      </div>
      
      <div
        onMouseDown={startPress}
        onMouseUp={cancelPress}
        onMouseLeave={cancelPress}
        onTouchStart={startPress}
        onTouchEnd={cancelPress}
        onTouchCancel={cancelPress}
        className="absolute xs:bottom-10 bottom-32 w-full flex justify-center items-center select-none touch-none"
        style={{ zIndex: Z_INDEX_HERO, flexDirection: 'column' }}
      >
        <p
          className="text-xl sm:text-2xl bg-black mt-3 font-light mb-4 pointer-events-none"
          style={{ opacity: (100 - progress) / 100 }}
        >
          [Keep pressing]
        </p>
        {/*<SliderButton progress={progress} />*/}
      </div>
      
      <VideoHero progress={progress} />
    </section>
  );
};

export default Hero;
