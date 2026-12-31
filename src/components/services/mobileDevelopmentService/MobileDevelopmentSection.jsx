// src/components/mobileDevelopmentService/MobileDevelopmentSection.jsx
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useAnimationContext } from '../../../context/AnimationContext'
import { IntegrationCard } from './integrationCard/IntegrationCard'
import { integrations } from './integrationCard/IntegrationsData'
import { useIsExposed } from '../../stackSelector/useIsExposed'
import MobileContents from './MobileContents'

export const MOBILE_HEADER_HEIGHT_VH = 100
export const INTEGRATIONS_SECTION_HEIGHT_VH = 100
export const INTEGRATION_PEEK_HEIGHT_VH = 4
export const INTEGRATION_CARD_HEIGHT_VH =
  INTEGRATIONS_SECTION_HEIGHT_VH - INTEGRATION_PEEK_HEIGHT_VH * 2

export const MOBILE_SCROLL_TO_INTEGRATIONS_THRESHOLD = 180
export const MOBILE_SECTION_TRANSITION_SEC = 0.75
export const MOBILE_SECTION_RETURN_THRESHOLD = -12

export const INTEGRATION_SCROLL_SCALE = 0.7
export const INTEGRATION_REST_SCALE = 1
export const INTEGRATION_SCALE_DURATION_SEC = 2
export const INTEGRATION_DESC_REVEAL_DELAY_MS = 1000
export const INTEGRATION_SCROLL_DEBOUNCE_MS = 280
export const INTEGRATION_SCROLL_STEP_LOCK_MS = 650
export const INTEGRATION_SCROLL_SPEED_SEC = 0.65
export const INTEGRATION_WHEEL_DELTA_THRESHOLD = 1
export const INTEGRATION_EASE = 'power2.out'

const getIntegrationKey = (item) => item.id

