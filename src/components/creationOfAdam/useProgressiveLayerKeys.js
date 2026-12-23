import { useEffect, useMemo, useState } from "react";

export function useProgressiveLayerKeys(
  enabled,
  isVisible,
  priorityOrder,
  allLayerKeys,
  staggerMs
) {
  const [unlockedCount, setUnlockedCount] = useState(() =>
    enabled ? Math.min(3, priorityOrder.length) : priorityOrder.length
  );
  
  useEffect(() => {
    if (!enabled) {
      setUnlockedCount(priorityOrder.length);
      return undefined;
    }
    if (!isVisible) return undefined;
    if (unlockedCount >= priorityOrder.length) return undefined;
    
    const timer = window.setTimeout(() => {
      setUnlockedCount((c) => Math.min(c + 2, priorityOrder.length));
    }, staggerMs);
    
    return () => window.clearTimeout(timer);
  }, [enabled, isVisible, unlockedCount, priorityOrder.length, staggerMs]);
  
  return useMemo(() => {
    const activeSet = new Set(priorityOrder.slice(0, unlockedCount));
    return allLayerKeys.filter((key) => activeSet.has(key));
  }, [priorityOrder, unlockedCount, allLayerKeys]);
}