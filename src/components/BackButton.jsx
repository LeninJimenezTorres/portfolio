// src/components/BackButton.jsx
import React, { useState } from 'react'

const GLOSSY_REST_BACKGROUND =
  'linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(255, 255, 255, 0.82) 48%, rgba(241, 245, 249, 0.92) 100%)'

const GLOSSY_PRESSED_BACKGROUND =
  'linear-gradient(180deg, rgba(226, 232, 240, 0.95) 0%, rgba(255, 255, 255, 0.92) 100%)'

const GLOSSY_REST_SHADOW =
  'inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -2px 6px rgba(15, 23, 42, 0.1), 0 4px 14px rgba(0, 0, 0, 0.1)'

const GLOSSY_HOVER_SHADOW =
  'inset 0 1px 0 rgba(255, 255, 255, 0.98), inset 0 -4px 10px rgba(15, 23, 42, 0.14), 0 10px 24px rgba(0, 0, 0, 0.18)'

const GLOSSY_PRESSED_SHADOW =
  'inset 0 3px 8px rgba(0, 0, 0, 0.24), inset 0 1px 2px rgba(255, 255, 255, 0.6)'

function BackButton({ onClick, title = 'Back', className = '' }) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  
  const transform = isPressed
    ? 'scale(0.95)'
    : isHovered
      ? 'scale(1.06)'
      : 'scale(1)'
  
  const background = isPressed ? GLOSSY_PRESSED_BACKGROUND : GLOSSY_REST_BACKGROUND
  
  const boxShadow = isPressed
    ? GLOSSY_PRESSED_SHADOW
    : GLOSSY_REST_SHADOW
  
  return (
    <button
      type='button'
      title={title}
      aria-label={title}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setIsPressed(false)
      }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      className={`border-2 border-black rounded-2xl bg-white text-black px-4 py-0 cursor-pointer font-bold uppercase text-l sm:text-l md:text-l lg:text-l pointer-events-auto hover:bg-white shrink-0 ${className}`.trim()}
      style={{
        transform,
        background,
        boxShadow,
        backdropFilter: 'blur(10px) saturate(160%)',
        WebkitBackdropFilter: 'blur(10px) saturate(160%)',
        transition:
          'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease, background 160ms ease',
        willChange: 'transform',
      }}
    >
      Back
    </button>
  )
}

export default BackButton