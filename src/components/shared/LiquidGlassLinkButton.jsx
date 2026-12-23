// src/components/shared/LiquidGlassLinkButton.jsx
import React from "react";

const LIQUID_GLASS_BUTTON_STYLE = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(241, 245, 249, 0.78) 52%, rgba(255, 255, 255, 0.92) 100%)",
  backdropFilter: "blur(14px) saturate(180%)",
  WebkitBackdropFilter: "blur(14px) saturate(180%)",
  boxShadow:
    "0 8px 24px rgba(15, 23, 42, 0.14), inset 0 1.5px 1px rgba(255, 255, 255, 0.98), inset 0 -3px 8px rgba(15, 23, 42, 0.12)",
};

export function LiquidGlassLinkButton({ href, label, className = "" }) {
  if (!href) return null;
  
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      style={LIQUID_GLASS_BUTTON_STYLE}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2 w-fit px-5 py-2.5 rounded-xl border border-slate-900/15 text-black stack-mono-meta text-xs font-semibold uppercase tracking-wider transition-all duration-200 hover:brightness-105 hover:-translate-y-0.5 active:scale-[0.98] ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1 top-0 h-[48%] rounded-t-lg"
        style={{
          background:
            "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0) 100%)",
        }}
      />
      <span className="relative z-10">{label}</span>
      <span aria-hidden="true" className="relative z-10 text-[11px]">
        ↗
      </span>
    </a>
  );
}

export default LiquidGlassLinkButton;