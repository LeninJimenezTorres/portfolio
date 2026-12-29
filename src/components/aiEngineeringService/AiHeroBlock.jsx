// src/components/aiEngineeringService/AiHeroBlock.jsx
import React from 'react';
import { AI_HERO_DATA } from './aiEngineeringData';

function AiHeroBlock({ onNext }) {
  return (
    <section className="w-full h-screen shrink-0 snap-start px-8 md:px-14 py-8 flex flex-col justify-between bg-[#fbfbfd] text-[#1d1d1f] border-b border-black/10">
      <div className="w-full flex flex-[0.1] items-center justify-between text-xs font-mono uppercase tracking-[0.2em] text-[#6e6e73]">
        <span>{AI_HERO_DATA.eyebrow}</span>
      </div>
      
      <div className="flex flex-col items-center justify-center text-center gap-4" style={{ flex: 0.8 }}>
        <h1 className="text-5xl md:text-7xl font-semibold tracking-tight leading-[1.04]">
          {AI_HERO_DATA.title}
        </h1>
        <p className="text-xl md:text-3xl font-normal tracking-tight text-[#424245]">
          {AI_HERO_DATA.subtitle}
        </p>
      </div>
      
      <div className="flex flex-[0.1] items-center justify-between text-xs font-mono uppercase tracking-widest text-[#6e6e73]">
        <span>{AI_HERO_DATA.footerLeft}</span>
        <button
          type="button"
          onClick={onNext}
          className="cursor-pointer hover:text-[#1d1d1f] transition-colors"
        >
          {AI_HERO_DATA.footerRight} ↓
        </button>
      </div>
    </section>
  );
}

export default AiHeroBlock;