// StackSelector.jsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useIsExposed } from './useIsExposed';
import { STACK_ITEMS } from './StackItemsData';

export const STACK_REVEAL_DURATION = 3;

export const SEPARATOR_FADE_DURATION = 5;
export const SEPARATOR_FADE_DELAY = 1.2;
export const SEPARATOR_OPACITY_STEP = 0.1;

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
  const [activeIndex, setActiveIndex] = useState(0);
  
  const activeItem = STACK_ITEMS[activeIndex] ?? STACK_ITEMS[0];
  
  const selectIndex = useCallback((nextIdx) => {
    const total = STACK_ITEMS.length;
    if (!total) return;
    setActiveIndex(((nextIdx % total) + total) % total);
  }, []);
  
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
    const totalSteps = Math.round(1 / step);
    const stepDurationMs = (SEPARATOR_FADE_DURATION * 1000) / totalSteps;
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
  
  const handleSliderWheel = useCallback(
    (e) => {
      if (Math.abs(e.deltaY) < 4) return;
      e.preventDefault();
      selectIndex(activeIndex + (e.deltaY > 0 ? 1 : -1));
    },
    [activeIndex, selectIndex]
  );
  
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
        style={{ background: 'rgb(255 255 255 / 0.58)' }}
      >
        <div className="w-full flex flex-col flex-1 justify-center items-center bg-white">
          <div
            className="card-fade-text text-black stack-serif w-full flex flex-row flex-[0.1] bg-transparent justify-center items-end px-6 font-semibold uppercase text-l sm:text-l md:text-l lg:text-l"
            style={{ textShadow: '0 0 50px #000000' }}
          >
            <button
              type="button"
              title="Technologies Professional Skills"
              onClick={onOpenSkills}
              className="border-2 border-black rounded-none bg-transparent text-black px-4 py-0 cursor-pointer card-hover-underline hover:bg-black"
            >
              Technologies
            </button>
            <button
              type="button"
              title="Industries of Experience"
              onClick={onOpenIndustries}
              className="border-2 border-black rounded-none bg-transparent text-black px-4 py-0 cursor-pointer card-hover-underline hover:bg-black"
            >
              Industries Experience
            </button>
            <button
              type="button"
              title="Professional Credentials"
              onClick={onOpenCredentials}
              className="border-2 border-black rounded-none bg-transparent text-black px-4 py-0 cursor-pointer card-hover-underline hover:bg-black"
            >
              Professional Credentials
            </button>
          </div>
          
          <div className="w-full flex flex-col flex-[0.9] bg-transparent justify-center items-center px-8 md:px-16 py-10">
            <div className="w-full max-w-6xl flex-1 grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch border border-black/20 p-6 md:p-10">
              {/* Columna izquierda: BACKGROUND + selector vertical de categorías */}
              <div
                onWheel={handleSliderWheel}
                className="flex flex-col justify-between gap-8"
              >
                <div
                  className="card-fade-text text-black stack-serif font-semibold uppercase text-3xl sm:text-4xl"
                  style={{ textShadow: '0 0 100px #ffffff' }}
                >
                  Background
                </div>
                
                <div className="flex flex-col items-start gap-2 select-none my-auto">
                  <button
                    type="button"
                    aria-label="Previous category"
                    onClick={() => selectIndex(activeIndex - 1)}
                    className="text-xs text-black/70 hover:text-black cursor-pointer px-1"
                  >
                    ▲
                  </button>
                  
                  <div
                    role="listbox"
                    aria-label="Stack categories"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        selectIndex(activeIndex - 1);
                      } else if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        selectIndex(activeIndex + 1);
                      } else if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectStack?.(activeItem.id);
                      }
                    }}
                    className="card-fade-text stack-mono-meta text-sm md:text-base font-medium uppercase text-black flex items-center gap-2 cursor-pointer"
                  >
                    <span>-</span>
                    <span>{activeItem.categoryTag || activeItem.title}</span>
                  </div>
                  
                  <button
                    type="button"
                    aria-label="Next category"
                    onClick={() => selectIndex(activeIndex + 1)}
                    className="text-xs text-black/70 hover:text-black cursor-pointer px-1"
                  >
                    ▼
                  </button>
                </div>
                
                <div
                  className="w-full h-[1px]"
                  style={{ backgroundColor: '#000000', opacity: dividerOpacity }}
                />
              </div>
              
              {/* Columna derecha: meta arriba y h2 abajo */}
              <div className="flex flex-col justify-between py-4">
                <div className="flex items-center justify-end">
                  <TypewriterIndexLabel
                    text={activeItem.indexLabel}
                    active={typewriterActive}
                    className="card-fade-text typewriter-label stack-mono-meta text-[11px] md:text-xs font-medium uppercase"
                    style={{ opacity: 0, color: activeItem.metaColor || '#000000' }}
                  />
                </div>
                
                <div className="group flex flex-col items-end justify-end pt-12">
                  <button
                    type="button"
                    onClick={() => onSelectStack?.(activeItem.id)}
                    className="cursor-pointer bg-transparent border-0 p-0 text-right"
                  >
                    <h2
                      className="card-fade-text card-hover-underline stack-serif text-2xl sm:text-3xl md:text-4xl font-semibold uppercase leading-none transition-transform duration-300 ease-out group-hover:-translate-x-2"
                      style={{ opacity: 0, color: activeItem.textColor || '#000000' }}
                    >
                      {activeItem.title}
                    </h2>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default StackSelector;
