import React, { useCallback, useEffect, useRef, useState } from "react";
import { Z_INDEX_INTRO } from "../../../constants/zIndexComponents";
import backgroundVideo from "../../../assets/start.mp4";

function VideoHero(props) {
  const videoRef = useRef(null);
  const [isBuffered, setIsBuffered] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  
  const tryPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }, []);
  
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    
    video.load();
    tryPlay();
    
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        tryPlay();
      }
    };
    
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [tryPlay]);
  
  const targetOpacity = Math.max(0, Math.min(1, (props.progress ?? 0) / 100));
  const effectiveOpacity = isBuffered ? targetOpacity : Math.min(targetOpacity, 0.35);
  
  return (
    <div
      className="flex items-center justify-center absolute"
      style={{
        width: "100vw",
        height: "100vh",
        position: "absolute",
        zIndex: Z_INDEX_INTRO,
        opacity: effectiveOpacity,
        transition: "opacity 0.2s ease-out",
        willChange: "opacity",
      }}
    >
      <video
        ref={videoRef}
        muted
        autoPlay
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        onCanPlayThrough={() => {
          setIsBuffered(true);
          setIsWaiting(false);
          tryPlay();
        }}
        onWaiting={() => setIsWaiting(true)}
        onPlaying={() => setIsWaiting(false)}
        onStalled={() => setIsWaiting(true)}
        className="inset-0 w-full h-full object-cover absolute"
        style={{
          transform: "translateZ(0)",
          opacity: isWaiting ? 0.85 : 1,
        }}
      >
        <source src={backgroundVideo} type="video/mp4" />
      </video>
    </div>
  );
}

export default VideoHero;
