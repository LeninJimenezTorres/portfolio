// src/AppContent.jsx
import "./App.css";
import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Canvas } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import buildModelUrl from "./assets/models/build/build.glb?url";
import elevatorModelUrl from "./assets/models/elevator/elevator.glb?url";
import { useAnimationContext } from "./context/AnimationContext";
import { useIsExposed } from "./hooks/useIsExposed";
import {
  Z_INDEX_MOB_SECTION,
  Z_INDEX_WEB_SECTION,
  Z_INDEX_BACKEND_SECTION,
  Z_INDEX_GAME_SECTION,
  Z_INDEX_AI_SECTION,
  Z_INDEX_HERO,
  Z_INDEX_BASE,
  Z_INDEX_STACK_SELECTOR,
  Z_INDEX_CREATION_OF_ADAM,
  Z_INDEX_PORTADA,
  Z_INDEX_AREAS,
  Z_INDEX_FLOOR_BACKGROUND,
  Z_INDEX_ABOUT_ME,
  Z_INDEX_ABOUT_ME_CONTENT,
} from "./constants/zIndexComponents";
import { DISPLAY_HEIGHT, DISPLAY_WIDTH } from "./constants/Metrics";
import AboutMe from "./components/aboutMe/AboutMe";
import AboutMeContent from "./components/aboutMeContent/AboutMeContent";
import Studies from "./components/studies/Studies";
import Credentials from "./components/credentials/Credentials";
import Courses from "./components/courses/Courses";
import { warmupCredentialsData } from "./data/credentialsData";
import { SectionErrorBoundary } from "./components/sectionBoundary/SectionErrorBoundary";
import {
  MusicPlayerProvider,
  useMusicPlayer,
} from "./components/musicPlayer/MusicPlayer";
import { MusicStartupDialog } from "./components/musicPlayer/MusicStartupDialog";
import MainScene from "./components/mainScene/MainScene";
import MovementPad from "./components/mainScene/MovementPad";
import FloorBackground from "./components/backgrounds/FloorBackground";
import Portada from "./components/portada/Portada";
import Areas from "./components/areas/Areas";
import Knowledge from "./components/knowledge/Knowledge";
import { Hero } from "./components/hero/Hero";

const STACK_REVEAL_DELAY_MS = 2000;
const CREDENTIAL_VIEW_Z_INDEX = Z_INDEX_ABOUT_ME_CONTENT + 1;
const MAIN_CANVAS_DPR = [1, 1.5];
const SCENE_MODEL_URLS = [buildModelUrl, elevatorModelUrl];
const SERVICE_SLIDE_DURATION_SEC = 1.1;
const PORTADA_AREAS_TRANSITION_SEC = 2.0;
const MOBILE_BREAKPOINT_QUERY = "(max-width: 767px)";

const BLOCKED_SCROLL_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
  "Spacebar",
]);

const CreationOfAdam = React.lazy(() =>
  import("./components/creationOfAdam/CreationOfAdam")
);
const MobileDevelopmentSection = React.lazy(() =>
  import("./components/services/mobileDevelopmentService/MobileDevelopmentSection")
);
const WebDevelopmentService = React.lazy(() =>
  import("./components/services/webDevelopmentService/WebDevelopmentService")
);
const BackendDevelopmentService = React.lazy(() =>
  import("./components/services/backendDevelopmentService/BackendDevelopmentService")
);
const GameDevelopmentService = React.lazy(() =>
  import("./components/services/gameDevelopmentService/GameDevelopmentService")
);
const AiEngineeringService = React.lazy(() =>
  import("./components/services/aiEngineeringService/AiEngineeringService")
);

const LayerFallback = () => <div className="w-full h-full bg-black" />;

function resolveDynamicHeight(ref) {
  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : DISPLAY_HEIGHT;
  const elementHeight = ref?.current?.getBoundingClientRect?.().height ?? 0;
  return Math.max(viewportHeight, elementHeight) || DISPLAY_HEIGHT;
}

