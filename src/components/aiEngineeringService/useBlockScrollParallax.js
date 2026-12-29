// src/components/aiEngineeringService/useBlockScrollProgress.js
import { useEffect, useState } from 'react';

const SCROLL_WHEEL_DAMPING = 0.55;
const HEADER_EXIT_START = 0.18;
const HEADER_EXIT_SPAN = 0.42;
const ITEM_SLOT_MULTIPLIER = 1.65;

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

export function useBlockScrollProgress(sectionRef, scrollContainerRef) {
  const [state, setState] = useState({
    progress: 0,
    headerExit: 0,
    activeIndex: 0,
    itemProgress: 0,
  });
  
  useEffect(() => {
    const section = sectionRef?.current;
    if (!section) return undefined;
    
    const container = scrollContainerRef?.current ?? null;
    let rafId = null;
    
    const compute = () => {
      rafId = null;
      const rect = section.getBoundingClientRect();
      const viewportH = container
        ? container.clientHeight
        : window.innerHeight || 1;
      
      const totalDistance = Math.max(rect.height + viewportH, 1);
      const rawProgress = clamp01((viewportH - rect.top) / totalDistance);
      const progress = clamp01(
        rawProgress * SCROLL_WHEEL_DAMPING +
        rawProgress * (1 - SCROLL_WHEEL_DAMPING) * 0.35
      );
      const headerExit = clamp01(
        (rawProgress - HEADER_EXIT_START) / HEADER_EXIT_SPAN
      );
      
      const itemsNode = section.querySelector('[data-items-track="true"]');
      let activeIndex = 0;
      let itemProgress = 0;
      
      if (itemsNode) {
        const itemsRect = itemsNode.getBoundingClientRect();
        const scrolledInsideItems = Math.max(0, viewportH * 0.35 - itemsRect.top);
        const slotHeight = Math.max(viewportH * 0.85 * ITEM_SLOT_MULTIPLIER, 1);
        const exactIndex = scrolledInsideItems / slotHeight;
        activeIndex = Math.max(0, Math.floor(exactIndex));
        itemProgress = clamp01(exactIndex - activeIndex);
      }
      
      setState((prev) => {
        if (
          Math.abs(prev.progress - progress) < 0.005 &&
          Math.abs(prev.headerExit - headerExit) < 0.01 &&
          prev.activeIndex === activeIndex &&
          Math.abs(prev.itemProgress - itemProgress) < 0.02
        ) {
          return prev;
        }
        return { progress, headerExit, activeIndex, itemProgress };
      });
    };
    
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(compute);
    };
    
    compute();
    
    const target = container || window;
    target.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    
    return () => {
      target.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [sectionRef, scrollContainerRef]);
  
  return state;
}