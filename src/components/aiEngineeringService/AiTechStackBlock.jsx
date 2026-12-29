// src/components/aiEngineeringService/AiTechStackBlock.jsx
import React from 'react';
import { AI_TECH_STACK_DATA } from './aiEngineeringData';

function AiTechStackBlock() {
  return (
    <section className="w-full h-screen shrink-0 snap-start px-8 md:px-14 py-8 flex flex-col justify-between bg-[#fbfbfd] text-[#1d1d1f] border-b border-black/10">
      <div className="w-full flex flex-[0.1] items-center justify-between text-xs font-mono uppercase tracking-[0.2em] text-[#6e6e73]">
        <span>{AI_TECH_STACK_DATA.eyebrow}</span>
        <span>{AI_TECH_STACK_DATA.step}</span>
      </div>
      
      <div className="flex flex-col justify-center gap-8 max-w-6xl w-full mx-auto" style={{ flex: 0.8 }}>
        <div className="flex flex-col gap-2">
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.06]">
            {AI_TECH_STACK_DATA.title}
          </h2>
          <p className="text-lg md:text-2xl text-[#424245]">
            {AI_TECH_STACK_DATA.subtitle}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {AI_TECH_STACK_DATA.columns.map((col) => (
            <div
              key={col.label}
              className="rounded-3xl bg-white p-7 border border-black/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col gap-4"
            >
              <h3 className="text-lg font-semibold tracking-tight text-[#1d1d1f]">
                {col.label}
              </h3>
              <ul className="flex flex-col gap-2.5 text-sm md:text-base text-[#424245]">
                {col.items.map((item) => (
                  <li key={item} className="leading-snug">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex flex-[0.1] items-center justify-between text-xs font-mono uppercase tracking-widest text-[#6e6e73]">
        <span>Google · Anthropic · Ollama · DeepSeek</span>
        <span>Next: Bots Integration ↓</span>
      </div>
    </section>
  );
}

export default AiTechStackBlock;