const MobileDevelopmentSection = ({
                                    externalRef,
                                    scrollFunc,
                                    scrollFuncExit,
                                    onBack,
                                    isOpen = false,
                                    sessionKey = 0,
                                  }) => {
  const { setShowWebSection } = useAnimationContext()
  const [clickedOnce, setClickedOnce] = useState(false)
  const [isSettled, setIsSettled] = useState(true)
  
  const internalSectionRef = useRef(null)
  const sectionRef = externalRef ?? internalSectionRef
  const isExposed = useIsExposed(sectionRef)
  
  const outerScrollRef = useRef(null)
  const outerAccumulatorRef = useRef(0)
  const outerTweenRef = useRef(null)
  const sectionTransitionLockRef = useRef(false)
  const sectionLockTimerRef = useRef(null)
  
  const scrollContainerRef = useRef(null)
  const imageRefs = useRef([])
  const settleTimerRef = useRef(null)
  const revealTimerRef = useRef(null)
  const activeIndexRef = useRef(0)
  const scrollLockRef = useRef(false)
  const scrollLockTimerRef = useRef(null)
  const wheelAccumulatorRef = useRef(0)
  const wheelTweenRef = useRef(null)
  
  const registerImageRef = useCallback((index, el) => {
    imageRefs.current[index] = el
  }, [])
  
  const clearTimers = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current)
      settleTimerRef.current = null
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current)
      revealTimerRef.current = null
    }
  }, [])
  
  const animateAllImagesTo = useCallback((targetScale, durationSec) => {
    const targets = imageRefs.current.filter(Boolean)
    if (!targets.length) return
    
    gsap.to(targets, {
      scale: targetScale,
      duration: durationSec,
      ease: INTEGRATION_EASE,
      overwrite: 'auto',
    })
  }, [])
  
  const scrollToSection = useCallback((sectionIndex) => {
    const outer = outerScrollRef.current
    if (!outer) return
    
    const targetTop = sectionIndex * window.innerHeight
    sectionTransitionLockRef.current = true
    outerAccumulatorRef.current = 0
    
    outerTweenRef.current?.kill()
    outerTweenRef.current = gsap.to(outer, {
      scrollTop: targetTop,
      duration: MOBILE_SECTION_TRANSITION_SEC,
      ease: INTEGRATION_EASE,
      overwrite: 'auto',
      onComplete: () => {
        if (sectionLockTimerRef.current !== null) {
          window.clearTimeout(sectionLockTimerRef.current)
        }
        sectionLockTimerRef.current = window.setTimeout(() => {
          sectionTransitionLockRef.current = false
        }, 250)
      },
    })
  }, [])
  
  useEffect(() => {
    if (!isOpen && !isExposed) return
    const outer = outerScrollRef.current
    if (outer) {
      outer.scrollTop = 0
      outerAccumulatorRef.current = 0
    }
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0
      activeIndexRef.current = 0
    }
  }, [isOpen, isExposed, sessionKey])
  
  useEffect(() => {
    const outer = outerScrollRef.current
    if (!outer) return
    
    const onOuterWheel = (e) => {
      e.preventDefault()
      if (sectionTransitionLockRef.current || Math.abs(e.deltaY) < 2) return
      
      const prevAcc = outerAccumulatorRef.current
      if ((prevAcc > 0 && e.deltaY < 0) || (prevAcc < 0 && e.deltaY > 0)) {
        outerAccumulatorRef.current = 0
      }
      outerAccumulatorRef.current += e.deltaY
      
      if (outerAccumulatorRef.current >= MOBILE_SCROLL_TO_INTEGRATIONS_THRESHOLD) {
        scrollToSection(1)
      }
    }
    
    outer.addEventListener('wheel', onOuterWheel, { passive: false })
    return () => {
      outer.removeEventListener('wheel', onOuterWheel)
      outerTweenRef.current?.kill()
    }
  }, [scrollToSection])
  
  const handleIntegrationsScroll = useCallback(() => {
    const container = scrollContainerRef.current
    if (container && !wheelTweenRef.current?.isActive()) {
      const cardHeightPx = (window.innerHeight * INTEGRATION_CARD_HEIGHT_VH) / 100
      if (cardHeightPx > 0) {
        activeIndexRef.current = Math.max(
          0,
          Math.min(integrations.length - 1, Math.round(container.scrollTop / cardHeightPx))
        )
      }
    }
    
    setIsSettled(false)
    clearTimers()
    animateAllImagesTo(INTEGRATION_SCROLL_SCALE, 0.35)
    
    settleTimerRef.current = window.setTimeout(() => {
      animateAllImagesTo(INTEGRATION_REST_SCALE, INTEGRATION_SCALE_DURATION_SEC)
      
      revealTimerRef.current = window.setTimeout(() => {
        setIsSettled(true)
      }, INTEGRATION_DESC_REVEAL_DELAY_MS)
    }, INTEGRATION_SCROLL_DEBOUNCE_MS)
  }, [animateAllImagesTo, clearTimers])
  
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return
    
    const onWheel = (e) => {
      e.preventDefault()
      
      if (sectionTransitionLockRef.current || scrollLockRef.current || Math.abs(e.deltaY) < 2) {
        return
      }
      
      if (container.scrollTop <= 1 && e.deltaY < MOBILE_SECTION_RETURN_THRESHOLD) {
        scrollToSection(0)
        return
      }
      
      const prevAcc = wheelAccumulatorRef.current
      if ((prevAcc > 0 && e.deltaY < 0) || (prevAcc < 0 && e.deltaY > 0)) {
        wheelAccumulatorRef.current = 0
      }
      wheelAccumulatorRef.current += e.deltaY
      
      if (Math.abs(wheelAccumulatorRef.current) < INTEGRATION_WHEEL_DELTA_THRESHOLD) {
        return
      }
      
      const direction = wheelAccumulatorRef.current > 0 ? 1 : -1
      const nextIndex = Math.max(
        0,
        Math.min(integrations.length - 1, activeIndexRef.current + direction)
      )
      
      wheelAccumulatorRef.current = 0
      if (nextIndex === activeIndexRef.current) return
      
      scrollLockRef.current = true
      activeIndexRef.current = nextIndex
      
      const cardHeightPx = (window.innerHeight * INTEGRATION_CARD_HEIGHT_VH) / 100
      const targetScrollTop = nextIndex * cardHeightPx
      
      wheelTweenRef.current?.kill()
      wheelTweenRef.current = gsap.to(container, {
        scrollTop: targetScrollTop,
        duration: INTEGRATION_SCROLL_SPEED_SEC,
        ease: INTEGRATION_EASE,
        overwrite: 'auto',
      })
      
      if (scrollLockTimerRef.current !== null) {
        window.clearTimeout(scrollLockTimerRef.current)
      }
      scrollLockTimerRef.current = window.setTimeout(() => {
        scrollLockRef.current = false
      }, INTEGRATION_SCROLL_STEP_LOCK_MS)
    }
    
    container.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      container.removeEventListener('wheel', onWheel)
      wheelTweenRef.current?.kill()
    }
  }, [scrollToSection])
  
  useEffect(() => {
    revealTimerRef.current = window.setTimeout(() => {
      setIsSettled(true)
    }, INTEGRATION_DESC_REVEAL_DELAY_MS)
    
    return () => {
      clearTimers()
      if (scrollLockTimerRef.current !== null) {
        window.clearTimeout(scrollLockTimerRef.current)
      }
      if (sectionLockTimerRef.current !== null) {
        window.clearTimeout(sectionLockTimerRef.current)
      }
    }
  }, [clearTimers])
  
  const handleScroll = useCallback(() => {
    if (clickedOnce) return
    setClickedOnce(true)
    
    scrollFunc?.()
    setShowWebSection(true)
  }, [clickedOnce, scrollFunc, setShowWebSection])
  
  useEffect(() => {
    if (!clickedOnce) return
    
    const contentTimer = setTimeout(() => {
      setClickedOnce(false)
    }, 5000)
    
    return () => clearTimeout(contentTimer)
  }, [clickedOnce])
  
  return (
    <div
      ref={sectionRef}
      className='h-screen w-full overflow-hidden text-black'
      style={{ backgroundColor: '#ffffff' }}
    >
      <div
        ref={outerScrollRef}
        className='w-full h-screen overflow-y-hidden flex flex-col'
      >
        <MobileContents
          onBack={onBack}
          scrollFunc={scrollFunc}
          scrollFuncExit={scrollFuncExit}
          onNextSection={() => scrollToSection(1)}
          clickedOnce={clickedOnce}
        />
        
        <div
          ref={scrollContainerRef}
          onScroll={handleIntegrationsScroll}
          className='w-full h-screen shrink-0 overflow-y-auto snap-y snap-proximity flex flex-col'
          style={{
            height: `${INTEGRATIONS_SECTION_HEIGHT_VH}vh`,
            paddingTop: `${INTEGRATION_PEEK_HEIGHT_VH}vh`,
            paddingBottom: `${INTEGRATION_PEEK_HEIGHT_VH}vh`,
          }}
        >
          {integrations.map((item, index) => (
            <IntegrationCard
              key={getIntegrationKey(item)}
              item={item}
              index={index}
              totalCount={integrations.length}
              isSettled={isSettled}
              registerImageRef={registerImageRef}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default MobileDevelopmentSection