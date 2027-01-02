import { useEffect, useState } from 'react';

export function useIsExposed(targetRef, options = {}) {
  const {
    pollIntervalMs = 120,
    sampleRatios = [0.2, 0.5, 0.8],
    pauseWhenHidden = true,
  } = options;
  
  const [isExposed, setIsExposed] = useState(false);
  
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }
    
    let rafId = null;
    let intervalId = null;
    let lastValue = null;
    
    const commit = (nextValue) => {
      if (nextValue !== lastValue) {
        lastValue = nextValue;
        setIsExposed(nextValue);
      }
    };
    
    const checkExposure = () => {
      const el = targetRef?.current;
      if (!el) {
        commit(false);
        return;
      }
      
      if (pauseWhenHidden && document.hidden) {
        commit(false);
        return;
      }
      
      const computedStyle = window.getComputedStyle(el);
      if (
        computedStyle.display === 'none' ||
        computedStyle.visibility === 'hidden' ||
        parseFloat(computedStyle.opacity) === 0
      ) {
        commit(false);
        return;
      }
      
      const rect = el.getBoundingClientRect();
      if (
        rect.width <= 0 ||
        rect.height <= 0 ||
        rect.bottom <= 0 ||
        rect.top >= window.innerHeight ||
        rect.right <= 0 ||
        rect.left >= window.innerWidth
      ) {
        commit(false);
        return;
      }
      
      const x = Math.min(
        window.innerWidth - 1,
        Math.max(1, rect.left + rect.width * 0.5)
      );
      
      const sampleYs = sampleRatios
        .map((ratio) => rect.top + rect.height * ratio)
        .filter((y) => y > 0 && y < window.innerHeight);
      
      if (sampleYs.length === 0) {
        commit(false);
        return;
      }
      
      const visible = sampleYs.some((y) => {
        const stack = document.elementsFromPoint(x, y);
        if (!stack || stack.length === 0) return false;
        
        // Ignora overlays transparentes a puntero (ej. capas con pointer-events: none)
        const firstInteractiveOrTarget = stack.find((node) => {
          if (el.contains(node)) return true;
          const style = window.getComputedStyle(node);
          return style.pointerEvents !== 'none';
        });
        
        return Boolean(firstInteractiveOrTarget && el.contains(firstInteractiveOrTarget));
      });
      
      commit(visible);
    };
    
    const scheduleCheck = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        checkExposure();
      });
    };
    
    checkExposure();
    
    if (pollIntervalMs > 0) {
      intervalId = window.setInterval(checkExposure, pollIntervalMs);
    }
    
    window.addEventListener('scroll', scheduleCheck, { passive: true, capture: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    document.addEventListener('visibilitychange', scheduleCheck);
    
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (intervalId !== null) window.clearInterval(intervalId);
      window.removeEventListener('scroll', scheduleCheck, true);
      window.removeEventListener('resize', scheduleCheck);
      document.removeEventListener('visibilitychange', scheduleCheck);
    };
  }, [targetRef, pollIntervalMs, sampleRatios, pauseWhenHidden]);
  
  return isExposed;
}