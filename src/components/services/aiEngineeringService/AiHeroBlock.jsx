// src/components/aiEngineeringService/AiHeroBlock.jsx
import React, { useEffect, useRef, useState } from 'react';
import { AI_HERO_DATA } from './aiEngineeringData';
import aiServicesVideo from '../../../assets/services/AiServices.mp4';

// Variable de control para la velocidad de reproducción del video (1 = normal, <1 lento, >1 rápido)
export const AI_HERO_VIDEO_PLAYBACK_RATE = 1;

function AiHeroBlock({
                       onNext,
                       onVisibilityChange,
                       playbackRate = AI_HERO_VIDEO_PLAYBACK_RATE,
                     }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    
    video.playbackRate = playbackRate;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }, [playbackRate]);
  
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return undefined;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio > 0.02;
        setIsHeroVisible(visible);
        onVisibilityChange?.(visible);
      },
      { threshold: [0, 0.02, 0.5] }
    );
    
    observer.observe(section);
    return () => observer.disconnect();
  }, [onVisibilityChange]);
  
  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen shrink-0 snap-start px-8 md:px-14 py-8 flex flex-col justify-between bg-[#fbfbfd] text-[#1d1d1f] border-b border-black/10 overflow-hidden"
    >
      {isHeroVisible && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
        >
          <video
            ref={videoRef}
            src={aiServicesVideo}
            autoPlay
            loop
            muted
            playsInline
            disablePictureInPicture
            controls={false}
            controlsList="nodownload nofullscreen noremoteplayback noplaybackrate"
            onLoadedMetadata={() => {
              if (videoRef.current) {
                videoRef.current.playbackRate = playbackRate;
              }
            }}
            className="w-full h-full object-cover pointer-events-none select-none"
          />
          <div className="absolute inset-0 bg-[#fbfbfd]/65" />
        </div>
      )}
      
      <div className="relative z-10 w-full flex flex-[0.1] items-center justify-between text-xs font-mono uppercase tracking-[0.2em] text-[#ffffff]">
        <span>{AI_HERO_DATA.eyebrow}</span>
      </div>
      
      <div className="relative z-10 flex flex-col items-center justify-center text-center gap-4" style={{ flex: 0.8 }}>
        <h1 className="text-5xl md:text-7xl font-semibold tracking-tight leading-[1.04] text-white">
          {AI_HERO_DATA.title}
        </h1>
        <p className="text-xl md:text-3xl font-normal tracking-tight text-[#f2f2f5]">
          {AI_HERO_DATA.subtitle}
        </p>
      </div>
      
      <div className="relative z-10 flex flex-[0.1] items-center justify-between text-xs font-mono uppercase tracking-widest text-[#ffffff]">
        <span>{AI_HERO_DATA.footerLeft}</span>
        <button
          type="button"
          onClick={onNext}
          className="cursor-pointer hover:text-white/80 transition-colors"
        >
          {AI_HERO_DATA.footerRight} ↓
        </button>
      </div>
    </section>
  );
}

export default AiHeroBlock;