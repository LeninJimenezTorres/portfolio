import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useIsExposed } from './useIsExposed';

export const STACK_REVEAL_DURATION = 3;

export const SEPARATOR_FADE_DURATION = 5;
export const SEPARATOR_FADE_DELAY = 1.2;
export const SEPARATOR_OPACITY_STEP = 0.1;

const STACK_ITEMS = [
  {
    id: 'mobile',
    indexLabel: '[ 01 / IOS & ANDROID ]',
    title: 'MOBILE',
    categoryTag: 'MOBILE ENGINEERING',
    textColor: '#ffffff',
    metaColor: 'rgba(255, 255, 255, 0.78)',
  },
  {
    id: 'web',
    indexLabel: '[ 02 / FRONTEND & CREATIVE ]',
    title: 'WEB',
    categoryTag: 'WEB PLATFORMS',
    textColor: '#ffffff',
    metaColor: 'rgba(255, 255, 255, 0.78)',
  },
  {
    id: 'backend',
    indexLabel: '[ 03 / DISTRIBUTED SYSTEMS ]',
    title: 'BACKEND',
    categoryTag: 'INFRASTRUCTURE',
    textColor: '#ffffff',
    metaColor: 'rgba(255, 255, 255, 0.78)',
  },
  {
    id: 'ai',
    indexLabel: '[ 04 / MACHINE LEARNING & INTELLIGENCE ]',
    title: 'AI ENGINEERING',
    categoryTag: 'AI SYSTEMS',
    textColor: '#ffffff',
    metaColor: 'rgba(255, 255, 255, 0.78)',
  },
];

const TEXT_FADE_DELAY = 0.2;

const CATEGORY_MARQUEE_DURATION = 5;
const CATEGORY_MARQUEE_DISTANCE = 36;

const TYPEWRITER_CHAR_MIN_MS = 75;
const TYPEWRITER_CHAR_MAX_MS = 150;
const TYPEWRITER_LOOP_PAUSE_MS = 3000;
const TYPEWRITER_START_DELAY_MS = 120;

function TypewriterIndexLabel({ text, active, className, style }) {
  const [displayedText, setDisplayedText] = useState(text);
  
  useEffect(() => {
    if (!active) {
      setDisplayedText('');
      return;
    }
    
    let cancelled = false;
    let timeoutId = null;
    const spanMs = Math.max(1, TYPEWRITER_CHAR_MAX_MS - TYPEWRITER_CHAR_MIN_MS);
    
    const runLoop = () => {
      let index = 0;
      setDisplayedText('');
      
      const typeNextChar = () => {
        if (cancelled) return;
        
        if (index < text.length) {
          index += 1;
          setDisplayedText(text.slice(0, index));
          const jitter = ((index * 37) % spanMs) + TYPEWRITER_CHAR_MIN_MS;
          timeoutId = setTimeout(typeNextChar, jitter);
        } else {
          timeoutId = setTimeout(runLoop, TYPEWRITER_LOOP_PAUSE_MS);
        }
      };
      
      timeoutId = setTimeout(typeNextChar, TYPEWRITER_START_DELAY_MS);
    };
    
    runLoop();
    
    return () => {
      cancelled = true;
      if (timeoutId !== null) clearTimeout(timeoutId);
    };
  }, [active, text]);
  
  return (
    <span className={className} style={style}>
      {displayedText}
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: '0.55ch',
          marginLeft: '1px',
          opacity: active ? 0.85 : 0,
        }}
      >
        _
      </span>
    </span>
  );
}

