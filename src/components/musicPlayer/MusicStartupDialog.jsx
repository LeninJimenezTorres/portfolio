import React from 'react';
import { createPortal } from 'react-dom';
import { Z_INDEX_MODAL } from '../../constants/zIndexComponents';
import { useMusicPlayer } from './MusicPlayer';

const DIALOG_SURFACE =
  'linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.78) 52%, rgba(241, 245, 249, 0.9) 100%)';

const DIALOG_SHADOW =
  'inset 0 1.5px 1px rgba(255, 255, 255, 0.95), inset 0 -4px 14px rgba(15, 23, 42, 0.12), 0 24px 60px rgba(0, 0, 0, 0.35)';

const BTN_PRIMARY_STYLE = {
  background:
    'linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(226, 232, 240, 0.85) 100%)',
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -2px 6px rgba(15, 23, 42, 0.16), 0 6px 16px rgba(0, 0, 0, 0.14)',
};

const BTN_SECONDARY_STYLE = {
  background:
    'linear-gradient(180deg, rgba(255, 255, 255, 0.55) 0%, rgba(203, 213, 225, 0.45) 100%)',
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 4px 12px rgba(0, 0, 0, 0.08)',
};

export const MusicStartupDialog = ({ open, onClose }) => {
  const { setMusicEnabled } = useMusicPlayer();
  
  if (!open || typeof document === 'undefined') return null;
  
  const handleOk = () => {
    setMusicEnabled(true);
    onClose?.();
  };
  
  const handleMute = () => {
    setMusicEnabled(false);
    onClose?.();
  };
  
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="music-startup-title"
      className="fixed inset-0 flex items-center justify-center p-6 bg-black/45 backdrop-blur-sm"
      style={{ zIndex: Z_INDEX_MODAL }}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-white/80 p-7 text-center text-slate-900"
        style={{
          background: DIALOG_SURFACE,
          boxShadow: DIALOG_SHADOW,
          backdropFilter: 'blur(18px) saturate(180%)',
          WebkitBackdropFilter: 'blur(18px) saturate(180%)',
        }}
      >
        <p
          id="music-startup-title"
          className="text-lg font-semibold tracking-wide text-slate-900"
        >
          Continue with music?
        </p>
        
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleOk}
            className="flex-1 rounded-2xl border border-white/90 px-5 py-2.5 text-sm font-semibold text-slate-900 cursor-pointer transition-transform duration-150 hover:scale-[1.03] active:scale-95"
            style={BTN_PRIMARY_STYLE}
          >
            Ok
          </button>
          <button
            type="button"
            onClick={handleMute}
            className="flex-1 rounded-2xl border border-slate-900/15 px-5 py-2.5 text-sm font-semibold text-slate-700 cursor-pointer transition-transform duration-150 hover:scale-[1.03] active:scale-95"
            style={BTN_SECONDARY_STYLE}
          >
            Mute
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};