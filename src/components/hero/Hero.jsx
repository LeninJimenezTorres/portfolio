// src/components/hero/Hero.jsx

import React, { useState } from "react";
import { stylesVariable } from "../../menustyles";
import { Z_INDEX_HERO } from "../../constants/zIndexComponents";
import LoadingProgressBar from "./components/LoadingProgressBar";
import VideoHero from "./components/VideoHero";

const Hero = ({ scrollFunc, loadProgress = 0 }) => {
  const [launched, setLaunched] = useState(false);
  const clampedProgress = Math.max(0, Math.min(100, loadProgress));
  const isReady = clampedProgress >= 100;
  
  const handleGo = () => {
    if (!isReady || launched) return;
    setLaunched(true);
    scrollFunc?.();
  };
  
  return (
    <section className="absolute w-screen h-screen mx-auto bg-white">
      <div
        className={`${stylesVariable.paddingX} absolute inset-0 justify-center max-w-7cl mx-auto flex flex-col items-center gap-5`}
        style={{ zIndex: Z_INDEX_HERO }}
      >
        <h1 className={`${stylesVariable.heroHeadText} font-mono text-black`}>
          Software & AI Engineer
        </h1>
        <p
          className={`${stylesVariable.heroSubText} mt-2 text-white-200`}
          style={{ opacity: clampedProgress / 100 }}
        >
          More than just a developer.
        </p>
      </div>
      
      <div
        className="absolute xs:bottom-10 bottom-32 w-full flex justify-center items-center"
        style={{ zIndex: Z_INDEX_HERO, flexDirection: "column" }}
      >
        {!isReady ? (
          <>
            <p
              className="text-xl sm:text-2xl bg-black mt-3 mb-3 font-light"
              style={{ opacity: (100 - clampedProgress) / 100 }}
            >
              [Loading scene...]
            </p>
            <div
              className="w-auto flex justify-center items-center"
              style={{ zIndex: Z_INDEX_HERO, flexDirection: "column" }}
            >
              <LoadingProgressBar progress={clampedProgress} />
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={handleGo}
            disabled={launched}
            className="relative overflow-hidden mt-3 mb-3 px-10 py-3.5 rounded-md text-black font-mono text-lg font-medium uppercase tracking-widest border border-white/80 cursor-pointer transition-all duration-200 hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
            style={{
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.42) 100%)",
              backdropFilter: "blur(14px) saturate(160%)",
              WebkitBackdropFilter: "blur(14px) saturate(160%)",
              boxShadow:
                "0 8px 32px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 0 rgba(255, 255, 255, 0.35)",
            }}
          >
            <span
              className="pointer-events-none absolute inset-x-1.5 top-0 h-[48%] rounded-t-sm"
              style={{
                background:
                  "linear-gradient(180deg, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0) 100%)",
              }}
            />
            <span className="relative z-10">Let's go</span>
          </button>
        )}
      </div>
      
      <VideoHero progress={clampedProgress} />
    </section>
  );
};

export default Hero;