import { useEffect, useState } from 'react';

export function useIsExposed(targetRef) {
  const [isExposed, setIsExposed] = useState(false);
  
  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;
    
    let rafId = null;
    let intervalId = null;
    
    const checkExposure = () => {
      const rect = el.getBoundingClientRect();
      if (
        rect.width === 0 ||
        rect.height === 0 ||
        rect.bottom <= 0 ||
        rect.top >= window.innerHeight ||
        rect.right <= 0 ||
        rect.left >= window.innerWidth
      ) {
        setIsExposed(false);
        return;
      }
      
      const x = Math.min(window.innerWidth - 1, Math.max(1, rect.left + rect.width * 0.5));
      const sampleYs = [0.2, 0.5, 0.8]
        .map((ratio) => rect.top + rect.height * ratio)
        .filter((y) => y > 0 && y < window.innerHeight);
      
      if (sampleYs.length === 0) {
        setIsExposed(false);
        return;
      }
      
      const visible = sampleYs.some((y) => {
        const topElement = document.elementsFromPoint(x, y)[0];
        return topElement && el.contains(topElement);
      });
      
      setIsExposed(visible);
    };
    
    const scheduleCheck = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        checkExposure();
      });
    };
    
    checkExposure();
    intervalId = setInterval(checkExposure, 120);
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      clearInterval(intervalId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [targetRef]);
  
  return isExposed;
}