import React, { useState, useRef, useEffect } from 'react';
import { stylesVariable } from '../../menustyles';
import { Z_INDEX_HERO } from '../../constants/zIndexComponents';
import SliderButton from "./components/SliderButton";
import VideoHero from "./components/VideoHero";

const MIN_VIDEO_OPACITY = 15;
const CYCLIC_VIDEO_OPACITY = 30;

const Hero = ({ scrollFunc }) => {
  const [clickedOnce, setClickedOnce] = useState(false);
  const [progress, setProgress] = useState(MIN_VIDEO_OPACITY);
  
  const progressRef = useRef(MIN_VIDEO_OPACITY);
  const isPressingRef = useRef(false);
  const cyclicDirRef = useRef(1); // 1: sube hacia CYCLIC_VIDEO_OPACITY, -1: baja hacia MIN_VIDEO_OPACITY
  const intervalRef = useRef(null);
  const decayRef = useRef(null);
  const idleRef = useRef(null);
  const completedRef = useRef(false);
  
  const clearTimers = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (decayRef.current) {
      clearInterval(decayRef.current);
      decayRef.current = null;
    }
    if (idleRef.current) {
      clearInterval(idleRef.current);
      idleRef.current = null;
    }
  };
  
  const updateProgress = (nextValue, minBound = MIN_VIDEO_OPACITY, maxBound = 100) => {
    const clamped = Math.max(minBound, Math.min(maxBound, nextValue));
    progressRef.current = clamped;
    setProgress(clamped);
    return clamped;
  };
  
  const startIdleCycle = () => {
    if (completedRef.current || isPressingRef.current || idleRef.current) return;
    
    cyclicDirRef.current = progressRef.current >= CYCLIC_VIDEO_OPACITY ? -1 : 1;
    
    idleRef.current = setInterval(() => {
      if (isPressingRef.current || completedRef.current) {
        clearInterval(idleRef.current);
        idleRef.current = null;
        return;
      }
      
      const step = cyclicDirRef.current * 1;
      const next = updateProgress(
        progressRef.current + step,
        MIN_VIDEO_OPACITY,
        CYCLIC_VIDEO_OPACITY
      );
      
      if (next >= CYCLIC_VIDEO_OPACITY) {
        cyclicDirRef.current = -1;
      } else if (next <= MIN_VIDEO_OPACITY) {
        cyclicDirRef.current = 1;
      }
    }, 50);
  };
  
  const handleScroll = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    isPressingRef.current = false;
    clearTimers();
    setClickedOnce(true);
    scrollFunc?.();
  };
  
  const startPress = (e) => {
    if (e?.type === 'touchstart') {
      e.preventDefault();
    }
    if (completedRef.current || intervalRef.current) return;
    
    isPressingRef.current = true;
    clearTimers();
    
    intervalRef.current = setInterval(() => {
      const next = updateProgress(progressRef.current + 4, MIN_VIDEO_OPACITY, 100);
      if (next >= 100) {
        handleScroll();
      }
    }, 100);
  };
  
  const cancelPress = () => {
    if (completedRef.current || !isPressingRef.current) return;
    
    isPressingRef.current = false;
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (progressRef.current <= CYCLIC_VIDEO_OPACITY) {
      startIdleCycle();
      return;
    }
    
    if (decayRef.current) return;
    
    decayRef.current = setInterval(() => {
      if (isPressingRef.current || completedRef.current) {
        clearInterval(decayRef.current);
        decayRef.current = null;
        return;
      }
      
      const next = updateProgress(progressRef.current - 3, MIN_VIDEO_OPACITY, 100);
      if (next <= CYCLIC_VIDEO_OPACITY) {
        clearInterval(decayRef.current);
        decayRef.current = null;
        startIdleCycle();
      }
    }, 50);
  };
  
  const getInterpolatedColor = (currentProgress) => {
    const startColor = { r: 0, g: 0, b: 0 }; // #101010
    const endColor = { r: 255, g: 255, b: 255 }; // #ffffff
    
    const range = 100 - MIN_VIDEO_OPACITY;
    const rawFactor = range > 0 ? (currentProgress - MIN_VIDEO_OPACITY) / range : 1;
    const t = Math.max(0, Math.min(1, rawFactor));
    
    const r = Math.round(startColor.r + (endColor.r - startColor.r) * t);
    const g = Math.round(startColor.g + (endColor.g - startColor.g) * t);
    const b = Math.round(startColor.b + (endColor.b - startColor.b) * t);
    
    return `rgb(${r}, ${g}, ${b})`;
  };
  
  useEffect(() => {
    startIdleCycle();
    return () => clearTimers();
  }, []);
  
  return (
    <section className="absolute w-screen h-screen mx-auto bg-white">
      <div
        className={`${stylesVariable.paddingX} absolute inset-0 justify-center max-w-7cl mx-auto flex flex-col items-center gap-5`}
        style={{ zIndex: Z_INDEX_HERO }}
      >
        <h1 className={`${stylesVariable.heroHeadText} font-mono text-black`}>
          Need a developer?
        </h1>
        <p
          className={`${stylesVariable.heroSubText} mt-2`}
          style={{
            opacity: progress / 100,
            color: getInterpolatedColor(progress),
          }}
        >
          Got it, I can help you with that.
        </p>
      </div>
      
      <div
        onMouseDown={startPress}
        onMouseUp={cancelPress}
        onMouseLeave={cancelPress}
        onTouchStart={startPress}
        onTouchEnd={cancelPress}
        onTouchCancel={cancelPress}
        className="absolute xs:bottom-10 bottom-32 w-full flex justify-center items-center select-none"
        style={{ zIndex: Z_INDEX_HERO, flexDirection: 'column' }}
      >
        <p
          className="text-xl sm:text-2xl bg-black mt-3 font-light mb-4"
          style={{ opacity: (100 - progress) / 100 }}
        >
          [Keep pressing]
        </p>
        <SliderButton progress={progress} />
      </div>
      
      <VideoHero progress={progress} />
    </section>
  );
};

export default Hero;
