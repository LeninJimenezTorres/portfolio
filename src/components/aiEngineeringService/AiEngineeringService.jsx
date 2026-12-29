// src/components/aiEngineeringService/AiEngineeringService.jsx
import React, { useCallback, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import AiHeroBlock from './AiHeroBlock';
import AiTechStackBlock from './AiTechStackBlock';
import AiBotsBlock from './AiBotsBlock';
import AiAgentsBlock from './AiAgentsBlock';
import AiToolsBlock from './AiToolsBlock';

const SCROLL_DURATION_SEC = 0.72;
const SCROLL_EASE = 'power2.out';

function AiEngineeringService({ onClose, isOpen = false, sessionKey = 0 }) {
  const scrollContainerRef = useRef(null);
  const techStackRef = useRef(null);
  const tweenRef = useRef(null);
  
  const scrollToTechStack = useCallback(() => {
    const container = scrollContainerRef.current;
    const target = techStackRef.current;
    if (!container || !target) return;
    
    tweenRef.current?.kill();
    tweenRef.current = gsap.to(container, {
      scrollTop: target.offsetTop,
      duration: SCROLL_DURATION_SEC,
      ease: SCROLL_EASE,
      overwrite: 'auto',
    });
  }, []);
  
  useEffect(() => {
    if (!isOpen && sessionKey === 0) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    
    tweenRef.current?.kill();
    container.scrollTop = 0;
  }, [isOpen, sessionKey]);
  
  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
    };
  }, []);
  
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
        className="w-full h-screen overflow-y-auto scroll-smooth flex flex-col"
      >
        <AiHeroBlock onNext={scrollToTechStack} />
        <div ref={techStackRef} className="w-full shrink-0">
          <AiTechStackBlock scrollContainerRef={scrollContainerRef} />
        </div>
        <AiBotsBlock scrollContainerRef={scrollContainerRef} />
        <AiAgentsBlock scrollContainerRef={scrollContainerRef} />
        <AiToolsBlock scrollContainerRef={scrollContainerRef} />
      </div>
    </div>
  );
}

export default AiEngineeringService;