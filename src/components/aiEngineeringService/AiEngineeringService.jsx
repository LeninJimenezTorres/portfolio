// src/components/aiEngineeringService/AiEngineeringService.jsx
import React, { useCallback, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import AiHeroBlock from './AiHeroBlock';
import AiTechStackBlock from './AiTechStackBlock';
import AiBotsBlock from './AiBotsBlock';
import AiAgentsBlock from './AiAgentsBlock';
import AiToolsBlock from './AiToolsBlock';

const TOTAL_SCREENS = 5; // 0: Hero, 1: Tech Stack, 2: Bots, 3: Agents, 4: Tools & MCP
const SCROLL_DURATION_SEC = 0.72;
const SCROLL_STEP_LOCK_MS = 650;
const WHEEL_THRESHOLD_PX = 24;
const SCROLL_EASE = 'power2.out';

function AiEngineeringService({ onClose, isOpen = false, sessionKey = 0 }) {
  const scrollContainerRef = useRef(null);
  const activeStepRef = useRef(0);
  const wheelAccumulatorRef = useRef(0);
  const lockRef = useRef(false);
  const lockTimerRef = useRef(null);
  const tweenRef = useRef(null);
  
  const scrollToStep = useCallback((stepIndex) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    
    const clamped = Math.max(0, Math.min(TOTAL_SCREENS - 1, stepIndex));
    activeStepRef.current = clamped;
    lockRef.current = true;
    wheelAccumulatorRef.current = 0;
    
    tweenRef.current?.kill();
    tweenRef.current = gsap.to(container, {
      scrollTop: clamped * window.innerHeight,
      duration: SCROLL_DURATION_SEC,
      ease: SCROLL_EASE,
      overwrite: 'auto',
      onComplete: () => {
        if (lockTimerRef.current !== null) {
          window.clearTimeout(lockTimerRef.current);
        }
        lockTimerRef.current = window.setTimeout(() => {
          lockRef.current = false;
        }, 180);
      },
    });
    
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    lockTimerRef.current = window.setTimeout(() => {
      lockRef.current = false;
    }, SCROLL_STEP_LOCK_MS);
  }, []);
  
  useEffect(() => {
    if (!isOpen && sessionKey === 0) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    
    tweenRef.current?.kill();
    container.scrollTop = 0;
    activeStepRef.current = 0;
    wheelAccumulatorRef.current = 0;
    lockRef.current = false;
  }, [isOpen, sessionKey]);
  
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    
    const onWheel = (e) => {
      e.preventDefault();
      if (lockRef.current || Math.abs(e.deltaY) < 2) return;
      
      const prev = wheelAccumulatorRef.current;
      if ((prev > 0 && e.deltaY < 0) || (prev < 0 && e.deltaY > 0)) {
        wheelAccumulatorRef.current = 0;
      }
      wheelAccumulatorRef.current += e.deltaY;
      
      if (Math.abs(wheelAccumulatorRef.current) < WHEEL_THRESHOLD_PX) return;
      
      const direction = wheelAccumulatorRef.current > 0 ? 1 : -1;
      const nextStep = Math.max(
        0,
        Math.min(TOTAL_SCREENS - 1, activeStepRef.current + direction)
      );
      wheelAccumulatorRef.current = 0;
      
      if (nextStep !== activeStepRef.current) {
        scrollToStep(nextStep);
      }
    };
    
    container.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', onWheel);
      tweenRef.current?.kill();
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, [scrollToStep]);
  
  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#fbfbfd] text-[#1d1d1f]">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close AI Engineering Service"
        className="fixed top-7 right-8 md:right-14 z-20 w-10 h-10 rounded-full bg-black/[0.06] hover:bg-black/[0.12] text-[#1d1d1f] flex items-center justify-center transition-colors cursor-pointer"
      >
        <span className="text-lg leading-none font-light">×</span>
      </button>
      
      <div
        ref={scrollContainerRef}
        className="w-full h-screen overflow-y-hidden snap-y snap-mandatory flex flex-col"
      >
        <AiHeroBlock onNext={() => scrollToStep(1)} />
        <AiTechStackBlock />
        <AiBotsBlock />
        <AiAgentsBlock />
        <AiToolsBlock />
      </div>
    </div>
  );
}

export default AiEngineeringService;