// src/hooks/useContainerMetrics.js
import { useEffect, useState } from "react";

export default function useContainerMetrics(rootRef) {
  const [metrics, setMetrics] = useState({
    width: 0,
    height: 0,
    isVisible: true,
  });
  
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    
    let rafId = null;
    let isCancelled = false;
    
    const measureAndUpdate = () => {
      rafId = null;
      if (isCancelled) return;
      
      const width = Math.round(el.clientWidth);
      const height = Math.round(el.clientHeight);
      
      setMetrics((prev) =>
        prev.width === width && prev.height === height
          ? prev
          : { ...prev, width, height }
      );
    };
    
    const scheduleSizeUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(measureAndUpdate);
    };
    
    scheduleSizeUpdate();
    
    let resizeObserver = null;
    let fallbackResizeAttached = false;
    
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(scheduleSizeUpdate);
      resizeObserver.observe(el);
    } else if (typeof window !== "undefined") {
      window.addEventListener("resize", scheduleSizeUpdate, { passive: true });
      fallbackResizeAttached = true;
    }
    
    let intersectionObserver = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          const visible = Boolean(entry?.isIntersecting);
          setMetrics((prev) =>
            prev.isVisible === visible ? prev : { ...prev, isVisible: visible }
          );
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(el);
    }
    
    return () => {
      isCancelled = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      if (fallbackResizeAttached && typeof window !== "undefined") {
        window.removeEventListener("resize", scheduleSizeUpdate);
      }
    };
  }, [rootRef]);
  
  return metrics;
}