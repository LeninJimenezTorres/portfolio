// src/components/portada/Portada.jsx
import React from "react";
import portadaBg from "../../assets/portada/Portada.jpeg";
import { Z_INDEX_PORTADA } from "../../constants/zIndexComponents";

export function Portada({ onEnterGameMode, className = "", style = {} }) {
  return (
    <section
      aria-label="Portada"
      className={`w-screen h-screen overflow-x-hidden overflow-y-auto relative bg-black ${className}`}
      style={{
        zIndex: Z_INDEX_PORTADA,
        backgroundImage: `url(${portadaBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        ...style,
      }}
    >
      <div
        className="w-full h-full relative"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 12,
        }}
      >
        {/* GAME MODE: centrado horizontalmente en el top */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 pointer-events-auto">
          <button
            type="button"
            onClick={onEnterGameMode}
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
          <p className="mt-4 uppercase tracking-[0.28em] text-[10px] sm:text-xs text-white/80">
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
      </div>
    </section>
  );
}

export default Portada;