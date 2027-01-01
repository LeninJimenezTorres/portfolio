import React, { useEffect, useState } from 'react';

const DIRECTION_TO_KEY = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
};

const KEY_TO_DIRECTION = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

function dispatchArrowKey(type, key) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new KeyboardEvent(type, {
      key,
      code: key,
      bubbles: true,
      cancelable: true,
    })
  );
}

export function MovementPad({ visible = true }) {
  const [pressedDir, setPressedDir] = useState(null);
  
  useEffect(() => {
    const onKeyDown = (e) => {
      const dir = KEY_TO_DIRECTION[e.key];
      if (dir) setPressedDir(dir);
    };
    
    const onKeyUp = (e) => {
      const dir = KEY_TO_DIRECTION[e.key];
      if (dir) setPressedDir((prev) => (prev === dir ? null : prev));
    };
    
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);
  
  if (!visible) return null;
  
  const getButtonStyle = (dir) => {
    const active = pressedDir === dir;
    return {
      width: 'clamp(46px, 12vw, 58px)',
      height: 'clamp(46px, 12vw, 58px)',
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.35)',
      background: active
        ? 'rgba(255, 255, 255, 0.36)'
        : 'rgba(15, 23, 42, 0.65)',
      color: '#ffffff',
      fontSize: 'clamp(18px, 4.5vw, 22px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      userSelect: 'none',
      WebkitUserSelect: 'none',
      touchAction: 'none',
      cursor: 'pointer',
      backdropFilter: 'blur(8px)',
      transform: active ? 'scale(0.88) translateY(2px)' : 'scale(1) translateY(0)',
      boxShadow: active
        ? 'inset 0 4px 10px rgba(0, 0, 0, 0.7)'
        : '0 6px 16px rgba(0, 0, 0, 0.35)',
      transition: 'transform 75ms ease, background 75ms ease, box-shadow 75ms ease',
    };
  };
  
  const bindDirection = (dir) => {
    const key = DIRECTION_TO_KEY[dir];
    return {
      onPointerDown: (e) => {
        e.preventDefault();
        setPressedDir(dir);
        dispatchArrowKey('keydown', key);
      },
      onPointerUp: () => {
        setPressedDir((prev) => (prev === dir ? null : prev));
        dispatchArrowKey('keyup', key);
      },
      onPointerLeave: () => {
        setPressedDir((prev) => {
          if (prev === dir) {
            dispatchArrowKey('keyup', key);
            return null;
          }
          return prev;
        });
      },
      onPointerCancel: () => {
        setPressedDir((prev) => {
          if (prev === dir) {
            dispatchArrowKey('keyup', key);
            return null;
          }
          return prev;
        });
      },
    };
  };
  
  return (
    <div
      aria-label="Controles de movimiento"
      style={{
        position: 'absolute',
        right: 'max(16px, env(safe-area-inset-right))',
        bottom: 'max(18px, env(safe-area-inset-bottom))',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, clamp(46px, 12vw, 58px))',
        gridTemplateRows: 'repeat(2, clamp(46px, 12vw, 58px))',
        gap: '8px',
        zIndex: 40,
        pointerEvents: 'auto',
      }}
    >
      <div />
      <button type="button" aria-label="Mover adelante" style={getButtonStyle('up')} {...bindDirection('up')}>
        ▲
      </button>
      <div />
      <button type="button" aria-label="Mover izquierda" style={getButtonStyle('left')} {...bindDirection('left')}>
        ◀
      </button>
      <button type="button" aria-label="Mover atrás" style={getButtonStyle('down')} {...bindDirection('down')}>
        ▼
      </button>
      <button type="button" aria-label="Mover derecha" style={getButtonStyle('right')} {...bindDirection('right')}>
        ▶
      </button>
    </div>
  );
}

export default MovementPad;