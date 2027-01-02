import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import dreamOfLoveAudio from '../../assets/sounds/DreamOfLove-Franz-Liszt.mp3';

const STORAGE_KEY = 'music_player_enabled';
const MusicPlayerContext = createContext(null);

export const MusicPlayerProvider = ({ children }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  
  useEffect(() => {
    const audio = new Audio(dreamOfLoveAudio);
    audio.loop = true;
    audioRef.current = audio;
    
    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, []);
  
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    try {
      localStorage.setItem(STORAGE_KEY, String(isPlaying));
    } catch {}
    
    if (isPlaying) {
      audio.play().catch((err) => {
        if (err?.name !== 'AbortError') {
          setIsPlaying(false);
        }
      });
    } else {
      audio.pause();
    }
  }, [isPlaying]);
  
  const toggleMusic = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);
  
  const setMusicEnabled = useCallback((enabled) => {
    setIsPlaying(Boolean(enabled));
  }, []);
  
  return (
    <MusicPlayerContext.Provider
      value={{ isPlaying, setIsPlaying, toggleMusic, setMusicEnabled }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
};

export const useMusicPlayer = () => {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) throw new Error('useMusicPlayer debe usarse dentro de MusicPlayerProvider');
  return ctx;
};
