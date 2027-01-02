// src/components/knowledge/Knowledge.jsx
import React from "react";
import knowledgeStudies from "../../assets/knowledge/knowledge_studies.png";
import knowledgeCredentials from "../../assets/knowledge/knowledge_credentials.png";
import knowledgeCourses from "../../assets/knowledge/knowledge_courses.png";
import knowledgeBackground from "../../assets/knowledge/knowledge_background.jpeg";
import { Z_INDEX_ABOUT_ME_CONTENT } from "../../constants/zIndexComponents";

export const KNOWLEDGE_ITEMS = [
  {
    id: "studies",
    title: "STUDIES",
    imageSrc: knowledgeStudies,
    imageAlt: "Studies",
    variant: "light",
  },
  {
    id: "certifications",
    title: "CREDENTIALS",
    imageSrc: knowledgeCredentials,
    imageAlt: "Credentials",
    variant: "dark",
  },
  {
    id: "courses",
    title: "COURSES",
    imageSrc: knowledgeCourses,
    imageAlt: "Courses",
    variant: "light",
  },
];

const KNOWLEDGE_PULSE_KEYFRAMES = `
  @keyframes knowledgeScrollUpPulse {
    0%, 100% {
      transform: translateY(0) scale(1);
      opacity: 0.85;
    }
    50% {
      transform: translateY(-4px) scale(1.06);
      opacity: 1;
    }
  }
`;

export function Knowledge({
                            activeItemId = null,
                            onSelectCredential,
                            onOpenMenu,
                            onScrollToAreas,
                            className = "",
                            style = {},
                          }) {
  return (
    <section
      aria-label="Knowledge"
      className={`relative w-full min-w-0 min-h-screen overflow-hidden bg-cover bg-center bg-no-repeat text-[#111214] ${className}`}
      style={{
        zIndex: Z_INDEX_ABOUT_ME_CONTENT,
        backgroundImage: `url(${knowledgeBackground})`,
        ...style,
      }}
    >
      <style>{KNOWLEDGE_PULSE_KEYFRAMES}</style>
      
      {/* Contenido principal */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1440px] flex-col justify-between px-6 py-7 sm:px-10 md:px-14">
        <header className="relative flex items-start justify-between gap-6">
          <div className="flex flex-col gap-2">
            {/* Emblema superior izquierdo */}
            <svg
              width="28"
              height="18"
              viewBox="0 0 28 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-[#111214] mb-3"
              aria-hidden="true"
            >
              <circle cx="8" cy="10" r="6.5" fill="currentColor" />
              <circle cx="20.5" cy="7" r="4.5" fill="currentColor" />
            </svg>
            
            <h2 className="text-2xl sm:text-4xl md:text-[42px] font-medium uppercase tracking-[0.06em] leading-none text-[#0e0f11]">
              KNOWLEDGE
            </h2>
            <p className="text-sm sm:text-base font-normal text-[#1f2228]/85">
              Academic background
            </p>
          </div>
          
          {/* Botón Scroll UP hacia Areas */}
          <button
            type="button"
            onClick={onScrollToAreas}
            aria-label="Volver a Technological Areas"
            style={{ animation: "knowledgeScrollUpPulse 2.4s ease-in-out infinite" }}
            className="absolute top-0 left-1/2 -translate-x-1/2 cursor-pointer bg-transparent border-0 p-1.5 flex flex-col items-center gap-1 text-[#111214]/80 hover:text-[#111214] focus:outline-none"
          >
            <svg
              width="22"
              height="34"
              viewBox="0 0 22 34"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="1.5"
                y="1.5"
                width="19"
                height="31"
                rx="9.5"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M7.5 14L11 10.2L14.5 14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="11" cy="22" r="1.8" fill="currentColor" />
            </svg>
          </button>
          
          {/* Menú superior derecho */}
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open menu"
            className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded text-[#111214]/85 transition-colors hover:text-[#111214] focus:outline-none cursor-pointer"
          >
            <svg
              width="22"
              height="16"
              viewBox="0 0 22 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <line x1="0" y1="2" x2="22" y2="2" stroke="currentColor" strokeWidth="1.6" />
              <line x1="0" y1="8" x2="22" y2="8" stroke="currentColor" strokeWidth="1.6" />
              <line x1="0" y1="14" x2="22" y2="14" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </header>
        
        {/* Tarjetas centrales: STUDIES, CREDENTIALS, COURSES */}
        <div className="my-auto grid grid-cols-1 gap-6 pt-10 pb-8 md:grid-cols-3 md:gap-7">
          {KNOWLEDGE_ITEMS.map((item) => {
            const isDark = item.variant === "dark";
            const isActive = activeItemId === item.id;
            
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectCredential?.(item.id)}
                className={`group relative flex h-[400px] sm:h-[440px] lg:h-[470px] w-full flex-col justify-end overflow-hidden rounded-xl text-left transition-all duration-300 cursor-pointer focus:outline-none hover:underline hover:underline-offset-8 ${
                  isDark
                    ? "bg-[#121418]/90 text-white shadow-[0_24px_60px_rgba(0,0,0,0.22)]"
                    : "bg-[#efeeea]/85 text-[#14161a] shadow-[0_18px_45px_rgba(15,18,24,0.08)]"
                } ${
                  isActive
                    ? "ring-2 ring-[#111214] -translate-y-1"
                    : "hover:-translate-y-1.5"
                }`}
              >
                <img
                  src={item.imageSrc}
                  alt={item.imageAlt}
                  draggable={false}
                  className="absolute inset-0 h-full w-full p-4  object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                />
                
                <div className="relative z-10 flex w-full flex-col items-center pb-7 pt-4">
                  <span className="text-xs sm:text-sm font-medium uppercase tracking-[0.22em]">
                    {item.title}
                  </span>
                  <span
                    className={`mt-3 h-[1.5px] w-10 transition-all duration-300 group-hover:w-16 ${
                      isDark ? "bg-white/80" : "bg-[#111214]/45"
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Knowledge;