// src/components/webDevelopmentService/WebDevelopmentService.jsx
import React, { useEffect, useRef } from 'react';
import PlatformLogos from '../../logos/PlatformLogos';

const PILLARS = [
  {
    title: 'React, Next.js & TypeScript',
    detail: 'Component architectures, Vite/Webpack bundling, state management, and responsive SSR/SPA delivery.',
  },
  {
    title: 'Interactive 3D & Motion',
    detail: 'Three.js spatial experiences, GSAP transitions, and high-frame-rate UI engineering.',
  },
  {
    title: 'Measured Performance',
    detail: 'Reduced Three.js web load times from 84s to 25s (-78% payload) and mobile web from 102s to 14s (-82%).',
  },
];

function WebDevelopmentService({ onClose, isOpen = false, sessionKey = 0 }) {
  const sectionRef = useRef(null);
  
  useEffect(() => {
    if (!isOpen && sessionKey === 0) return;
    if (sectionRef.current) {
      sectionRef.current.scrollTop = 0;
    }
  }, [isOpen, sessionKey]);
  
  return (
    <section
      ref={sectionRef}
      className="w-full h-screen overflow-y-auto px-8 md:px-14 py-8 flex flex-col justify-between bg-[#fbfbfd] text-[#1d1d1f] border-b border-black/10"
    >
      <div className="w-full flex flex-[0.1] items-center justify-end">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Web Development Service"
          className="w-10 h-10 rounded-full bg-black/[0.06] hover:bg-black/[0.12] text-[#1d1d1f] flex items-center justify-center transition-colors cursor-pointer"
        >
          <span className="text-lg leading-none font-light">×</span>
        </button>
      </div>
      
      <div className="flex flex-col lg:flex-row items-center gap-10 w-full" style={{ flex: 0.8 }}>
        <div className="flex-1 h-full min-h-0 flex flex-col gap-5 justify-center">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#6e6e73]">
            Floor 03 · Web Engineering
          </span>
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.06]">
            Web Development
          </h2>
          <p className="text-base md:text-xl text-[#424245] leading-relaxed max-w-2xl">
            End-to-end web frontends built with React, Next.js, TypeScript, Tailwind CSS, and Three.js,
            focused on tactile clarity and fast initial loads.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {PILLARS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white p-5 border border-black/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col gap-2"
              >
                <h3 className="text-sm font-semibold tracking-tight text-[#1d1d1f]">
                  {item.title}
                </h3>
                <p className="text-xs md:text-sm text-[#6e6e73] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
        
        <div className="w-full lg:w-[36%] flex flex-col gap-4 items-center justify-center">
          <div className="w-full rounded-3xl bg-white border border-black/[0.07] p-6">
            <PlatformLogos />
          </div>
        </div>
      </div>
      
      <div className="flex flex-[0.1] items-center justify-between text-xs font-mono uppercase tracking-widest text-[#6e6e73]">
        <span>03 / Web Development</span>
        <span>React · Next.js · TypeScript · Three.js</span>
      </div>
    </section>
  );
}

export default WebDevelopmentService;