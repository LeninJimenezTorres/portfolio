// src/components/portada/Portada.jsx
import React, { useCallback, useEffect, useRef } from "react";
import portadaStaticBackground from "../../assets/portada/portada_staticBackground.png";
import portadaBooks from "../../assets/portada/portada_books.png";
import portadaCharacter from "../../assets/portada/portada_character.png";
import { Z_INDEX_PORTADA } from "../../constants/zIndexComponents";

// --- Constantes globales de parallax por puntero (fáciles de ajustar) ---
export const MOUSE_PARALLAX_ENABLED = true;
export const MOUSE_PARALLAX_BASE_OVERSCAN_SCALE = 1.08;
export const MOUSE_PARALLAX_MAX_OFFSET_PX = 36;
export const MOUSE_PARALLAX_DEFAULT_LERP = 0.1;

export const PARALLAX_LAYERS = [
  {
    id: "staticBackground",
    src: portadaStaticBackground,
    alt: "Fondo fijo de portada",
    zIndex: 1,
    baseOffsetX: 0,
    baseOffsetY: 0,
    moveX: 0,
    moveY: 0,
    lerp: 0,
    scale: 1.02,
  },
  {
    id: "books",
    src: portadaBooks,
    alt: "Libros de portada",
    zIndex: 3,
    baseOffsetX: 0, // Ajusta aquí si los libros vienen corridos en X (ej. -6)
    baseOffsetY: 64, // Ajusta aquí si los libros vienen corridos en Y (ej. 4)
    moveX: 16,
    moveY: 11,
    lerp: 0.08,
    scale: MOUSE_PARALLAX_BASE_OVERSCAN_SCALE,
  },
  {
    id: "character",
    src: portadaCharacter,
    alt: "Personaje de portada",
    zIndex: 2,
    baseOffsetX: 0, // Ajusta aquí si el personaje viene corrido en X
    baseOffsetY: -20, // Ajusta aquí si el personaje viene corrido en Y
    moveX: 30,
    moveY: 20,
    lerp: 0.15,
    scale: MOUSE_PARALLAX_BASE_OVERSCAN_SCALE + 0.03,
  },
];

const PULSE_KEYFRAMES = `
  @keyframes portadaPulse {
    0%, 100% {
      transform: scale(1);
      opacity: 0.85;
    }
    50% {
      transform: scale(1.06);
      opacity: 1;
    }
  }
`;

