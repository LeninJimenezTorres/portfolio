// src/components/shared/CredentialSlider.jsx
import React, { useCallback, useEffect, useState } from "react";

export function CredentialSlider({
                                   items = [],
                                   renderMeta,
                                   className = "",
                                   frameClassName = "",
                                   metaClassName = "",
                                   emptyLabel = "No items available.",
                                 }) {
  const [index, setIndex] = useState(0);
  
  useEffect(() => {
    setIndex(0);
  }, [items.length]);
  
  const total = items.length;
  const current = total > 0 ? items[index] : null;
  
  const goPrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + total) % total);
  }, [total]);
  
  const goNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % total);
  }, [total]);
  
  if (!current) {
    return (
      <div className="w-full py-12 text-center border border-black/20 text-black/70 stack-mono-meta text-xs uppercase">
        {emptyLabel}
      </div>
    );
  }
  
  return (
    <div className={`w-full flex flex-col gap-6 ${className}`}>
      <div
        className={`w-full h-[300px] md:h-[400px] border border-black bg-white flex items-center justify-center overflow-hidden ${frameClassName}`}
      >
        {current.image ? (
          <img
            src={current.image}
            alt={current.title}
            draggable={false}
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain p-4"
          />
        ) : (
          <span className="stack-mono-meta text-xs uppercase tracking-widest text-black/60">
            No preview image
          </span>
        )}
      </div>
      
      <div className={`w-full border-t border-black/25 pt-4 ${metaClassName}`}>
        {renderMeta ? renderMeta(current, index) : null}
      </div>
      
      <div className="flex items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={goPrev}
          disabled={total <= 1}
          className="stack-mono-meta text-xs uppercase px-4 py-2 border border-black bg-white text-black hover:bg-black hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
        >
          Prev
        </button>
        
        <span className="stack-mono-meta text-xs text-black/80">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        
        <button
          type="button"
          onClick={goNext}
          disabled={total <= 1}
          className="stack-mono-meta text-xs uppercase px-4 py-2 border border-black bg-white text-black hover:bg-black hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default React.memo(CredentialSlider);