function StackSelector({ onSelectStack, onOpenCredentials, onOpenIndustries, onOpenSkills, forceStart = false }) {
  const sectionRef = useRef(null);
  const isExposed = useIsExposed(sectionRef);
  const shouldStart = forceStart || isExposed;
  const [typewriterActive, setTypewriterActive] = useState(false);
  const [dividerOpacity, setDividerOpacity] = useState(0);
  
  useEffect(() => {
    if (!shouldStart || !sectionRef.current) return;
    
    setTypewriterActive(true);
    
    const staggerAmount = STACK_REVEAL_DURATION * 0.45;
    const itemDuration = Math.max(0.5, STACK_REVEAL_DURATION - staggerAmount);
    
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.card-fade-text',
        { opacity: 0 },
        {
          opacity: 1,
          delay: TEXT_FADE_DELAY,
          duration: itemDuration,
          ease: 'power2.out',
          stagger: {
            amount: staggerAmount,
            from: 'start',
          },
          overwrite: true,
        }
      );
      
      gsap.fromTo(
        '.category-marquee-text',
        { x: CATEGORY_MARQUEE_DISTANCE },
        {
          x: -CATEGORY_MARQUEE_DISTANCE,
          duration: CATEGORY_MARQUEE_DURATION,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        }
      );
    }, sectionRef);
    
    return () => {
      ctx.revert();
    };
  }, [shouldStart]);
  
  useEffect(() => {
    if (!shouldStart) {
      setDividerOpacity(0);
      return;
    }
    
    const step = Math.max(0.01, Math.min(1, SEPARATOR_OPACITY_STEP));
    const totalSteps = Math.round(1 / step); // 10 pasos exactos
    const stepDurationMs = (SEPARATOR_FADE_DURATION * 1000) / totalSteps; // 5600ms por paso
    const startAt = performance.now() + SEPARATOR_FADE_DELAY * 1000;
    
    let rafId = null;
    let cancelled = false;
    
    setDividerOpacity(0);
    
    const tick = (now) => {
      if (cancelled) return;
      
      if (now < startAt) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      
      const elapsed = now - startAt;
      const completedSteps = Math.min(totalSteps, Math.floor(elapsed / stepDurationMs));
      const nextOpacity = Math.min(1, completedSteps / totalSteps);
      
      setDividerOpacity((prev) => (prev === nextOpacity ? prev : nextOpacity));
      
      if (completedSteps >= totalSteps) {
        return;
      }
      
      rafId = requestAnimationFrame(tick);
    };
    
    rafId = requestAnimationFrame(tick);
    
    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [shouldStart]);
  
  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Inter:wght@400;500;600&display=swap');

            .stack-serif {
              font-family: 'Cinzel', Georgia, serif;
              letter-spacing: 0.03em;
            }

            .stack-mono-meta {
              font-family: 'Inter', sans-serif;
              letter-spacing: 0.14em;
            }

            .card-hover-underline {
              position: relative;
              display: inline-block;
            }

            .card-hover-underline::after {
              content: '';
              position: absolute;
              left: 0;
              bottom: -0.08em;
              width: 100%;
              height: 2px;
              background-color: currentColor;
              transform: scaleX(0);
              transform-origin: left center;
              transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
            }

            .group:hover .card-hover-underline::after,
            .group:focus-visible .card-hover-underline::after,
            .card-hover-underline:hover::after {
              transform: scaleX(1);
            }
          `,
        }}
      />
      
      <section
        ref={sectionRef}
        className="min-h-screen w-full flex flex-col"
        style={{ background: 'rgb(0 0 0 / 0.58)' }}
      >
        <div className="w-full flex flex-col flex-1 justify-center items-center">
          <div className="card-fade-text text-white stack-serif w-full flex flex-row flex-[0.1] bg-transparent justify-center items-end px-6 font-semibold uppercase text-l sm:text-l md:text-l lg:text-l" style={{ textShadow: "0 0 50px #000000" }}>
            <button
              type="button"
              title="Technologies Professional Skills"
              onClick={onOpenSkills}
              className="border-2 border-white rounded-none bg-transparent text-white px-4 py-0 cursor-pointer card-hover-underline hover:bg-black"
            >
              Technologies
            </button>
            <button
              type="button"
              title="Industries of Experience"
              onClick={onOpenIndustries}
              className="border-2 border-white rounded-none bg-transparent text-white px-4 py-0 cursor-pointer card-hover-underline hover:bg-black"
            >
              Industries Experience
            </button>
            <button
              type="button"
              title="Professional Credentials"
              onClick={onOpenCredentials}
              className="border-2 border-white rounded-none bg-transparent text-white px-4 py-0 cursor-pointer card-hover-underline hover:bg-black"
            >
              Professional Credentials
            </button>
          </div>
          <div className="card-fade-text text-black stack-serif w-full flex flex-col flex-[0.6] bg-transparent justify-center items-center px-6 font-semibold uppercase text-3xl sm:text-4xl md:text-3xl lg:text-3xl" style={{ textShadow: "0 0 100px #ffffff" }}>
            Background
          </div>
          <div className="w-4/5 flex flex-col flex-[0.3] px-6 pb-4">
            {STACK_ITEMS.map((item, idx) => (
              <React.Fragment key={item.id}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectStack?.(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStack?.(item.id);
                    }
                  }}
                  className="group relative flex-1 self-stretch w-full min-h-[100px] md:min-h-[100px] overflow-hidden cursor-pointer select-none flex flex-col justify-between"
                  style={{ background: 'transparent' }}
                >
                  <div className="relative z-10 w-full h-full flex-1 px-6 md:px-12 flex flex-col justify-between">
                    <div className="flex flex-[0.2] items-center justify-between gap-4">
                      <TypewriterIndexLabel
                        text={item.indexLabel}
                        active={typewriterActive}
                        className="card-fade-text typewriter-label stack-mono-meta text-[11px] md:text-xs font-medium uppercase"
                        style={{ opacity: 0, color: item.metaColor }}
                      />
                    </div>
                    
                    <div className="pt-4 flex-[0.6]">
                      <h2
                        className="card-fade-text card-hover-underline stack-serif text-xl sm:text-2xl md:text-xl lg:text-xl font-semibold uppercase leading-none transition-transform duration-300 ease-out group-hover:translate-x-2"
                        style={{ opacity: 0, color: item.textColor }}
                      >
                        {item.title}
                      </h2>
                    </div>
                    
                    <div className="flex flex-[0.2] items-center justify-end gap-4">
                  <span
                    className="card-fade-text category-marquee-text stack-mono-meta text-[11px] md:text-xs font-medium uppercase hidden sm:inline"
                    style={{ opacity: 0, color: item.metaColor }}
                  >
                    {item.categoryTag}
                  </span>
                    </div>
                    
                    {idx < STACK_ITEMS.length - 1 && (
                      <div
                        className="w-full h-[1px] shrink-0"
                        style={{ backgroundColor: '#ffffff', opacity: dividerOpacity }}
                      />
                    )}
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default StackSelector;
