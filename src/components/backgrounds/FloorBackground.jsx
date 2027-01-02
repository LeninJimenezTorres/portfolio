// src/components/backgrounds/FloorBackground.jsx
import React from "react";
import groundFloorBackground from "../../assets/backgrounds/groundFloorBackground.jpeg";
import { Z_INDEX_FLOOR_BACKGROUND } from "../../constants/zIndexComponents";

// Arreglo por índice de piso: soporta { type: 'image', src } o { type: 'video', src, loop?: boolean }
export const FLOOR_MEDIA_BY_FLOOR = [
  { type: "image", src: groundFloorBackground, alt: "Ground floor background" }, // Piso 0
  null, // Piso 1
  null, // Piso 2
  null, // Piso 3
  null, // Piso 4
  null, // Piso 5
  null, // Piso 6
];

const CONTAINER_STYLE = {
  position: "fixed",
  top: 0,
  left: 0,
  inset: 0,
  width: "100vw",
  height: "100vh",
  zIndex: Z_INDEX_FLOOR_BACKGROUND,
  pointerEvents: "none",
  overflow: "hidden",
};

const MEDIA_STYLE = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
  objectPosition: "center",
  display: "block",
};

export function FloorBackground({ floor = 0, visible = true, style, ...props }) {
  const media = FLOOR_MEDIA_BY_FLOOR[floor];
  if (!visible || !media?.src) return null;
  
  return (
    <div
      aria-hidden="true"
      className="w-screen h-screen"
      style={{ ...CONTAINER_STYLE, ...style }}
      {...props}
    >
      {media.type === "video" ? (
        <video
          key={`${floor}-${media.src}`}
          src={media.src}
          style={MEDIA_STYLE}
          autoPlay
          loop={Boolean(media.loop)}
          muted
          playsInline
        />
      ) : (
        <img
          src={media.src}
          alt={media.alt ?? `Floor ${floor} background`}
          style={MEDIA_STYLE}
        />
      )}
    </div>
  );
}

export default FloorBackground;