function SceneMusicBridge({
                            shouldMountStack,
                            isDemogorgonSoundEnabled,
                            handleOpenCredentials,
                            handleSeeIntro,
                            setStackLoadProgress,
                            handleOpenMobileDev,
                            handleOpenService,
                            handleFloorChange,
                          }) {
  const musicPlayer = useMusicPlayer();
  const { toggleMusic } = musicPlayer;
  const currentFloorRef = useRef(0);
  const manualMuteFloorRef = useRef(null);
  
  const handleToggleMusic = useCallback(() => {
    toggleMusic();
    const floorKey = `floor-${currentFloorRef.current}`;
    if (typeof musicPlayer?.isMuted === "boolean") {
      manualMuteFloorRef.current = !musicPlayer.isMuted ? floorKey : null;
    } else if (typeof musicPlayer?.isPlaying === "boolean") {
      manualMuteFloorRef.current = musicPlayer.isPlaying ? floorKey : null;
    }
  }, [musicPlayer, toggleMusic]);
  
  const handleFloorMusicChange = useCallback(
    (shouldEnable, floorIndex) => {
      currentFloorRef.current = floorIndex;
      
      if (!shouldEnable) {
        manualMuteFloorRef.current = null;
        if (typeof musicPlayer?.setMuted === "function") {
          musicPlayer.setMuted(true);
        } else if (typeof musicPlayer?.pause === "function") {
          musicPlayer.pause();
        } else if (typeof musicPlayer?.setIsPlaying === "function") {
          musicPlayer.setIsPlaying(false);
        }
        return;
      }
      
      if (manualMuteFloorRef.current === `floor-${floorIndex}`) {
        return;
      }
      
      if (typeof musicPlayer?.setMuted === "function") {
        musicPlayer.setMuted(false);
      }
      if (typeof musicPlayer?.play === "function") {
        musicPlayer.play().catch?.(() => {});
      } else if (typeof musicPlayer?.setIsPlaying === "function") {
        musicPlayer.setIsPlaying(true);
      }
    },
    [musicPlayer]
  );
  
  return (
    <Canvas shadows={false} dpr={MAIN_CANVAS_DPR} className="w-full h-full">
      <MainScene
        forceStart={shouldMountStack}
        isDemogorgonAudioEnabled={isDemogorgonSoundEnabled}
        onOpenCredentials={handleOpenCredentials}
        onSeeIntro={handleSeeIntro}
        onLoadProgress={setStackLoadProgress}
        onToggleMusic={handleToggleMusic}
        onFloorMusicChange={handleFloorMusicChange}
        onFloorChange={handleFloorChange}
        onSelectStack={(id) => {
          if (id === "mobile") handleOpenMobileDev();
          if (id === "web") handleOpenService("web");
          if (id === "backend") handleOpenService("backend");
          if (id === "game") handleOpenService("game");
          if (id === "ai") handleOpenService("ai");
        }}
      />
    </Canvas>
  );
}

