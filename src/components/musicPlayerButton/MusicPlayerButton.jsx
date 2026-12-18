// src/components/musicPlayerButton/MusicPlayerButton.jsx
import React from 'react';
import playerIcon from '../../assets/music/player.png';
import {useMusicPlayer} from "../musicPlayer/MusicPlayer";

const maskStyle = {
  WebkitMaskImage: 'radial-gradient(circle, #000 72%, transparent 100%)',
  maskImage: 'radial-gradient(circle, #000 72%, transparent 100%)',
};

export const MusicPlayerButton = ({ className = '' }) => {
  const { isPlaying, toggleMusic } = useMusicPlayer();
  
  return (
    <button
      type="button"
      onClick={toggleMusic}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Pausar música' : 'Reproducir música'}
      style={maskStyle}
      className={`relative w-12 h-12 rounded-full overflow-hidden flex items-center justify-center border border-white/45 bg-transparent backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),0_8px_20px_rgba(0,0,0,0.3)] transition-all duration-200 active:scale-95 ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 inset-x-0 h-7 bg-gradient-to-b from-transparent via-white/0 to-transparent rounded-full z-10"
      />
      <img
        src={playerIcon}
        alt="Reproductor"
        className={`w-full h-full object-cover transition-all duration-200 ${
          isPlaying ? 'opacity-100' : 'grayscale contrast-125 opacity-60'
        }`}
      />
    </button>
  );
};
