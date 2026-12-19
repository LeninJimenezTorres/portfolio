// src/components/BackButton.jsx
import React, { useState } from 'react'

const GLOSSY_REST_BACKGROUND =
  'linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.14) 46%, rgba(255, 255, 255, 0.04) 50%, rgba(15, 23, 42, 0.16) 100%)'

const GLOSSY_HOVER_BACKGROUND =
  'linear-gradient(180deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.2) 46%, rgba(255, 255, 255, 0.08) 50%, rgba(15, 23, 42, 0.2) 100%)'

const GLOSSY_PRESSED_BACKGROUND =
  'linear-gradient(180deg, rgba(15, 23, 42, 0.24) 0%, rgba(255, 255, 255, 0.12) 100%)'

const GLOSSY_REST_SHADOW =
  'inset 0 1.5px 1px rgba(255, 255, 255, 0.78), inset 0 -4px 10px rgba(15, 23, 42, 0.28), inset 1px 0 2px rgba(255, 255, 255, 0.28), inset -1px 0 2px rgba(255, 255, 255, 0.18), 0 10px 24px rgba(0, 0, 0, 0.26), 0 2px 6px rgba(0, 0, 0, 0.18)'

const GLOSSY_HOVER_SHADOW =
  'inset 0 2px 1.5px rgba(255, 255, 255, 0.92), inset 0 -5px 12px rgba(15, 23, 42, 0.32), inset 1px 0 3px rgba(255, 255, 255, 0.36), inset -1px 0 3px rgba(255, 255, 255, 0.24), 0 14px 30px rgba(0, 0, 0, 0.34), 0 4px 10px rgba(0, 0, 0, 0.22)'

const GLOSSY_PRESSED_SHADOW =
  'inset 0 4px 10px rgba(0, 0, 0, 0.42), inset 0 -1px 3px rgba(255, 255, 255, 0.35), 0 3px 8px rgba(0, 0, 0, 0.2)'

function BackButton({ onClick, title = 'Back', className = '' }) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  
  const transform = isPressed
    ? 'scale(0.95)'
    : isHovered
      ? 'scale(1.06)'
      : 'scale(1)'
  
  const background = isPressed
    ? GLOSSY_PRESSED_BACKGROUND
    : isHovered
      ? GLOSSY_HOVER_BACKGROUND
      : GLOSSY_REST_BACKGROUND
  
  const boxShadow = isPressed
    ? GLOSSY_PRESSED_SHADOW
    : isHovered
      ? GLOSSY_HOVER_SHADOW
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
      className={`w-11 h-11 rounded-full border-0 bg-transparent text-black inline-flex items-center justify-center p-0 cursor-pointer font-bold uppercase text-l sm:text-l md:text-l lg:text-l pointer-events-auto shrink-0 ${className}`.trim()}
    >
      X
    </button>
  )
}

export default BackButton