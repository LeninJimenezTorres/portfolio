// src/components/aiEngineeringService/AiTechStackBlock.jsx
import React, { useRef } from 'react';
import { AI_TECH_STACK_DATA } from './aiEngineeringData';
import {useBlockScrollProgress} from "./useBlockScrollParallax";

function AiTechStackBlock({ scrollContainerRef }) {
  const sectionRef = useRef(null);
  const { headerExit, activeIndex, itemProgress } = useBlockScrollProgress(
    sectionRef,
    scrollContainerRef
  );
  
  const titleScale = 1 + headerExit * 0.65;
  const titleY = -headerExit * 140;
  const titleOpacity = Math.max(0, 1 - headerExit * 1.35);
  
  const subtitleScale = 1 + headerExit * 0.2;
  const subtitleTracking = headerExit * 0.22;
  const subtitleOpacity = Math.max(0, 1 - headerExit * 1.45);
  
  const columns = AI_TECH_STACK_DATA.columns;
  
  return (
    <section
      ref={sectionRef}
      className="relative w-full shrink-0 px-8 md:px-16 py-16 bg-[#fbfbfd] text-[#1d1d1f] border-b border-black/10"
    >
      <div className="max-w-6xl mx-auto flex flex-col">
        <div className="w-full flex items-center justify-between text-xs font-mono uppercase tracking-[0.2em] text-[#6e6e73] mb-10">
          <span>{AI_TECH_STACK_DATA.eyebrow}</span>
          <span>{AI_TECH_STACK_DATA.step}</span>
        </div>
        
        <div className="min-h-[72vh] flex flex-col justify-center overflow-visible">
          <h2
            className="text-5xl md:text-7xl font-semibold tracking-tight leading-[1.03] origin-left will-change-transform"
            style={{
              transform: `translate3d(0, ${titleY}px, 0) scale(${titleScale})`,
              opacity: titleOpacity,
            }}
          >
            {AI_TECH_STACK_DATA.title}
          </h2>
          <p
            className="mt-5 text-xl md:text-3xl text-[#424245] origin-left will-change-transform"
            style={{
              letterSpacing: `${subtitleTracking}em`,
              transform: `translate3d(${headerExit * 24}px, 0, 0) scale(${subtitleScale})`,
              opacity: subtitleOpacity,
              maxWidth: `${70 + headerExit * 30}%`,
            }}
          >
            {AI_TECH_STACK_DATA.subtitle}
          </p>
        </div>
        
        <div data-items-track="true" className="flex flex-col">
          {columns.map((col, idx) => {
            const isCurrent = idx === activeIndex;
            const fadeOpacity = isCurrent
              ? Math.min(1, 0.25 + itemProgress * 1.4)
              : idx < activeIndex
                ? 0.18
                : 0.35;
            
            return (
              <article
                key={col.label}
                className="min-h-screen flex flex-col justify-center text-left py-16 transition-opacity duration-300"
                style={{ opacity: fadeOpacity }}
              >
                <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#6e6e73] mb-3">
                  0{idx + 1} / 0{columns.length}
                </span>
                <h3 className="text-3xl md:text-5xl font-semibold tracking-tight text-[#1d1d1f]">
                  {col.label}
                </h3>
                <p className="mt-2 text-base md:text-xl text-[#6e6e73]">
                  {AI_TECH_STACK_DATA.subtitle}
                </p>
                <ul className="mt-8 flex flex-col gap-3 text-lg md:text-2xl text-[#1d1d1f]/90 max-w-3xl">
                  {col.items.map((item) => (
                    <li key={item} className="leading-snug">
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
        
        <div className="w-full flex items-center justify-between text-xs font-mono uppercase tracking-widest text-[#6e6e73] pt-8">
          <span>Google · Anthropic · Ollama · DeepSeek</span>
          <span>Keep scrolling ↓</span>
        </div>
      </div>
    </section>
  );
}

export default AiTechStackBlock;