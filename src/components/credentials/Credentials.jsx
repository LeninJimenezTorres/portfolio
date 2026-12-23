// src/components/credentials/Credentials.jsx
import React, { useEffect, useState } from "react";
import BackButton from "../BackButton";
import CredentialSlider from "../shared/CredentialSlider";
import { getCachedCredentialsData, warmupCredentialsData } from "../../data/credentialsData";

function Credentials({ isOpen, onBack, zIndex }) {
  const [items, setItems] = useState(() => getCachedCredentialsData()?.credentials ?? []);
  
  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    warmupCredentialsData().then((data) => {
      if (active) setItems(data.credentials);
    });
    return () => {
      active = false;
    };
  }, [isOpen]);
  
  return (
    <section
      aria-label="Certifications"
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
          [ 02 ] Certifications
        </h2>
        <BackButton title="Back" onClick={onBack} />
      </div>
      
      <div className="w-full max-w-4xl mx-auto my-auto py-6">
        <CredentialSlider
          items={items}
          renderMeta={(item) => (
            <div className="flex flex-col gap-1.5">
              <h3 className="stack-mono-meta text-base md:text-xl font-semibold">{item.title}</h3>
              <p className="stack-mono-meta text-xs md:text-sm text-black/80">
                Provider: {item.provider} · {item.date}
              </p>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="stack-mono-meta text-xs underline text-black break-all pt-1"
                >
                  {item.url}
                </a>
              )}
            </div>
          )}
        />
      </div>
      
      <div className="w-full border-t border-black/25 pt-3 stack-mono-meta text-xs text-black/70">
        Verified credentials
      </div>
    </section>
  );
}

export default React.memo(Credentials);