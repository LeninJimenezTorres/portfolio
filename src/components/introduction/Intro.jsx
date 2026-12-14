import React, { useEffect, useRef, useState } from "react";
import { useAnimationContext } from "../../context/AnimationContext";
import VideoIntro from "./components/VideoIntro";

/**
 * ============================================================================
 * VARIABLES GLOBALES DE CONTROL (EFECTO SEPIA Y TRANSICIÓN DE SALIDA)
 * ============================================================================
 */
export const SEPIA_TRANSITION_SEC = 1; // Duración progresiva del efecto sepia (en segundos)
export const SEPIA_VIEW_HOLD_SEC = 1;  // Tiempo de espera tras el click antes de lanzar scrollFunc (en segundos)
export const SEPIA_MAX_STRENGTH = 0.85;
export const SEPIA_MAX_CONTRAST = 1.05;
export const SEPIA_TINT_ALPHA = 0.22;

const Intro = ({ scrollFunc }) => {
  const [clickedOnce, setClickedOnce] = useState(false);
  const { setShowMobSection } = useAnimationContext();
  const exitTimerRef = useRef(null);
  const isSubmittingRef = useRef(false);
  
  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);
  
  const handleScroll = () => {
    console.log("UP");
    if (isSubmittingRef.current || clickedOnce) return;
    isSubmittingRef.current = true;
    setClickedOnce(true);
    setShowMobSection(true);
    
    exitTimerRef.current = window.setTimeout(() => {
      scrollFunc?.();
    }, SEPIA_VIEW_HOLD_SEC * 1000);
  };
  
  const transitionMs = `${SEPIA_TRANSITION_SEC * 1000}ms`;
  
  return (
    <div className="relative flex items-center justify-center w-screen h-screen overflow-hidden">
      <VideoIntro />
      
      {/* Layer sepia progresivo al hacer click */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 5,
          opacity: clickedOnce ? 1 : 0,
          backdropFilter: clickedOnce
            ? `sepia(${SEPIA_MAX_STRENGTH}) contrast(${SEPIA_MAX_CONTRAST})`
            : "sepia(0) contrast(1)",
          WebkitBackdropFilter: clickedOnce
            ? `sepia(${SEPIA_MAX_STRENGTH}) contrast(${SEPIA_MAX_CONTRAST})`
            : "sepia(0) contrast(1)",
          backgroundColor: clickedOnce
            ? `rgba(112, 66, 20, ${SEPIA_TINT_ALPHA})`
            : "rgba(112, 66, 20, 0)",
          transitionProperty:
            "opacity, backdrop-filter, -webkit-backdrop-filter, background-color",
          transitionDuration: transitionMs,
          transitionTimingFunction: "ease-in-out",
        }}
      />
      
      <div
        className="absolute inset-0 flex flex-col items-center justify-center z-10 text-white text-center"
        style={{ background: "rgba(0,0,0,0.0)" }}
      >
        <h1 className="text-4xl sm:text-6xl font-bold mb-4 text-stroke-black">
          Let me show you my work
        </h1>
        <button
          type="button"
          onClick={handleScroll}
          disabled={clickedOnce}
          aria-disabled={clickedOnce}
          className={`text-xl sm:text-2xl px-5 py-2 mt-3 rounded select-none transform-gpu transition-all duration-300 ease-out focus:outline-none ${
            clickedOnce
              ? "bg-white text-black cursor-not-allowed pointer-events-none scale-100"
              : "bg-black text-white cursor-pointer hover:scale-110 active:scale-95"
          }`}
          style={{
            WebkitUserSelect: "none",
            userSelect: "none",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          [Click]
        </button>
      </div>
    </div>
  );
};

export default Intro;