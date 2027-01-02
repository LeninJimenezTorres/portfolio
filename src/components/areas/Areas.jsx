// src/components/areas/Areas.jsx
import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import cardMobile from "../../assets/areas/card_mobile.png";
import cardWeb from "../../assets/areas/card_web.png";
import cardBackend from "../../assets/areas/card_backend.png";
import cardGame from "../../assets/areas/card_game.png";
import cardAi from "../../assets/areas/card_ai.png";
import { Z_INDEX_AREAS } from "../../constants/zIndexComponents";
import Hand, { HAND_CONFIG } from "../hand/Hand";
import CardArea from "./CardArea";

export const AREAS_ITEMS = [
  {
    id: "mobile",
    titleLines: ["MOBILE", "DEVELOPMENT"],
    imageSrc: cardMobile,
    imageAlt: "Mobile Development",
  },
  {
    id: "web",
    titleLines: ["WEB", "DEVELOPMENT"],
    imageSrc: cardWeb,
    imageAlt: "Web Development",
  },
  {
    id: "backend",
    titleLines: ["BACKEND &", "CLOUD SERVICES"],
    imageSrc: cardBackend,
    imageAlt: "Backend and Cloud Services",
  },
  {
    id: "game",
    titleLines: ["GAME", "DEVELOPMENT"],
    imageSrc: cardGame,
    imageAlt: "Game Development",
  },
  {
    id: "ai",
    titleLines: ["AI", "ENGINEERING"],
    imageSrc: cardAi,
    imageAlt: "AI Engineering",
  },
];

const CANVAS_DPR = [1, 1.5];
const CANVAS_CAMERA = { position: [0, 0.35, 4.4], fov: 38 };

const DARK_GRADIENT_BG = [
  "radial-gradient(ellipse 58% 44% at 50% 30%, rgba(56, 59, 66, 0.55) 0%, rgba(24, 26, 30, 0.78) 52%, rgba(9, 10, 12, 0.96) 100%)",
  "linear-gradient(180deg, #0b0c0e 0%, #15171b 34%, #0d0e11 68%, #07080a 100%)",
].join(", ");

export function Areas({
                        onSelectArea,
                        onOpenMenu,
                        className = "",
                        style = {},
                      }) {
  return (
    <section
      aria-label="Technological Areas"
      className={`relative w-full min-w-0 min-h-screen overflow-hidden text-white ${className}`}
      style={{
        zIndex: Z_INDEX_AREAS,
        backgroundColor: "#090a0c",
        backgroundImage: DARK_GRADIENT_BG,
        ...style,
      }}
    >
      {/* Fondo WebGL acotado a Areas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ zIndex: 0 }}
      >
        <Canvas
          dpr={CANVAS_DPR}
          camera={CANVAS_CAMERA}
          gl={{ antialias: true, alpha: true }}
          className="h-full w-full"
        >
          <ambientLight intensity={0.45} color="#dce2ee" />
          <directionalLight position={[3, 5, 4]} intensity={2.2} color="#fff4e2" />
          <pointLight
            position={[0, 1.4, 1.8]}
            intensity={4.5}
            distance={7}
            color="#ffe3b3"
          />
          <Suspense fallback={null}>
            <Hand config={HAND_CONFIG} />
          </Suspense>
        </Canvas>
        
        {/* Vignette oscura limpia para fundir bordes y base de tarjetas */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 30%, rgba(10, 11, 14, 0.05) 0%, rgba(10, 11, 14, 0.58) 62%, rgba(7, 8, 10, 0.95) 100%)",
          }}
        />
      </div>
      
      {/* Contenido frontal */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1440px] flex-col justify-between px-6 py-7 sm:px-10 md:px-14">
        <header className="flex items-start justify-between gap-6">
          <div className="flex flex-col gap-3 mt-20">
            <div className="flex items-center gap-4">
              <svg
                width="26"
                height="24"
                viewBox="0 0 28 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-white/90"
                aria-hidden="true"
              >
                <path
                  d="M14 2L3 22H8.4L14 11.6L19.6 22H25L14 2Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M10.2 18.5H17.8"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
              </svg>
              <span className="h-px w-16 bg-white/30" />
            </div>
            <h2 className="text-xl sm:text-3xl md:text-[32px] font-light uppercase tracking-[0.14em] text-white">
              TECHNOLOGICAL AREAS
            </h2>
          </div>
          
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open menu"
            className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded text-white/80 transition-colors hover:text-white focus:outline-none cursor-pointer"
          >
            <svg
              width="22"
              height="16"
              viewBox="0 0 22 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <line x1="0" y1="2" x2="22" y2="2" stroke="currentColor" strokeWidth="1.5" />
              <line x1="0" y1="8" x2="22" y2="8" stroke="currentColor" strokeWidth="1.5" />
              <line x1="0" y1="14" x2="22" y2="14" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </header>
        
        <div className="mt-auto grid grid-cols-1 gap-4 pt-28 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
          {AREAS_ITEMS.map((item) => (
            <CardArea
              key={item.id}
              id={item.id}
              titleLines={item.titleLines}
              imageSrc={item.imageSrc}
              imageAlt={item.imageAlt}
              onSelect={onSelectArea}
              className="h-[340px] sm:h-[370px] lg:h-[400px]"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Areas;