function AppContent() {
  const topRef = useRef(null);
  const aboutMeRef = useRef(null);
  
  const CreationOfAdamRef = useRef(null);
  const stackSelectorRef = useRef(null);
  const mobileDevRef = useRef(null);
  const webServiceRef = useRef(null);
  const backendServiceRef = useRef(null);
  const gameServiceRef = useRef(null);
  const aiServiceRef = useRef(null);
  
  const portadaAreasScrollRef = useRef(null);
  const portadaAreasTrackRef = useRef(null);
  const areasSectionRef = useRef(null);
  const knowledgeSectionRef = useRef(null);
  const portadaAreasTweenRef = useRef(null);
  
  const { setHeroYPosition } = useAnimationContext();
  
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(MOBILE_BREAKPOINT_QUERY).matches
      : false
  );
  
  const [showMusicPrompt, setShowMusicPrompt] = useState(true);
  const [adamLoadProgress, setAdamLoadProgress] = useState(0);
  const [scenePreloadProgress, setScenePreloadProgress] = useState(0);
  
  const [stackRequested, setStackRequested] = useState(false);
  const [stackLoadProgress, setStackLoadProgress] = useState(0);
  const [adamAnimationFinished, setAdamAnimationFinished] = useState(false);
  const [delayAfterAdamFinished, setDelayAfterAdamFinished] = useState(false);
  const [showPortada, setShowPortada] = useState(false);
  const revealTimerRef = useRef(null);
  
  const [currentFloor, setCurrentFloor] = useState(0);
  
  const [yPositionAboutMe, setYPositionAboutMe] = useState(100);
  const aboutMeTweenRef = useRef(null);
  const aboutMeYRef = useRef(100);
  
  const [showAboutMeContent, setShowAboutMeContent] = useState(false);
  const [activeCredentialView, setActiveCredentialView] = useState(null);
  const [visitedCredentialViews, setVisitedCredentialViews] = useState(() => new Set());
  
  const [visitedServiceViews, setVisitedServiceViews] = useState(() => new Set());
  const [activeServiceView, setActiveServiceView] = useState(null);
  const [serviceSessionKeys, setServiceSessionKeys] = useState({
    web: 0,
    backend: 0,
    game: 0,
    ai: 0,
  });
  
  const [xPositionWebService, setXPositionWebService] = useState(100);
  const [xPositionBackendService, setXPositionBackendService] = useState(100);
  const [xPositionGameService, setXPositionGameService] = useState(100);
  const [xPositionAiService, setXPositionAiService] = useState(100);
  
  const serviceXRefs = useRef({
    web: 100,
    backend: 100,
    game: 100,
    ai: 100,
  });
  
  const serviceTweensRef = useRef({
    web: null,
    backend: null,
    game: null,
    ai: null,
  });
  
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mediaQuery = window.matchMedia(MOBILE_BREAKPOINT_QUERY);
    const updateViewport = () => setIsMobileViewport(mediaQuery.matches);
    updateViewport();
    
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", updateViewport);
      return () => mediaQuery.removeEventListener("change", updateViewport);
    }
    
    mediaQuery.addListener(updateViewport);
    return () => mediaQuery.removeListener(updateViewport);
  }, []);
  
  useEffect(() => {
    if (!isMobileViewport) return;
    portadaAreasTweenRef.current?.kill();
    if (portadaAreasTrackRef.current) {
      gsap.set(portadaAreasTrackRef.current, { y: 0 });
    }
  }, [isMobileViewport]);
  
  const handleFloorChange = useCallback((floorIndex) => {
    setCurrentFloor(floorIndex);
  }, []);
  
  useEffect(() => {
    let cancelled = false;
    const total = SCENE_MODEL_URLS.length;
    
    if (total === 0) {
      setScenePreloadProgress(100);
      return undefined;
    }
    
    let completed = 0;
    setScenePreloadProgress(0);
    
    Promise.allSettled(
      SCENE_MODEL_URLS.map(async (url) => {
        try {
          useGLTF.preload(url);
          const response = await fetch(url, { cache: "force-cache" });
          if (response.ok) {
            await response.arrayBuffer();
          }
        } finally {
          completed += 1;
          if (!cancelled) {
            setScenePreloadProgress(Math.min(100, Math.round((completed / total) * 100)));
          }
        }
      })
    );
    
    return () => {
      cancelled = true;
    };
  }, []);
  
  useEffect(() => {
    if (!showAboutMeContent) return undefined;
    warmupCredentialsData();
    return undefined;
  }, [showAboutMeContent]);
  
  const handleSelectCredential = useCallback((id) => {
    setActiveCredentialView(id);
    setVisitedCredentialViews((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);
  
  const handleBackFromCredentialView = useCallback(() => {
    setActiveCredentialView(null);
  }, []);
  
  const handleOpenCredentials = useCallback(() => {
    aboutMeTweenRef.current?.kill();
    
    const startY = aboutMeYRef.current > 0 ? aboutMeYRef.current : 100;
    const proxy = { y: startY };
    aboutMeYRef.current = startY;
    setYPositionAboutMe(startY);
    
    aboutMeTweenRef.current = gsap.to(proxy, {
      y: 0,
      duration: 1.1,
      ease: "power3.inOut",
      overwrite: "auto",
      onUpdate: () => {
        aboutMeYRef.current = proxy.y;
        setYPositionAboutMe(proxy.y);
      },
      onComplete: () => {
        aboutMeYRef.current = 0;
        setYPositionAboutMe(0);
      },
    });
  }, []);
  
  const handleCloseCredentials = useCallback(() => {
    aboutMeTweenRef.current?.kill();
    setActiveCredentialView(null);
    setShowAboutMeContent(false);
    
    const startY = aboutMeYRef.current < 100 ? aboutMeYRef.current : 0;
    const proxy = { y: startY };
    
    aboutMeTweenRef.current = gsap.to(proxy, {
      y: 100,
      duration: 1.0,
      ease: "power3.inOut",
      overwrite: "auto",
      onUpdate: () => {
        aboutMeYRef.current = proxy.y;
        setYPositionAboutMe(proxy.y);
      },
      onComplete: () => {
        aboutMeYRef.current = 100;
        setYPositionAboutMe(100);
      },
    });
  }, []);
  
  const handleShowAboutMeCompleted = useCallback(() => {
    setShowAboutMeContent(true);
  }, []);
  
  const getServiceSetter = useCallback((serviceKey) => {
    if (serviceKey === "web") return setXPositionWebService;
    if (serviceKey === "backend") return setXPositionBackendService;
    if (serviceKey === "game") return setXPositionGameService;
    return setXPositionAiService;
  }, []);
  
  const handleOpenService = useCallback(
    (serviceKey) => {
      if (!["web", "backend", "game", "ai"].includes(serviceKey)) return;
      
      setVisitedServiceViews((prev) => {
        if (prev.has(serviceKey)) return prev;
        const next = new Set(prev);
        next.add(serviceKey);
        return next;
      });
      
      setServiceSessionKeys((prev) => ({
        ...prev,
        [serviceKey]: (prev[serviceKey] ?? 0) + 1,
      }));
      setActiveServiceView(serviceKey);
      
      serviceTweensRef.current[serviceKey]?.kill();
      const setX = getServiceSetter(serviceKey);
      const startX = Math.max(serviceXRefs.current[serviceKey] ?? 100, 100);
      const proxy = { x: startX };
      serviceXRefs.current[serviceKey] = startX;
      setX(startX);
      
      serviceTweensRef.current[serviceKey] = gsap.to(proxy, {
        x: 0,
        duration: SERVICE_SLIDE_DURATION_SEC,
        ease: "power3.inOut",
        overwrite: "auto",
        onUpdate: () => {
          serviceXRefs.current[serviceKey] = proxy.x;
          setX(proxy.x);
        },
        onComplete: () => {
          serviceXRefs.current[serviceKey] = 0;
          setX(0);
        },
      });
    },
    [getServiceSetter]
  );
  
  const handleCloseService = useCallback(
    (serviceKey) => {
      if (!["web", "backend", "game", "ai"].includes(serviceKey)) return;
      
      serviceTweensRef.current[serviceKey]?.kill();
      const setX = getServiceSetter(serviceKey);
      const startX = Math.min(serviceXRefs.current[serviceKey] ?? 0, 0);
      const proxy = { x: startX };
      
      serviceTweensRef.current[serviceKey] = gsap.to(proxy, {
        x: 100,
        duration: SERVICE_SLIDE_DURATION_SEC,
        ease: "power3.inOut",
        overwrite: "auto",
        onUpdate: () => {
          serviceXRefs.current[serviceKey] = proxy.x;
          setX(proxy.x);
        },
        onComplete: () => {
          serviceXRefs.current[serviceKey] = 100;
          setX(100);
          setActiveServiceView((prev) => (prev === serviceKey ? null : prev));
        },
      });
    },
    [getServiceSetter]
  );
  
  const [showStackSelector, setShowStackSelector] = useState(false);
  
  const handleZoomOutComplete = useCallback(() => {
    setAdamAnimationFinished(true);
  }, []);
  
  const handleSeeIntro = useCallback(() => {
    setShowStackSelector(false);
    setShowPortada(true);
  }, []);
  
  const handleEnterGameMode = useCallback(() => {
    setStackRequested(true);
    setShowPortada(false);
    setShowStackSelector(true);
  }, []);
  
  useEffect(() => {
    if (!adamAnimationFinished || delayAfterAdamFinished) return undefined;
    revealTimerRef.current = window.setTimeout(() => {
      setDelayAfterAdamFinished(true);
    }, STACK_REVEAL_DELAY_MS);
    return () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };
  }, [adamAnimationFinished, delayAfterAdamFinished]);
  
  useEffect(() => {
    if (!delayAfterAdamFinished || showStackSelector) return undefined;
    setShowPortada(true);
    return undefined;
  }, [delayAfterAdamFinished, showStackSelector]);
  
  const scrollDown = useCallback(
    (ref, duration = 4, yValue = 0, delay = 0) => {
      if (!ref.current) return;
      gsap.to(ref.current, {
        duration,
        delay,
        y: `+=${yValue}`,
        ease: "power3.inOut",
        onUpdate: () => {
          const currentY = gsap.getProperty(ref.current, "y");
          setHeroYPosition(currentY);
        },
      });
    },
    [setHeroYPosition]
  );
  
  const handleHeroScroll = useCallback(() => {
    setStackRequested(true);
    scrollDown(topRef, 4, resolveDynamicHeight(topRef));
  }, [scrollDown]);
  
  const [xPositionMobileDev, setXPositionMobileDev] = useState(100);
  const mobileDevXRef = useRef(100);
  const [isMobileDevOpen, setIsMobileDevOpen] = useState(false);
  const [mobileDevSessionKey, setMobileDevSessionKey] = useState(0);
  const mobileDevTweenRef = useRef(null);
  
  const handleOpenMobileDev = useCallback(() => {
    mobileDevTweenRef.current?.kill();
    setIsMobileDevOpen(true);
    setMobileDevSessionKey((prev) => prev + 1);
    
    const proxy = { x: mobileDevXRef.current };
    
    mobileDevTweenRef.current = gsap.to(proxy, {
      x: 0,
      duration: 4.2,
      ease: "power3.inOut",
      onUpdate: () => {
        mobileDevXRef.current = proxy.x;
        setXPositionMobileDev(proxy.x);
      },
      onComplete: () => {
        mobileDevXRef.current = 0;
        setXPositionMobileDev(0);
      },
    });
  }, []);
  
  const handleCloseMobileDev = useCallback(() => {
    mobileDevTweenRef.current?.kill();
    setIsMobileDevOpen(false);
    
    const proxy = { x: mobileDevXRef.current };
    
    mobileDevTweenRef.current = gsap.to(proxy, {
      x: 100,
      duration: 4.2,
      ease: "power3.inOut",
      onUpdate: () => {
        mobileDevXRef.current = proxy.x;
        setXPositionMobileDev(proxy.x);
      },
      onComplete: () => {
        mobileDevXRef.current = 100;
        setXPositionMobileDev(100);
      },
    });
  }, []);
  
  const handleSelectArea = useCallback(
    (areaId) => {
      if (areaId === "mobile") {
        handleOpenMobileDev();
        return;
      }
      handleOpenService(areaId);
    },
    [handleOpenMobileDev, handleOpenService]
  );
  
  const animatePortadaAreasY = useCallback((targetY) => {
    const track = portadaAreasTrackRef.current;
    if (!track) return;
    portadaAreasTweenRef.current?.kill();
    portadaAreasTweenRef.current = gsap.to(track, {
      y: targetY,
      duration: PORTADA_AREAS_TRANSITION_SEC,
      ease: "power2.inOut",
      overwrite: "auto",
    });
  }, []);
  
  const navigatePortadaTrackSection = useCallback(
    (sectionEl) => {
      if (!sectionEl) return;
      if (isMobileViewport) {
        const container = portadaAreasScrollRef.current;
        if (!container) return;
        container.scrollTo({
          top: sectionEl.offsetTop,
          behavior: "smooth",
        });
        return;
      }
      animatePortadaAreasY(-sectionEl.offsetTop);
    },
    [animatePortadaAreasY, isMobileViewport]
  );
  
  const handleScrollToAreas = useCallback(() => {
    navigatePortadaTrackSection(areasSectionRef.current);
  }, [navigatePortadaTrackSection]);
  
  const handleScrollToPortada = useCallback(() => {
    if (isMobileViewport) {
      portadaAreasScrollRef.current?.scrollTo({
        top: 0,
        behavior: "smooth",
      });
      return;
    }
    animatePortadaAreasY(0);
  }, [animatePortadaAreasY, isMobileViewport]);
  
  const handleScrollToKnowledge = useCallback(() => {
    navigatePortadaTrackSection(knowledgeSectionRef.current);
  }, [navigatePortadaTrackSection]);
  
  const handleScrollToAreasFromKnowledge = useCallback(() => {
    navigatePortadaTrackSection(areasSectionRef.current);
  }, [navigatePortadaTrackSection]);
  
  const blockManualPortadaAreasScroll = useCallback(
    (event) => {
      if (isMobileViewport) return;
      event.preventDefault();
    },
    [isMobileViewport]
  );
  
  const handlePortadaAreasKeyDown = useCallback(
    (event) => {
      if (isMobileViewport) return;
      if (BLOCKED_SCROLL_KEYS.has(event.key)) {
        event.preventDefault();
      }
    },
    [isMobileViewport]
  );
  
  useEffect(() => {
    return () => {
      portadaAreasTweenRef.current?.kill();
    };
  }, []);
  
  const combinedHeroProgress = Math.min(adamLoadProgress, scenePreloadProgress);
  const shouldMountStack = stackRequested || showStackSelector;
  const isCreationOfAdamHidden = showStackSelector;
  const isStackExposed = useIsExposed(stackSelectorRef);
  const isDemogorgonSoundEnabled = shouldMountStack && showStackSelector && isStackExposed;
  const stackLayerZIndex = showStackSelector
    ? Z_INDEX_STACK_SELECTOR
    : Z_INDEX_BASE;
  const shouldKeepAboutMeContentMounted =
    showAboutMeContent || activeCredentialView !== null;
  
  return (
    <MusicPlayerProvider>
      <MusicStartupDialog
        open={showMusicPrompt}
        onClose={() => setShowMusicPrompt(false)}
      />
      <div
        className="App w-full h-full flex min-w-0"
        style={{
          flex: 1,
          width: "100%",
          overflowX: "clip",
          padding: 0,
          margin: 0,
        }}
      >
        <div
          className="bg-green-500 bg-cover bg-no-repeat bg-center w-full h-screen"
          style={{ position: "fixed", zIndex: Z_INDEX_HERO }}
          ref={topRef}
        >
          <SectionErrorBoundary>
            <Suspense fallback={<LayerFallback />}>
              <Hero
                scrollFunc={handleHeroScroll}
                loadProgress={combinedHeroProgress}
              />
            </Suspense>
          </SectionErrorBoundary>
        </div>
        
        <div
          className="bg-white bg-cover bg-no-repeat bg-center w-full h-screen"
          style={{
            position: "fixed",
            zIndex: Z_INDEX_CREATION_OF_ADAM,
            display: isCreationOfAdamHidden ? "none" : "block",
          }}
          ref={CreationOfAdamRef}
        >
          <SectionErrorBoundary>
            <Suspense fallback={<LayerFallback />}>
              <CreationOfAdam
                onZoomOutComplete={handleZoomOutComplete}
                onLoadProgress={setAdamLoadProgress}
                stackLoadProgress={stackLoadProgress}
                showStackProgress={stackRequested && !showStackSelector && stackLoadProgress < 100}
              />
            </Suspense>
          </SectionErrorBoundary>
        </div>
        
        {showPortada && !showStackSelector && (
          <div
            ref={portadaAreasScrollRef}
            tabIndex={-1}
            onWheel={blockManualPortadaAreasScroll}
            onTouchMove={isMobileViewport ? undefined : blockManualPortadaAreasScroll}
            onKeyDown={handlePortadaAreasKeyDown}
            className="relative w-full min-w-0 h-screen bg-black flex flex-col select-none focus:outline-none"
            style={{
              zIndex: Z_INDEX_PORTADA,
              overflowX: "clip",
              overflowY: isMobileViewport ? "auto" : "hidden",
              touchAction: isMobileViewport ? "pan-y" : "none",
              WebkitOverflowScrolling: isMobileViewport ? "touch" : undefined,
            }}
          >
            <div
              ref={portadaAreasTrackRef}
              className="flex flex-col w-full will-change-transform"
            >
              <div className="w-full h-screen shrink-0">
                <Portada
                  onEnterGameMode={handleEnterGameMode}
                  onScrollToAreas={handleScrollToAreas}
                  className="!w-full !h-screen !overflow-hidden"
                />
              </div>
              <div ref={areasSectionRef} className="w-full min-w-0 shrink-0">
                <Areas
                  onSelectArea={handleSelectArea}
                  onScrollToPortada={handleScrollToPortada}
                  onScrollToKnowledge={handleScrollToKnowledge}
                  style={{
                    position: "relative",
                    zIndex: Z_INDEX_AREAS,
                    width: "100%",
                    overflowX: "clip",
                  }}
                />
              </div>
              <div ref={knowledgeSectionRef} className="w-full min-w-0 shrink-0">
                <Knowledge
                  activeItemId={activeCredentialView}
                  onSelectCredential={handleSelectCredential}
                  onScrollToAreas={handleScrollToAreasFromKnowledge}
                />
              </div>
            </div>
          </div>
        )}
        
        {shouldMountStack && showStackSelector && (
          <FloorBackground
            floor={currentFloor}
            visible={showStackSelector}
            style={{
              position: "fixed",
              zIndex: Math.max(Z_INDEX_FLOOR_BACKGROUND, stackLayerZIndex - 1),
            }}
          />
        )}
        
        {shouldMountStack && (
          <div
            className="bg-transparent bg-cover bg-no-repeat bg-center w-full h-screen"
            style={{
              position: "fixed",
              zIndex: stackLayerZIndex,
              pointerEvents: showStackSelector ? "auto" : "none",
            }}
            ref={stackSelectorRef}
          >
            {showStackSelector && (
              <div className="pointer-events-none fixed top-6 left-1/2 -translate-x-1/2 z-50">
                <button
                  type="button"
                  onClick={handleSeeIntro}
                  className="pointer-events-auto text-white uppercase tracking-widest text-lg sm:text-2xl font-semibold bg-transparent border-0 p-0 cursor-pointer no-underline hover:underline focus:outline-none"
                  style={{ animation: "portadaPulse 2.4s ease-in-out infinite" }}
                >
                  MAGAZINE MODE
                </button>
              </div>
            )}
            
            <SectionErrorBoundary>
              <Suspense fallback={<LayerFallback />}>
                <SceneMusicBridge
                  shouldMountStack={shouldMountStack}
                  isDemogorgonSoundEnabled={isDemogorgonSoundEnabled}
                  handleOpenCredentials={handleOpenCredentials}
                  handleSeeIntro={handleSeeIntro}
                  setStackLoadProgress={setStackLoadProgress}
                  handleOpenMobileDev={handleOpenMobileDev}
                  handleOpenService={handleOpenService}
                  handleFloorChange={handleFloorChange}
                />
              </Suspense>
            </SectionErrorBoundary>
            <MovementPad visible={showStackSelector} />
          </div>
        )}
        
        <div
          className="bg-white bg-cover bg-no-repeat bg-center w-full h-screen"
          style={{
            position: "fixed",
            zIndex: Z_INDEX_ABOUT_ME,
            transform: `translateY(${yPositionAboutMe}vh)`,
          }}
          ref={aboutMeRef}
        >
          <SectionErrorBoundary>
            <Suspense fallback={<LayerFallback />}>
              <AboutMe onAboutMeShowCompleted={handleShowAboutMeCompleted} />
            </Suspense>
          </SectionErrorBoundary>
        </div>
        
        {shouldKeepAboutMeContentMounted && (
          <AboutMeContent
            activeItemId={activeCredentialView}
            onSelectCredential={handleSelectCredential}
            onBack={handleCloseCredentials}
          />
        )}
        
        {visitedCredentialViews.has("studies") && (
          <Studies
            isOpen={activeCredentialView === "studies"}
            onBack={handleBackFromCredentialView}
            zIndex={CREDENTIAL_VIEW_Z_INDEX}
          />
        )}
        
        {visitedCredentialViews.has("certifications") && (
          <Credentials
            isOpen={activeCredentialView === "certifications"}
            onBack={handleBackFromCredentialView}
            zIndex={CREDENTIAL_VIEW_Z_INDEX}
          />
        )}
        
        {visitedCredentialViews.has("courses") && (
          <Courses
            isOpen={activeCredentialView === "courses"}
            onBack={handleBackFromCredentialView}
            zIndex={CREDENTIAL_VIEW_Z_INDEX}
          />
        )}
        
        <div
          className="w-full h-screen"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            zIndex: Z_INDEX_MOB_SECTION,
            transform: `translateX(${xPositionMobileDev}vw)`,
          }}
          ref={mobileDevRef}
        >
          <SectionErrorBoundary>
            <Suspense fallback={<LayerFallback />}>
              <MobileDevelopmentSection
                isOpen={isMobileDevOpen}
                sessionKey={mobileDevSessionKey}
                onBack={handleCloseMobileDev}
              />
            </Suspense>
          </SectionErrorBoundary>
        </div>
        
        {visitedServiceViews.has("web") && (
          <div
            className="w-full h-screen"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              zIndex: Z_INDEX_WEB_SECTION,
              transform: `translateX(${xPositionWebService}vw)`,
            }}
            ref={webServiceRef}
          >
            <SectionErrorBoundary>
              <Suspense fallback={<LayerFallback />}>
                <WebDevelopmentService
                  isOpen={activeServiceView === "web"}
                  sessionKey={serviceSessionKeys.web}
                  onClose={() => handleCloseService("web")}
                />
              </Suspense>
            </SectionErrorBoundary>
          </div>
        )}
        
        {visitedServiceViews.has("backend") && (
          <div
            className="w-full h-screen"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              zIndex: Z_INDEX_BACKEND_SECTION,
              transform: `translateX(${xPositionBackendService}vw)`,
            }}
            ref={backendServiceRef}
          >
            <SectionErrorBoundary>
              <Suspense fallback={<LayerFallback />}>
                <BackendDevelopmentService
                  isOpen={activeServiceView === "backend"}
                  sessionKey={serviceSessionKeys.backend}
                  onClose={() => handleCloseService("backend")}
                />
              </Suspense>
            </SectionErrorBoundary>
          </div>
        )}
        
        {visitedServiceViews.has("game") && (
          <div
            className="w-full h-screen"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              zIndex: Z_INDEX_GAME_SECTION,
              transform: `translateX(${xPositionGameService}vw)`,
            }}
            ref={gameServiceRef}
          >
            <SectionErrorBoundary>
              <Suspense fallback={<LayerFallback />}>
                <GameDevelopmentService
                  isOpen={activeServiceView === "game"}
                  sessionKey={serviceSessionKeys.game}
                  onClose={() => handleCloseService("game")}
                />
              </Suspense>
            </SectionErrorBoundary>
          </div>
        )}
        
        {visitedServiceViews.has("ai") && (
          <div
            className="w-full h-screen"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              zIndex: Z_INDEX_AI_SECTION,
              transform: `translateX(${xPositionAiService}vw)`,
            }}
            ref={aiServiceRef}
          >
            <SectionErrorBoundary>
              <Suspense fallback={<LayerFallback />}>
                <AiEngineeringService
                  isOpen={activeServiceView === "ai"}
                  sessionKey={serviceSessionKeys.ai}
                  onClose={() => handleCloseService("ai")}
                />
              </Suspense>
            </SectionErrorBoundary>
          </div>
        )}
        
        <div
          className="w-full h-screen bg-black"
          style={{
            zIndex: Z_INDEX_BASE,
            position: "absolute",
            width: DISPLAY_WIDTH,
            height: DISPLAY_HEIGHT,
          }}
        />
      </div>
    </MusicPlayerProvider>
  );
}

export default AppContent;
