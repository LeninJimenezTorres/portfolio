// src/AppContent.jsx
import "./App.css";
import React, { Component, Suspense, useCallback, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useAnimationContext } from "./context/AnimationContext";
import {
  Z_INDEX_MOB_SECTION,
  Z_INDEX_HERO,
  Z_INDEX_WEB_SECTION,
  Z_INDEX_INTRO,
  Z_INDEX_BASE,
  Z_INDEX_MOBILE_WORK,
  Z_INDEX_STACK_SELECTOR,
  Z_INDEX_CREATION_OF_ADAM,
  Z_INDEX_ABOUT_ME,
} from "./constants/zIndexComponents";
import { DISPLAY_HEIGHT, DISPLAY_WIDTH } from "./constants/Metrics";
import { SEPIA_VIEW_HOLD_SEC } from "./components/introduction/Intro";
import StackSelector from "./components/stackSelector/StackSelector";
import AboutMe from "./components/aboutMe/AboutMe";
import { Hero } from "./components";
import AboutMeContent from "./components/aboutMeContent/AboutMeContent";
import {SectionErrorBoundary} from "./components/sectionBoundary/SectionErrorBoundary";
import {MusicPlayerProvider} from "./components/musicPlayer/MusicPlayer";

gsap.registerPlugin(ScrollToPlugin);

const CreationOfAdam = React.lazy(() =>
  import("./components/creationOfAdam/CreationOfAdam")
);
const MobileDevelopmentSection = React.lazy(() =>
  import("./components/developmentSections/MobileDevelopmentSection")
);
const WebDevelopmentSection = React.lazy(() =>
  import("./components/developmentSections/WebDevelopmentSection")
);
const MobileWork = React.lazy(() => import("./components/MobileWork"));

const LayerFallback = () => <div className="w-full h-full bg-black" />;

function resolveDynamicHeight(ref) {
  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : DISPLAY_HEIGHT;
  const elementHeight = ref?.current?.getBoundingClientRect?.().height ?? 0;
  return Math.max(viewportHeight, elementHeight) || DISPLAY_HEIGHT;
}

