import React from 'react';

const MIN_PROGRESS = 15;

function SliderButton({ progress = MIN_PROGRESS }) {
  const clamped = Math.max(0, Math.min(100, progress));
  const isActive = clamped > MIN_PROGRESS;
  
  const maxScale = 1.65;
  const normalized = Math.max(0, (clamped - MIN_PROGRESS) / (100 - MIN_PROGRESS));
  const scale = isActive ? 1 + normalized * (maxScale - 1) : 1;
  const percentage = Math.round(clamped);
  
  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className="relative rounded-full border flex items-center overflow-hidden cursor-pointer"
        style={{
          width: 'var(--progress-bar-width, 30vw)',
          height: 'var(--progress-bar-height, 2.75rem)',
          backgroundColor: 'var(--progress-bar-bg)',
          borderColor: 'var(--progress-bar-border)',
          boxShadow: 'var(--progress-bar-shadow)',
          backdropFilter: 'blur(16px) saturate(140%)',
          WebkitBackdropFilter: 'blur(16px) saturate(140%)',
        }}
      >
        {/* Reflejo superior tipo cristal líquido */}
        <div
          className="pointer-events-none absolute inset-x-2 top-0 h-[45%] rounded-full"
          style={{
            background:
              'linear-gradient(180deg, var(--progress-bar-highlight) 0%, rgba(255, 255, 255, 0) 100%)',
          }}
        />
        
        {/* Barra de progreso horizontal */}
        <div
          className="relative h-full rounded-full flex items-center justify-end pr-1.5"
          style={{
            width: `${clamped}%`,
            background: 'var(--progress-fill-bg)',
            boxShadow: 'var(--progress-fill-glow)',
            transition: 'width 0.1s linear',
          }}
        >
          {/* Indicador / nodo que escala al superar MIN_PROGRESS */}
          <div
            className="w-3.5 h-3.5 rounded-full border shrink-0"
            style={{
              backgroundColor: 'var(--progress-thumb-bg)',
              borderColor: 'var(--progress-thumb-border)',
              boxShadow: 'var(--progress-thumb-shadow)',
              transform: `scale(${scale})`,
              transition: 'transform 0.1s linear',
            }}
          />
        </div>
      </div>
      
      {/* Texto del porcentaje debajo de la barra */}
      <span
        className="font-mono font-medium tabular-nums"
        style={{
          color: 'var(--progress-fill-color)',
          fontSize: 'var(--progress-text-size, 0.875rem)',
        }}
      >
        {percentage}%
      </span>
    </div>
  );
}

export default SliderButton;