export function Portada({ onEnterGameMode, className = "", style = {} }) {
  const containerRef = useRef(null);
  const layerRefs = useRef({});
  const targetPointerRef = useRef({ x: 0, y: 0 });
  const currentOffsetsRef = useRef({
    staticBackground: { x: 0, y: 0 },
    books: { x: 0, y: 0 },
    character: { x: 0, y: 0 },
  });
  const rafIdRef = useRef(null);
  
  const handlePointerMove = useCallback((event) => {
    if (!MOUSE_PARALLAX_ENABLED) return;
    const el = containerRef.current;
    if (!el) return;
    
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    
    targetPointerRef.current.x = Math.max(-1, Math.min(1, nx));
    targetPointerRef.current.y = Math.max(-1, Math.min(1, ny));
  }, []);
  
  const handlePointerLeave = useCallback(() => {
    targetPointerRef.current.x = 0;
    targetPointerRef.current.y = 0;
  }, []);
  
  useEffect(() => {
    const tick = () => {
      const { x: px, y: py } = targetPointerRef.current;
      
      for (const layer of PARALLAX_LAYERS) {
        const node = layerRefs.current[layer.id];
        if (!node) continue;
        
        const current = currentOffsetsRef.current[layer.id] ?? { x: 0, y: 0 };
        const baseX = layer.baseOffsetX ?? 0;
        const baseY = layer.baseOffsetY ?? 0;
        
        if (!MOUSE_PARALLAX_ENABLED || layer.lerp <= 0) {
          current.x = 0;
          current.y = 0;
        } else {
          const targetX =
            Math.max(
              -MOUSE_PARALLAX_MAX_OFFSET_PX,
              Math.min(MOUSE_PARALLAX_MAX_OFFSET_PX, layer.moveX)
            ) * px;
          const targetY =
            Math.max(
              -MOUSE_PARALLAX_MAX_OFFSET_PX,
              Math.min(MOUSE_PARALLAX_MAX_OFFSET_PX, layer.moveY)
            ) * py;
          
          const speed = layer.lerp ?? MOUSE_PARALLAX_DEFAULT_LERP;
          current.x += (targetX - current.x) * speed;
          current.y += (targetY - current.y) * speed;
        }
        
        currentOffsetsRef.current[layer.id] = current;
        const finalX = baseX + current.x;
        const finalY = baseY + current.y;
        node.style.transformOrigin = "center center";
        node.style.transform = `translate3d(${finalX.toFixed(
          2
        )}px, ${finalY.toFixed(2)}px, 0) scale(${layer.scale})`;
      }
      
      rafIdRef.current = window.requestAnimationFrame(tick);
    };
    
    rafIdRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);
  
  return (
    <section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Portada"
      className={`w-screen h-screen overflow-x-hidden overflow-y-auto relative bg-black ${className}`}
      style={{
        zIndex: Z_INDEX_PORTADA,
        ...style,
      }}
    >
      <style>{PULSE_KEYFRAMES}</style>
      
      <div className="relative w-full h-full overflow-hidden bg-black">
        {/* Capas parallax (del menor al mayor z-index) */}
        {PARALLAX_LAYERS.map((layer) => (
          <img
            key={layer.id}
            ref={(el) => {
              layerRefs.current[layer.id] = el;
            }}
            src={layer.src}
            alt={layer.alt}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none will-change-transform"
            style={{ zIndex: layer.zIndex }}
          />
        ))}
        
        {/* Capa de textos y botón GAME MODE */}
        <div
          className="w-full h-full relative"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 12,
          }}
        >
          {/* GAME MODE: centrado horizontalmente en el top con animación de pálpito */}
          <div className="absolute top-6 left-1/2 -translate-x-1/2 pointer-events-auto">
            <button
              type="button"
              onClick={onEnterGameMode}
              style={{ animation: "portadaPulse 2.4s ease-in-out infinite" }}
              className="text-white uppercase tracking-widest text-lg sm:text-2xl font-semibold bg-transparent border-0 p-0 cursor-pointer no-underline hover:underline focus:outline-none"
            >
              GAME MODE
            </button>
          </div>
          
          {/* Arriba izquierda: SOFTWARE DEVELOPER / PORTFOLIO + BUILD • SOLVE • CREATE • EVOLVE */}
          <div className="absolute top-[7%] left-[7%] pointer-events-none select-none text-white">
            <h1 className="uppercase font-light tracking-[0.08em] leading-[1.06] text-2xl sm:text-4xl md:text-5xl">
              <span className="block font-normal">SOFTWARE</span>
              <span className="block font-normal">DEVELOPER</span>
              <span className="block text-white/75">PORTFOLIO</span>
            </h1>
            <p className="mt-4 uppercase tracking-[0.28em] text-[10px] sm:text-xs text-white/80 underline underline-offset-8">
              BUILD • SOLVE • CREATE • EVOLVE
            </p>
          </div>
          
          {/* Derecha media: SAME / LOGIC / DIFFERENT / WORLDS */}
          <div className="absolute top-[22%] right-[3.5%] pointer-events-none select-none text-white text-left">
            <div className="uppercase tracking-[0.22em] leading-[1.35] text-[10px] sm:text-xs text-white/85">
              <span className="block">SAME</span>
              <span className="block">LOGIC</span>
              <span className="block">DIFFERENT</span>
              <span className="block">WORLDS</span>
            </div>
            <span className="block mt-2.5 w-4 h-px bg-white/60" />
          </div>
          
          {/* Abajo izquierda: ENGINEERING / IDEAS / INTO / REALITY */}
          <div className="absolute bottom-[5.5%] left-[3.5%] pointer-events-none select-none text-white text-left">
            <div className="uppercase tracking-[0.22em] leading-[1.35] text-[10px] sm:text-xs text-white/85">
              <span className="block">ENGINEERING</span>
              <span className="block">IDEAS</span>
              <span className="block">INTO</span>
              <span className="block">REALITY</span>
            </div>
            <span className="block mt-2.5 w-4 h-px bg-white/60" />
          </div>
          
          {/* Abajo derecha: MORE / THAN / CODE */}
          <div className="absolute bottom-[5.5%] right-[3.5%] pointer-events-none select-none text-white text-left">
            <div className="uppercase tracking-[0.22em] leading-[1.35] text-[10px] sm:text-xs text-white/85">
              <span className="block">MORE</span>
              <span className="block">THAN</span>
              <span className="block">CODE</span>
            </div>
          </div>
          
          {/* Center bottom: icono de scroll con animación de pálpito */}
          <div
            aria-hidden="true"
            style={{ animation: "portadaPulse 2.4s ease-in-out infinite" }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none select-none flex flex-col items-center gap-1.5 text-white/85"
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
              <circle cx="11" cy="10" r="2" fill="currentColor" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Portada;