import React, { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useAnimationContext } from '../../context/AnimationContext'
import CircleSlider from '../developmentSections/components/CircleSlider'
import { IntegrationCard } from './integrationCard/IntegrationCard'
import { integrations } from './integrationCard/IntegrationsData'

export const MOBILE_HEADER_HEIGHT_VH = 30
export const INTEGRATIONS_SECTION_HEIGHT_VH = 70
export const INTEGRATION_SCROLL_SCALE = 0.7
export const INTEGRATION_REST_SCALE = 1
export const INTEGRATION_SCALE_DURATION_SEC = 3
export const INTEGRATION_DESC_REVEAL_DELAY_MS = 1000
export const INTEGRATION_SCROLL_DEBOUNCE_MS = 180
export const INTEGRATION_EASE = 'power2.out'

const HEADER_TEXT_FADE_DELAY_MS = 250
const HEADER_TEXT_FADE_DURATION_MS = 900
const getIntegrationKey = (item) => item.id

const MobileDevelopmentSection = ({ externalRef, scrollFunc, scrollFuncExit }) => {
  const { setShowWebSection } = useAnimationContext()
  const [clickedOnce, setClickedOnce] = useState(false)
  const [isSettled, setIsSettled] = useState(true)
  const [headerTextVisible, setHeaderTextVisible] = useState(false)
  
  const scrollContainerRef = useRef(null)
  const imageRefs = useRef([])
  const settleTimerRef = useRef(null)
  const revealTimerRef = useRef(null)
  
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
    revealTimerRef.current = window.setTimeout(() => {
      setIsSettled(true)
    }, INTEGRATION_DESC_REVEAL_DELAY_MS)
    
    return () => clearTimers()
  }, [clearTimers])
  
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHeaderTextVisible(true)
    }, HEADER_TEXT_FADE_DELAY_MS)
    
    return () => window.clearTimeout(timer)
  }, [])
  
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
      ref={externalRef}
      className='h-screen w-full flex flex-col overflow-hidden text-black'
      style={{ backgroundColor: '#ffffff' }}
    >
      <div
        className='w-full px-8 md:px-14 py-6 flex flex-row items-center justify-between border-b border-black/15 shrink-0'
        style={{ height: `${MOBILE_HEADER_HEIGHT_VH}vh`, width: '100%' }}
      >
        <div
          className='flex flex-col gap-2 flex-1 min-w-0 transition-opacity'
          style={{
            opacity: headerTextVisible ? 1 : 0,
            transitionDuration: `${HEADER_TEXT_FADE_DURATION_MS}ms`,
          }}
        >
          <span className='text-xs font-mono uppercase tracking-widest text-black/60'>
            Mobile Engineering
          </span>
          <h2 className='text-2xl md:text-4xl font-semibold tracking-tight'>
            Native Kotlin-Java &amp; Swift for iOS · React Native &amp; Flutter
          </h2>
          <p className='text-sm md:text-base text-black/80 leading-relaxed'>
            Native mobile programming with Kotlin and Java on Android, Swift on iOS,
            and cross-platform delivery in React Native and Flutter.
          </p>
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
        className='w-full overflow-y-auto snap-y snap-mandatory scroll-smooth flex flex-col'
        style={{ height: `${INTEGRATIONS_SECTION_HEIGHT_VH}vh` }}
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