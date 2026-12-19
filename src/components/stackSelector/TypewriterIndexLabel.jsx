import {useEffect, useState} from "react";

const TYPEWRITER_CHAR_MIN_MS = 75;
const TYPEWRITER_CHAR_MAX_MS = 150;
const TYPEWRITER_LOOP_PAUSE_MS = 3000;
const TYPEWRITER_START_DELAY_MS = 120;

export default function TypewriterIndexLabel({ text, active, className, style }) {
  const [displayedText, setDisplayedText] = useState(text);
  
  useEffect(() => {
    if (!active) {
      setDisplayedText('');
      return;
    }
    
    let cancelled = false;
    let timeoutId = null;
    const spanMs = Math.max(1, TYPEWRITER_CHAR_MAX_MS - TYPEWRITER_CHAR_MIN_MS);
    
    const runLoop = () => {
      let index = 0;
      setDisplayedText('');
      
      const typeNextChar = () => {
        if (cancelled) return;
        
        if (index < text.length) {
          index += 1;
          setDisplayedText(text.slice(0, index));
          const jitter = ((index * 37) % spanMs) + TYPEWRITER_CHAR_MIN_MS;
          timeoutId = setTimeout(typeNextChar, jitter);
        } else {
          timeoutId = setTimeout(runLoop, TYPEWRITER_LOOP_PAUSE_MS);
        }
      };
      
      timeoutId = setTimeout(typeNextChar, TYPEWRITER_START_DELAY_MS);
    };
    
    runLoop();
    
    return () => {
      cancelled = true;
      if (timeoutId !== null) clearTimeout(timeoutId);
    };
  }, [active, text]);
  
  return (
    <span className={className} style={style}>
      {displayedText}
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: '0.55ch',
          marginLeft: '1px',
          opacity: active ? 0.85 : 0,
        }}
      >
        _
      </span>
    </span>
  );
}