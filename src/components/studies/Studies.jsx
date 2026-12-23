// src/components/studies/Studies.jsx
import React, { useEffect, useState } from "react";
import BackButton from "../BackButton";
import { getCachedCredentialsData, warmupCredentialsData } from "../../data/credentialsData";

function Studies({ isOpen, onBack, zIndex }) {
  const [items, setItems] = useState(() => getCachedCredentialsData()?.studies ?? []);
  
  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    warmupCredentialsData().then((data) => {
      if (active) setItems(data.studies);
    });
    return () => {
      active = false;
    };
  }, [isOpen]);
  
  return (
    <section
      aria-label="Studies"
      aria-hidden={!isOpen}
      style={{
        position: "fixed",
        inset: 0,
        zIndex,
        transform: isOpen ? "translateX(0)" : "translateX(100vw)",
        transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
        pointerEvents: isOpen ? "auto" : "none",
      }}
      className="w-screen h-screen bg-white text-black px-6 md:px-12 py-10 flex flex-col justify-between overflow-y-auto"
    >
      <div className="w-full flex items-center justify-between border-b border-black/25 pb-4">
        <h2 className="stack-mono-meta text-xl md:text-3xl font-semibold uppercase">
          [ 01 ] Studies
        </h2>
        <BackButton title="Back" onClick={onBack} />
      </div>
      
      <div className="w-full max-w-4xl mx-auto my-auto py-8 flex flex-col gap-6">
        {items.map((study) => (
          <article key={study.id} className="border border-black p-6 md:p-8 bg-white flex flex-col gap-2">
            <h3 className="stack-mono-meta text-lg md:text-2xl font-semibold">{study.title}</h3>
            <p className="stack-mono-meta text-xs md:text-sm text-black/80">{study.university}</p>
            <p className="stack-mono-meta text-xs text-black/70 uppercase">
              {study.period} · {study.status}
            </p>
          </article>
        ))}
      </div>
      
      <div className="w-full border-t border-black/25 pt-3 stack-mono-meta text-xs text-black/70">
        Academic record
      </div>
    </section>
  );
}

export default React.memo(Studies);