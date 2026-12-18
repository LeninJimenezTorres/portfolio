// src/components/aboutMeContent/AboutMeContent.jsx
import React, { useEffect, useRef, useState } from 'react';
import { Z_INDEX_ABOUT_ME_CONTENT } from "../../constants/zIndexComponents";

export const ABOUT_ME_CONTENT_FADE_DURATION_MS = 3000;

const CREDENTIAL_ITEMS = Object.freeze([
  { id: 'studies', label: 'Studies', indexTag: '[ 01 ]' },
  { id: 'certifications', label: 'Certifications', indexTag: '[ 02 ]' },
  { id: 'courses', label: 'Courses', indexTag: '[ 03 ]' },
]);

const TAG_CLASS = 'stack-mono-meta uppercase';

function CredentialButton({ item, isActive, onSelect }) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={() => onSelect?.(item.id)}
      className={`${TAG_CLASS} text-[11px] md:text-xs font-medium px-4 py-2.5 border transition-colors duration-200 cursor-pointer select-none inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
        isActive
          ? 'bg-black text-black border-black'
          : 'bg-white/60 text-black/85 border-black hover:text-white hover:border-white hover:bg-black'
      }`}
    >
      <span className="opacity-70">{item.indexTag}</span>
      <span>{item.label}</span>
    </button>
  );
}

function AboutMeContent({
                          activeItemId = null,
                          onSelectCredential,
                          onBack
                        }) {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setIsVisible(true);
    });
    
    return () => window.cancelAnimationFrame(rafId);
  }, []);
  
  return (
    <section
      ref={containerRef}
      aria-labelledby="about-me-heading"
      aria-hidden={!isVisible}
      style={{
        position: 'fixed',
        transitionDuration: `${ABOUT_ME_CONTENT_FADE_DURATION_MS}ms`,
        zIndex: Z_INDEX_ABOUT_ME_CONTENT,
      }}
      className={`inset-0 w-screen h-screen px-6 md:px-12 py-10 flex flex-col justify-between bg-white/60 text-black pointer-events-none transition-opacity ease-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="flex flex-col flex-1 gap-6">
        <div className="card-fade-text stack-serif w-full flex flex-col flex-[0.1] bg-transparent justify-center items-end px-6">
          <button
            type="button"
            title="Professional Credentials"
            onClick={onBack}
            className="border-2 border-black rounded-none bg-transparent text-black px-4 py-0 cursor-pointer font-bold uppercase text-l sm:text-l md:text-l lg:text-l pointer-events-auto hover:bg-white"
            style={{textShadow: "0 0 50px #000000"}}
          >
            Back
          </button>
        </div>
        
        <div className="w-full flex flex-col flex-[0.3] gap-2 justify-center items-start">
          <div className="w-full flex flex-row flex-1 justify-between">
            <div className="w-full flex flex-col flex-1 gap-2 justify-center items-start">
              <h1
                id="about-me-heading"
                className={`${TAG_CLASS} text-2xl md:text-4xl font-semibold text-black`}
              >
                I&apos;m Lenin
              </h1>
              <p className={`${TAG_CLASS} text-xs md:text-sm font-medium text-black/80`}>
                Professional credentials
              </p>
            </div>
            <div className="w-full flex flex-col flex-1 gap-2 font-bold justify-center items-end">
              Interests
            </div>
          </div>
          <div role="separator" className="w-full h-[2px] bg-black/25" />
        </div>
        
        <nav
          aria-label="Profesional credentials"
          className={`flex flex-wrap flex-[0.5] items-center gap-3 md:gap-4 justify-between px-20 ${
            isVisible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {CREDENTIAL_ITEMS.map((item) => (
            <CredentialButton
              key={item.id}
              item={item}
              isActive={activeItemId === item.id}
              onSelect={onSelectCredential}
            />
          ))}
        </nav>
      </div>
      
      <div className="w-full flex flex-col flex-[0.1] justify-center items-center gap-2">
        <div role="separator" className="w-full h-[2px] bg-black/25" />
        <p className={`${TAG_CLASS} text-[11px] md:text-xs font-medium text-black/75 text-center`}>
          Developing since 2019
        </p>
      </div>
    </section>
  );
}

export default AboutMeContent;