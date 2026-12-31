// src/components/backendDevelopmentService/BackendDevelopmentService.jsx
import React, { useEffect, useRef } from 'react';
import PlatformLogos from '../../logos/PlatformLogos';

const DOMAINS = [
  {
    title: 'APIs & Backend Services',
    detail: 'Python (Django, Flask), Node.js, NestJS, .NET / C#, and PHP (3 yrs) with REST, GraphQL, and WebSockets.',
  },
  {
    title: 'Cloud & CI/CD Delivery',
    detail: 'AWS (3 yrs), Google Cloud (3 yrs), Azure DevOps, Docker (3 yrs), GitHub Actions, Jenkins, GitLab CI, and Tekton.',
  },
  {
    title: 'Database Administration',
    detail: 'Schema design, SQL Server Administration, SSMS, MySQL/SQL operations, and reliable transactional workflows.',
  },
];

function BackendDevelopmentService({ onClose, isOpen = false, sessionKey = 0 }) {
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
          aria-label="Close Backend, Cloud & Database Service"
          className="w-10 h-10 rounded-full bg-black/[0.06] hover:bg-black/[0.12] text-[#1d1d1f] flex items-center justify-center transition-colors cursor-pointer"
        >
          <span className="text-lg leading-none font-light">×</span>
        </button>
      </div>
      
      <div className="flex flex-col lg:flex-row items-center gap-10 w-full" style={{ flex: 0.8 }}>
        <div className="flex-1 h-full min-h-0 flex flex-col gap-5 justify-center">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#6e6e73]">
            Floor 04 · Systems, Cloud &amp; Data
          </span>
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.06]">
            Backend, Cloud &amp; Database Admin
          </h2>
          <p className="text-base md:text-xl text-[#424245] leading-relaxed max-w-2xl">
            Resilient APIs, containerized cloud infrastructure, automated release pipelines, and disciplined
            relational database administration.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {DOMAINS.map((item) => (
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
        <span>04 / Backend &amp; Cloud Services</span>
        <span>Python · Node/Nest · AWS/GCP · SQL Admin</span>
      </div>
    </section>
  );
}

export default BackendDevelopmentService;