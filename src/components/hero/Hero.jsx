// src/components/hero/Hero.jsx

import React, { useState } from "react";
import { stylesVariable } from "../../menustyles";
import { Z_INDEX_HERO } from "../../constants/zIndexComponents";
import SliderButton from "./components/SliderButton";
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
              <SliderButton progress={clampedProgress} />
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={handleGo}
            disabled={launched}
            className="mt-3 mb-3 px-8 py-3 rounded-full bg-black text-white font-mono text-lg uppercase tracking-widest border border-white/30 hover:bg-neutral-900 cursor-pointer disabled:opacity-60"
          >
            Go
          </button>
        )}
      </div>
      
      <VideoHero progress={clampedProgress} />
    </section>
  );
};

export default Hero;