function AppContent() {
  const externalRef = useRef(null);
  const techRef = useRef(null);
  const topRef = useRef(null);
  const upRef = useRef(null);
  const aboutMeRef = useRef(null);
  
  const CreationOfAdamRef = useRef(null);
  const stackSelectorRef = useRef(null);
  const mobileDevRef = useRef(null);
  const mobileWorkRef = useRef(null);
  const webDevRef = useRef(null);
  
  const { setHeroYPosition, setIntroYPosition } = useAnimationContext();
  
  const [yPositionAboutMe, setYPositionAboutMe] = useState(100);
  
  const aboutMeTweenRef = useRef(null);
  
  const handleOpenCredentials = useCallback(() => {
    aboutMeTweenRef.current?.kill();
    
    const proxy = { y: yPositionAboutMe };
    
    aboutMeTweenRef.current = gsap.to(proxy, {
      y: 0,
      duration: 4.2,
      ease: "power3.inOut",
      onUpdate: () => {
        setYPositionAboutMe(proxy.y);
      },
      onComplete: () => {
        setYPositionAboutMe(0);
      },
    });
  }, [yPositionAboutMe]);
  
  const handleCloseCredentials = useCallback(() => {
    aboutMeTweenRef.current?.kill();
    setShowAboutMeContent(false);
    
    const proxy = { y: yPositionAboutMe };
    
    aboutMeTweenRef.current = gsap.to(proxy, {
      y: 100,
      duration: 4.2,
      ease: "power3.inOut",
      onUpdate: () => {
        setYPositionAboutMe(proxy.y);
      },
      onComplete: () => {
        setYPositionAboutMe(100);
      },
    });
  }, [yPositionAboutMe]);
  
  const [showAboutMeContent, setShowAboutMeContent] = useState(false);
  const handleShowAboutMeCompleted = useCallback(() => {
    setShowAboutMeContent(true);
  }, []);
  
  const [showStackSelector, setShowStackSelector] = useState(false);
  const handleZoomOutComplete = useCallback(() => {
    setShowStackSelector(true);
  }, []);
  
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
  
  const scrollUp = useCallback(
    (ref, duration = 4, yValue = 0, delay = 0) => {
      if (!ref.current) return;
      gsap.to(ref.current, {
        duration,
        delay,
        y: `-=${yValue}`,
        ease: "power3.inOut",
        onUpdate: () => {
          const currentY = gsap.getProperty(ref.current, "y");
          setIntroYPosition(currentY);
        },
      });
    },
    [setIntroYPosition]
  );
  
  const moveToWebDevSection = useCallback((showComponentRef, hideComponentRef) => {
    if (!showComponentRef.current || !hideComponentRef.current) return;
    const tl = gsap.timeline();
    
    tl.fromTo(
      showComponentRef.current,
      {
        opacity: 0,
        zIndex: Z_INDEX_WEB_SECTION,
      },
      {
        opacity: 1,
        duration: 2.5,
        ease: "power2.inOut",
      },
      0
    );
    
    tl.to(
      hideComponentRef.current,
      {
        opacity: 0,
        duration: 2.5,
        ease: "power2.inOut",
        onComplete: () => {
          gsap.set(hideComponentRef.current, { zIndex: 0 });
        },
      },
      0
    );
  }, []);
  
  const scrollToSection3 = useCallback(() => {
    if (techRef.current) {
      window.scrollTo({
        top: techRef.current.offsetTop - 0,
        behavior: "smooth",
      });
    }
  }, []);
  
  const handleHeroScroll = useCallback(() => {
    scrollDown(topRef, 4, resolveDynamicHeight(topRef));
  }, [scrollDown]);
  
  const handleIntroScroll = useCallback(() => {
    scrollUp(upRef, 4, resolveDynamicHeight(upRef), SEPIA_VIEW_HOLD_SEC);
  }, [scrollUp]);
  
  
  const [xPositionMobileDev, setXPositionMobileDev] = useState(100);
  const mobileDevTweenRef = useRef(null);
  
  const handleOpenMobileDev = useCallback(() => {
    mobileDevTweenRef.current?.kill();
    
    const proxy = { x: xPositionMobileDev };
    
    mobileDevTweenRef.current = gsap.to(proxy, {
      x: 0,
      duration: 4.2,
      ease: "power3.inOut",
      onUpdate: () => {
        setXPositionMobileDev(proxy.x);
      },
      onComplete: () => {
        setXPositionMobileDev(0);
      },
    });
  }, [xPositionMobileDev]);
  
  return (
    <MusicPlayerProvider>
      <div
        className="App w-full h-full flex"
        style={{
          flex: 1,
          width: "100vw",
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
              <Hero scrollFunc={handleHeroScroll} />
            </Suspense>
          </SectionErrorBoundary>
        </div>
        
        <div
          className="bg-white bg-cover bg-no-repeat bg-center w-screen h-screen"
          style={{ position: "fixed", zIndex: Z_INDEX_CREATION_OF_ADAM }}
          ref={CreationOfAdamRef}
        >
          <SectionErrorBoundary>
            <Suspense fallback={<LayerFallback />}>
              <CreationOfAdam onZoomOutComplete={handleZoomOutComplete}/>
            </Suspense>
          </SectionErrorBoundary>
        </div>
        
        
        {showStackSelector && (
          <div
            className="bg-transparent bg-cover bg-no-repeat bg-center w-screen h-screen"
            style={{ position: "fixed", zIndex: Z_INDEX_STACK_SELECTOR }}
            ref={stackSelectorRef}
          >
            <SectionErrorBoundary>
              <Suspense fallback={<LayerFallback />}>
                <StackSelector
                  forceStart={showStackSelector}
                  onOpenCredentials={handleOpenCredentials}
                  onSelectStack={(id) => {
                    if (id === "mobile") handleOpenMobileDev();
                  }}
                />
              </Suspense>
            </SectionErrorBoundary>
          </div>
        )}
        
        <div
          className="bg-white bg-cover bg-no-repeat bg-center w-screen h-screen"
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
        
        {showAboutMeContent && (
          <AboutMeContent
            onSelectCredential={(id) => console.log(id)}
            onBack={handleCloseCredentials}
          />
        )}
        
        <div
          className="w-screen h-screen"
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
              <MobileDevelopmentSection externalRef={mobileDevRef} />
            </Suspense>
          </SectionErrorBoundary>
        </div>
        
        <div
          className="w-screen h-screen bg-black"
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