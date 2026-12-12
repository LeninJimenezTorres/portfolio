import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useIsExposed } from './useIsExposed';

const STACK_ITEMS = [
  {
    id: 'mobile',
    indexLabel: '[ 01 / IOS & ANDROID ]',
    title: 'MOBILE',
    categoryTag: 'MOBILE ENGINEERING',
    background: 'linear-gradient(90deg, #6f0f75 0%, #560c5b 52%, #262328 100%)',
    textColor: '#ffffff',
    metaColor: 'rgba(255, 255, 255, 0.78)',
    imageUrl: '',
    imageAlt: 'Mobile engineering hardware visual',
  },
  {
    id: 'web',
    indexLabel: '[ 02 / FRONTEND & CREATIVE ]',
    title: 'WEB',
    categoryTag: 'WEB PLATFORMS',
    background: 'linear-gradient(90deg, #f3d5d5 0%, #ebd0d0 55%, #ded5d5 100%)',
    textColor: '#0c0c0c',
    metaColor: 'rgba(12, 12, 12, 0.72)',
    imageUrl: '',
    imageAlt: 'Web interface editorial preview',
  },
  {
    id: 'backend',
    indexLabel: '[ 03 / DISTRIBUTED SYSTEMS ]',
    title: 'BACKEND',
    categoryTag: 'INFRASTRUCTURE',
    background: 'linear-gradient(90deg, #0b4fa3 0%, #093f84 52%, #0c223f 100%)',
    textColor: '#ffffff',
    metaColor: 'rgba(255, 255, 255, 0.78)',
    imageUrl: '',
    imageAlt: 'Distributed backend server infrastructure',
  },
  {
    id: 'ai',
    indexLabel: '[ 04 / MACHINE LEARNING & INTELLIGENCE ]',
    title: 'AI ENGINEERING',
    categoryTag: 'AI SYSTEMS',
    background: 'linear-gradient(90deg, #f3c64f 0%, #d9a738 48%, #2a2419 100%)',
    textColor: '#0c0c0c',
    metaColor: 'rgba(12, 12, 12, 0.75)',
    imageUrl: '',
    imageAlt: 'Neural network and AI wave visualization',
  },
];

const TEXT_FADE_DELAY = 1;
const TEXT_FADE_DURATION = 3;

const CATEGORY_MARQUEE_DURATION = 5; // segundos por ciclo horizontal de categoryTag
const CATEGORY_MARQUEE_DISTANCE = 36; // px de desplazamiento horizontal (+36 a -36)

const TYPEWRITER_CHAR_MIN_MS = 75; // ms mínimos entre caracteres
const TYPEWRITER_CHAR_MAX_MS = 150; // ms máximos entre caracteres (mayor = más lento)
const TYPEWRITER_LOOP_PAUSE_MS = 3000; // ms de pausa antes de reiniciar el ciclo
const TYPEWRITER_START_DELAY_MS = 120; // ms iniciales antes de empezar cada pasada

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
          // Cadencia irregular típica de máquina de escribir mecánica
          const jitter = ((index * 37) % spanMs) + TYPEWRITER_CHAR_MIN_MS;
          timeoutId = setTimeout(typeNextChar, jitter);
        } else {
          // Pausa de carro/lectura antes de iniciar el siguiente ciclo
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

function StackSelector({ onSelectStack }) {
  const sectionRef = useRef(null);
  const ctxRef = useRef(null);
  const tweenRef = useRef(null);
  const categoryMoveTweenRef = useRef(null);
  const hasStartedRef = useRef(false);
  const isExposed = useIsExposed(sectionRef);
  const [typewriterActive, setTypewriterActive] = useState(false);
  
  useEffect(() => {
    if (!sectionRef.current) return;
    
    ctxRef.current = gsap.context(() => {
      gsap.set('.card-fade-text', { opacity: 0 });
    }, sectionRef);
    
    return () => {
      tweenRef.current?.kill();
      categoryMoveTweenRef.current?.kill();
      ctxRef.current?.revert();
    };
  }, []);
  
  useEffect(() => {
    if (!isExposed || hasStartedRef.current || !sectionRef.current || !ctxRef.current) return;
    
    hasStartedRef.current = true;
    setTypewriterActive(true);
    
    ctxRef.current.add(() => {
      tweenRef.current = gsap.to('.card-fade-text', {
        opacity: 1,
        delay: TEXT_FADE_DELAY,
        duration: TEXT_FADE_DURATION,
        ease: 'none',
        stagger: {
          amount: 1.2,
          from: 'start',
        },
        overwrite: 'auto',
      });
      
      categoryMoveTweenRef.current = gsap.fromTo(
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
    });
  }, [isExposed]);
  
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

            .fading-grid-overlay {
              background-image:
                linear-gradient(to right, rgba(255, 255, 255, 0.14) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255, 255, 255, 0.14) 1px, transparent 1px);
              background-size: 77px 77px;
              -webkit-mask-image: radial-gradient(ellipse 78% 85% at 68% 50%, #000 15%, rgba(0, 0, 0, 0.35) 60%, transparent 100%);
              mask-image: radial-gradient(ellipse 78% 85% at 68% 50%, #000 15%, rgba(0, 0, 0, 0.35) 60%, transparent 100%);
            }

            .side-media-mask {
              -webkit-mask-image: linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.65) 24%, #000 55%);
              mask-image: linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.65) 24%, #000 55%);
            }

            /* Underline editorial animado en hover de la card */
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
            .group:focus-visible .card-hover-underline::after {
              transform: scaleX(1);
            }
          `,
        }}
      />
      
      <section ref={sectionRef} className="min-h-screen w-full flex flex-col bg-black">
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
              className="group relative flex-1 self-stretch w-full min-h-[160px] md:min-h-[190px] overflow-hidden cursor-pointer select-none flex flex-col justify-between"
              style={{ background: item.background }}
            >
              {item.imageUrl && (
                <div className="hidden md:block absolute right-0 top-0 h-full w-[46%] side-media-mask pointer-events-none">
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover object-center opacity-85 transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              )}
              
              <div className="absolute inset-0 fading-grid-overlay pointer-events-none" />
              
              <div className="relative z-10 w-full h-full flex-1 px-6 md:px-12 py-6 md:py-7 flex flex-col justify-between">
                <div className="flex flex-[0.5] items-center justify-between gap-4">
                  <TypewriterIndexLabel
                    text={item.indexLabel}
                    active={typewriterActive}
                    className="card-fade-text typewriter-label stack-mono-meta text-[11px] md:text-xs font-medium uppercase"
                    style={{ color: item.metaColor }}
                  />
                  
                  <span
                    className="card-fade-text category-marquee-text stack-mono-meta text-[11px] md:text-xs font-medium uppercase hidden sm:inline"
                    style={{ color: item.metaColor }}
                  >
                    {item.categoryTag}
                  </span>
                </div>
                
                <div className="pt-4 flex-1">
                  <h2
                    className="card-fade-text card-hover-underline stack-serif text-2xl sm:text-5xl md:text-6xl lg:text-4xl font-semibold uppercase leading-none transition-transform duration-300 ease-out group-hover:translate-x-2"
                    style={{ color: item.textColor }}
                  >
                    {item.title}
                  </h2>
                </div>
              </div>
            </div>
            
            {idx < STACK_ITEMS.length - 1 && (
              <div
                className="w-full h-[2px] shrink-0"
                style={{ backgroundColor: '#eeeeee' }}
              />
            )}
          </React.Fragment>
        ))}
      </section>
    </>
  );
}

export default StackSelector;
