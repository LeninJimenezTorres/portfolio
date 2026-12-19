// MobileDevelopmentSection.jsx
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useAnimationContext } from '../../context/AnimationContext'
import CircleSlider from '../developmentSections/components/CircleSlider'
import { IntegrationCard } from './integrationCard/IntegrationCard'
import { integrations } from './integrationCard/IntegrationsData'
import { useIsExposed } from '../stackSelector/useIsExposed'
import BackButton from "../BackButton";

export const MOBILE_HEADER_HEIGHT_VH = 30
export const INTEGRATIONS_SECTION_HEIGHT_VH = 70
export const INTEGRATION_PEEK_HEIGHT_VH = 7
export const INTEGRATION_CARD_HEIGHT_VH =
  INTEGRATIONS_SECTION_HEIGHT_VH - INTEGRATION_PEEK_HEIGHT_VH * 2
export const INTEGRATION_SCROLL_SCALE = 0.7
export const INTEGRATION_REST_SCALE = 1
export const INTEGRATION_SCALE_DURATION_SEC = 2
export const INTEGRATION_DESC_REVEAL_DELAY_MS = 1000
export const INTEGRATION_SCROLL_DEBOUNCE_MS = 280
export const INTEGRATION_SCROLL_STEP_LOCK_MS = 650
export const INTEGRATION_SCROLL_SPEED_SEC = 0.65
export const INTEGRATION_WHEEL_DELTA_THRESHOLD = 1
export const INTEGRATION_EASE = 'power2.out'

const HEADER_TEXT_FADE_DELAY_MS = 2500
const HEADER_TEXT_FADE_DURATION_MS = 300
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
  const [headerTextVisible, setHeaderTextVisible] = useState(false)
  
  const internalSectionRef = useRef(null)
  const sectionRef = externalRef ?? internalSectionRef
  const isExposed = useIsExposed(sectionRef)
  
  const scrollContainerRef = useRef(null)
  const imageRefs = useRef([])
  const settleTimerRef = useRef(null)
  const revealTimerRef = useRef(null)
  const activeIndexRef = useRef(0)
  const scrollLockRef = useRef(false)
  const scrollLockTimerRef = useRef(null)
  const wheelAccumulatorRef = useRef(0)
  const wheelTweenRef = useRef(null)
  const headerFadeTimerRef = useRef(null)
  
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
      
      if (scrollLockRef.current || Math.abs(e.deltaY) < 2) return
      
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
  }, [])
  
  useEffect(() => {
    revealTimerRef.current = window.setTimeout(() => {
      setIsSettled(true)
    }, INTEGRATION_DESC_REVEAL_DELAY_MS)
    
    return () => {
      clearTimers()
      if (scrollLockTimerRef.current !== null) {
        window.clearTimeout(scrollLockTimerRef.current)
      }
    }
  }, [clearTimers])
  
  useEffect(() => {
    if (headerFadeTimerRef.current !== null) {
      window.clearTimeout(headerFadeTimerRef.current)
      headerFadeTimerRef.current = null
    }
    
    setHeaderTextVisible(false)
    
    if (!isOpen && !isExposed) return
    
    let rafId = null
    rafId = window.requestAnimationFrame(() => {
      headerFadeTimerRef.current = window.setTimeout(() => {
        setHeaderTextVisible(true)
        headerFadeTimerRef.current = null
      }, HEADER_TEXT_FADE_DELAY_MS)
    })
    
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      if (headerFadeTimerRef.current !== null) {
        window.clearTimeout(headerFadeTimerRef.current)
        headerFadeTimerRef.current = null
      }
    }
  }, [isOpen, isExposed, sessionKey])
  
  const handleBack = useCallback(() => {
    if (headerFadeTimerRef.current !== null) {
      window.clearTimeout(headerFadeTimerRef.current)
      headerFadeTimerRef.current = null
    }
    setHeaderTextVisible(false)
    onBack?.()
  }, [onBack])
  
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
      className='h-screen w-full flex flex-col overflow-hidden text-black'
      style={{ backgroundColor: '#ffffff' }}
    >
      <div
        className='w-full px-8 md:px-14 py-6 flex flex-row items-center justify-between border-b border-black/15 shrink-0'
        style={{ height: `${MOBILE_HEADER_HEIGHT_VH}vh`, width: '100%' }}
      >
        <div className='flex flex-col items-start gap-4 flex-1 min-w-0'>
          <div className="w-full flex flex-col flex-[0.1] bg-transparent justify-center items-start px-6">
            <BackButton title='Back' onClick={handleBack} />
          </div>
          
          <div
            className='flex flex-col gap-2 flex-[0.9] w-full min-w-0 transition-opacity'
          >
            <span className='text-xs font-mono uppercase tracking-widest text-black/60'>
              Mobile Engineering
            </span>
            <h2 className='text-2xl md:text-4xl font-semibold tracking-tight'>
              Native Kotlin-Java &amp; Swift for iOS · React Native &amp; Flutter
            </h2>
            <p className='text-sm md:text-base text-black/80 leading-relaxed'>
              Native mobile programming with Kotlin and Java on Android, Swift on iOS, <br />
              and cross-platform delivery in React Native and Flutter.
            </p>
          </div>
        </div>
        
        <div className='flex items-center gap-3 shrink-0'>
          {scrollFuncExit && (
            <button
              type='button'
              onClick={scrollFuncExit}
              className='p-2 cursor-pointer'
              aria-label='Back'
            >
              <CircleSlider />
            </button>
          )}
          {scrollFunc && (
            <button
              type='button'
              onClick={handleScroll}
              className='p-2 cursor-pointer'
              aria-label='Next section'
            >
              <CircleSlider />
            </button>
          )}
        </div>
      </div>
      
      <div
        ref={scrollContainerRef}
        onScroll={handleIntegrationsScroll}
        className='w-full overflow-y-auto snap-y snap-proximity flex flex-col'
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
  )
}

export default MobileDevelopmentSection