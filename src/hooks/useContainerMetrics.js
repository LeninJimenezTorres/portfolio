import {useEffect, useState} from "react";

export default function useContainerMetrics(rootRef) {
  const [metrics, setMetrics] = useState({ width: 0, height: 0, isVisible: true });
  
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    
    const updateSize = () => {
      setMetrics((prev) => {
        const width = el.clientWidth;
        const height = el.clientHeight;
        if (prev.width === width && prev.height === height) return prev;
        return { ...prev, width, height };
      });
    };
    
    updateSize();
    
    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(el);
    } else {
      window.addEventListener("resize", updateSize);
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
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [rootRef]);
  
  return metrics;
}