// src/components/areas/CardArea.jsx

import React from "react";

export function CardArea({
                           id,
                           titleLines = [],
                           imageSrc,
                           imageAlt,
                           onSelect,
                           className = "",
                         }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(id)}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-white/12 bg-[#0b0c0f]/85 text-left transition-all duration-300 hover:border-white/30 hover:bg-[#101217]/95 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60 cursor-pointer ${className}`}
      style={{
        boxShadow: "inset 0 1px 0 0 rgba(255,255,255,0.06)",
      }}
    >
      {/* Imagen superior */}
      <div className="relative h-[62%] w-full overflow-hidden">
        <img
          src={imageSrc}
          alt={imageAlt ?? titleLines.join(" ")}
          draggable={false}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,12,15,0) 45%, rgba(11,12,15,0.88) 92%, rgba(11,12,15,1) 100%)",
          }}
        />
      </div>
      
      {/* Título y botón circular inferior */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-4 pb-6 pt-2">
        <span className="text-center text-[11px] sm:text-xs font-medium uppercase tracking-[0.22em] leading-[1.45] text-white/90">
          {titleLines.map((line, idx) => (
            <span key={idx} className="block">
              {line}
            </span>
          ))}
        </span>
        
        <span
          aria-hidden="true"
          className="mt-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white/80 transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-white/65 group-hover:text-white"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3.5 8H12.5M12.5 8L8.75 4.25M12.5 8L8.75 11.75"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </button>
  );
}

export default CardArea;