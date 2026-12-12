import React from 'react';

const MIN_PROGRESS = 15;

function SliderButton({ progress = MIN_PROGRESS }) {
  const clamped = Math.max(0, Math.min(100, progress));
  const isActive = clamped > MIN_PROGRESS;
  
  const maxScale = 4.2;
  const normalized = Math.max(0, (clamped - MIN_PROGRESS) / (100 - MIN_PROGRESS));
  const scale = isActive ? 1 + normalized * (maxScale - 1) : 1;
  
  return (
    <div
      className="relative w-14 h-14 rounded-full border-2 flex justify-center items-center overflow-hidden cursor-pointer"
      style={{
        borderColor: 'var(--slider-border-color)',
        backgroundColor: 'var(--slider-backdrop-color)',
        boxShadow: 'var(--slider-shadow)',
      }}
    >
      <div
        className="absolute bottom-0 left-0 w-full"
        style={{
          height: `${clamped}%`,
          backgroundColor: 'var(--slider-fill-color)',
          transition: 'height 0.1s linear',
        }}
      />
      
      <div
        className="w-3 h-3 rounded-full relative z-10"
        style={{
          backgroundColor: 'var(--slider-dot-color)',
          boxShadow: 'var(--slider-dot-shadow)',
          transform: `scale(${scale})`,
          transition: 'transform 0.1s linear',
        }}
      />
    </div>
  );
}

export default SliderButton;