// src/components/aiEngineeringService/AiEngineeringService.jsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import AiHeroBlock from './AiHeroBlock';
import AiTechStackBlock from './AiTechStackBlock';
import AiBotsBlock from './AiBotsBlock';
import AiAgentsBlock from './AiAgentsBlock';
import AiToolsBlock from './AiToolsBlock';

const BLOCK_COUNT = 4;
const VERTICAL_SCROLL_DURATION_SEC = 0.9;
const HORIZONTAL_SCROLL_DURATION_SEC = 0.85;
const SCROLL_EASE = 'power2.inOut';
const EDGE_COOLDOWN_MS = 450;

function AiEngineeringService({ onClose, isOpen = false, sessionKey = 0 }) {
  const outerScrollRef = useRef(null);
  const heroWrapperRef = useRef(null);
  const horizontalTrackRef = useRef(null);
  const techStackScrollRef = useRef(null);
  const botsScrollRef = useRef(null);
  const agentsScrollRef = useRef(null);
  const toolsScrollRef = useRef(null);
  
  const verticalTweenRef = useRef(null);
  const horizontalTweenRef = useRef(null);
  const transitionLockRef = useRef(false);
  const lockTimerRef = useRef(null);
  const activeBlockIndexRef = useRef(0);
  
  const [activeBlockIndex, setActiveBlockIndex] = useState(0);
  const [isHeroHidden, setIsHeroHidden] = useState(false);
  
  const blockRefs = useRef([
    techStackScrollRef,
    botsScrollRef,
    agentsScrollRef,
    toolsScrollRef,
  ]);
  
  const blockOverflowClass = isHeroHidden
    ? 'overflow-y-auto'
    : 'overflow-y-hidden';
  
  const lockTransitions = useCallback((ms = EDGE_COOLDOWN_MS) => {
    transitionLockRef.current = true;
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    lockTimerRef.current = window.setTimeout(() => {
      transitionLockRef.current = false;
    }, ms);
  }, []);
  
  const scrollToVerticalStage = useCallback(
    (targetTop, onDone) => {
      const outer = outerScrollRef.current;
      if (!outer) return;
      
      lockTransitions(VERTICAL_SCROLL_DURATION_SEC * 1000 + 220);
      verticalTweenRef.current?.kill();
      verticalTweenRef.current = gsap.to(outer, {
        scrollTop: targetTop,
        duration: VERTICAL_SCROLL_DURATION_SEC,
        ease: SCROLL_EASE,
        overwrite: 'auto',
        onComplete: () => {
          onDone?.();
        },
      });
    },
    [lockTransitions]
  );
  
  const goToBlock = useCallback(
    (nextIndex, alignVertical = 'top') => {
      const track = horizontalTrackRef.current;
      if (!track) return;
      
      const clamped = Math.max(0, Math.min(BLOCK_COUNT - 1, nextIndex));
      activeBlockIndexRef.current = clamped;
      setActiveBlockIndex(clamped);
      
      const targetBlock = blockRefs.current[clamped]?.current;
      if (targetBlock) {
        if (alignVertical === 'top') targetBlock.scrollTop = 0;
        if (alignVertical === 'bottom') {
          targetBlock.scrollTop = Math.max(
            0,
            targetBlock.scrollHeight - targetBlock.clientHeight
          );
        }
      }
      
      const targetLeft = clamped * track.clientWidth;
      lockTransitions(HORIZONTAL_SCROLL_DURATION_SEC * 1000 + 220);
      horizontalTweenRef.current?.kill();
      horizontalTweenRef.current = gsap.to(track, {
        scrollLeft: targetLeft,
        duration: HORIZONTAL_SCROLL_DURATION_SEC,
        ease: SCROLL_EASE,
        overwrite: 'auto',
      });
    },
    [lockTransitions]
  );
  
  const scrollToHorizontalStage = useCallback(() => {
    const outer = outerScrollRef.current;
    const track = horizontalTrackRef.current;
    if (!outer || !track) return;
    
    goToBlock(0, 'top');
    scrollToVerticalStage(track.offsetTop, () => {
      setIsHeroHidden(true);
    });
  }, [goToBlock, scrollToVerticalStage]);
  
  const scrollBackToHero = useCallback(() => {
    const outer = outerScrollRef.current;
    if (!outer) return;
    
    setIsHeroHidden(false);
    scrollToVerticalStage(0);
  }, [scrollToVerticalStage]);
  
  useEffect(() => {
    if (!isOpen && sessionKey === 0) return;
    const outer = outerScrollRef.current;
    const track = horizontalTrackRef.current;
    verticalTweenRef.current?.kill();
    horizontalTweenRef.current?.kill();
    transitionLockRef.current = false;
    activeBlockIndexRef.current = 0;
    setActiveBlockIndex(0);
    setIsHeroHidden(false);
    
    if (outer) outer.scrollTop = 0;
    if (track) track.scrollLeft = 0;
    blockRefs.current.forEach((ref) => {
      if (ref.current) ref.current.scrollTop = 0;
    });
  }, [isOpen, sessionKey]);
  
  useEffect(() => {
    const outer = outerScrollRef.current;
    const heroEl = heroWrapperRef.current;
    const track = horizontalTrackRef.current;
    if (!outer || !heroEl || !track) return undefined;
    
    let rafId = null;
    
    const syncStageState = () => {
      rafId = null;
      const outerRect = outer.getBoundingClientRect();
      const heroRect = heroEl.getBoundingClientRect();
      const hidden = heroRect.bottom <= outerRect.top + 1;
      
      setIsHeroHidden((prev) => (prev === hidden ? prev : hidden));
      
      if (track.clientWidth > 0) {
        const idx = Math.max(
          0,
          Math.min(
            BLOCK_COUNT - 1,
            Math.round(track.scrollLeft / track.clientWidth)
          )
        );
        activeBlockIndexRef.current = idx;
        setActiveBlockIndex((prev) => (prev === idx ? prev : idx));
      }
    };
    
    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncStageState);
    };
    
    syncStageState();
    outer.addEventListener('scroll', scheduleSync, { passive: true });
    track.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    
    return () => {
      outer.removeEventListener('scroll', scheduleSync);
      track.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);
  
  useEffect(() => {
    const outer = outerScrollRef.current;
    const track = horizontalTrackRef.current;
    if (!outer || !track) return undefined;
    
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < 2 && Math.abs(e.deltaX) < 2) return;
      
      if (!isHeroHidden) return;
      
      if (transitionLockRef.current) {
        e.preventDefault();
        return;
      }
      
      const currentIdx = activeBlockIndexRef.current;
      const activeBlock = blockRefs.current[currentIdx]?.current;
      if (!activeBlock) return;
      
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 18) {
        e.preventDefault();
        if (e.deltaX > 0 && currentIdx < BLOCK_COUNT - 1) {
          goToBlock(currentIdx + 1, 'top');
        } else if (e.deltaX < 0 && currentIdx > 0) {
          goToBlock(currentIdx - 1, 'top');
        }
        return;
      }
      
      const atTop = activeBlock.scrollTop <= 2;
      const atBottom =
        activeBlock.scrollTop + activeBlock.clientHeight >=
        activeBlock.scrollHeight - 2;
      
      if (e.deltaY > 0 && atBottom) {
        e.preventDefault();
        if (currentIdx < BLOCK_COUNT - 1) {
          goToBlock(currentIdx + 1, 'top');
        }
      } else if (e.deltaY < 0 && atTop) {
        e.preventDefault();
        if (currentIdx > 0) {
          goToBlock(currentIdx - 1, 'bottom');
        } else {
          scrollBackToHero();
        }
      }
    };
    
    outer.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      outer.removeEventListener('wheel', onWheel);
      verticalTweenRef.current?.kill();
      horizontalTweenRef.current?.kill();
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, [isHeroHidden, goToBlock, scrollBackToHero]);
  
  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#fbfbfd] text-[#1d1d1f]">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close AI Engineering Service"
        className="fixed top-7 right-8 md:right-14 z-30 w-10 h-10 rounded-full bg-black/[0.06] hover:bg-black/[0.12] text-[#1d1d1f] flex items-center justify-center transition-colors cursor-pointer"
      >
        <span className="text-lg leading-none font-light">×</span>
      </button>
      
      {isHeroHidden && (
        <>
          <button
            type="button"
            onClick={() => {
              if (activeBlockIndex > 0) {
                goToBlock(activeBlockIndex - 1, 'top');
              } else {
                scrollBackToHero();
              }
            }}
            aria-label="Previous AI block"
            className="fixed left-5 md:left-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white/90 border border-black/15 shadow-sm hover:bg-black/[0.06] text-[#1d1d1f] flex items-center justify-center transition-colors cursor-pointer"
          >
            ←
          </button>
          
          <button
            type="button"
            onClick={() => {
              if (activeBlockIndex < BLOCK_COUNT - 1) {
                goToBlock(activeBlockIndex + 1, 'top');
              }
            }}
            disabled={activeBlockIndex >= BLOCK_COUNT - 1}
            aria-label="Next AI block"
            className="fixed right-5 md:right-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white/90 border border-black/15 shadow-sm hover:bg-black/[0.06] disabled:opacity-30 disabled:pointer-events-none text-[#1d1d1f] flex items-center justify-center transition-colors cursor-pointer"
          >
            →
          </button>
        </>
      )}
      
      <div
        ref={outerScrollRef}
        className="w-full h-screen overflow-y-auto flex flex-col"
      >
        <div ref={heroWrapperRef} className="w-full shrink-0">
          <AiHeroBlock onNext={scrollToHorizontalStage} />
        </div>
        
        <div
          ref={horizontalTrackRef}
          className="w-full h-screen shrink-0 overflow-x-hidden overflow-y-hidden flex flex-row"
        >
          <div
            ref={techStackScrollRef}
            className={`w-screen h-screen shrink-0 ${blockOverflowClass}`}
          >
            <AiTechStackBlock scrollContainerRef={techStackScrollRef} />
          </div>
          
          <div
            ref={botsScrollRef}
            className={`w-screen h-screen shrink-0 ${blockOverflowClass}`}
          >
            <AiBotsBlock scrollContainerRef={botsScrollRef} />
          </div>
          
          <div
            ref={agentsScrollRef}
            className={`w-screen h-screen shrink-0 ${blockOverflowClass}`}
          >
            <AiAgentsBlock scrollContainerRef={agentsScrollRef} />
          </div>
          
          <div
            ref={toolsScrollRef}
            className={`w-screen h-screen shrink-0 ${blockOverflowClass}`}
          >
            <AiToolsBlock scrollContainerRef={toolsScrollRef} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AiEngineeringService;