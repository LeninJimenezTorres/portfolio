import React, { useCallback } from 'react'
import { INTEGRATIONS_SECTION_HEIGHT_VH, INTEGRATION_REST_SCALE } from '../MobileDevelopmentSection'
import { integrations } from './IntegrationsData'

const INTEGRATION_CARD_RADIUS_PX = 16
const INTEGRATION_DESC_FADE_DURATION_MS = 500
const LIQUID_GLASS_BACKDROP_FILTER = 'blur(26px) saturate(210%) contrast(108%)'
const LIQUID_GLASS_SURFACE =
  'radial-gradient(120% 90% at 15% 0%, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.42) 38%, rgba(240, 244, 255, 0.16) 72%, rgba(255, 255, 255, 0.55) 100%)'
const LIQUID_GLASS_SPECULAR_SHEEN =
  'linear-gradient(112deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.34) 22%, rgba(255, 255, 255, 0.02) 44%, rgba(255, 255, 255, 0.02) 58%, rgba(255, 255, 255, 0.42) 78%, rgba(255, 255, 255, 0.12) 100%)'
const LIQUID_GLASS_VOLUME_SHADOW =
  'inset 0 2px 3px rgba(255, 255, 255, 0.95), inset 0 -10px 22px rgba(15, 23, 42, 0.14), inset 10px 0 20px rgba(255, 255, 255, 0.35), inset -10px 0 20px rgba(15, 23, 42, 0.08), 0 20px 45px rgba(0, 0, 0, 0.18), 0 2px 6px rgba(0, 0, 0, 0.08)'

export const IntegrationCard = React.memo(function IntegrationCard({
                                                                     item,
                                                                     index,
                                                                     totalCount = integrations.length,
                                                                     isSettled,
                                                                     registerImageRef,
                                                                   }) {
  const accentColor = item.style?.background || '#0f172a'
  
  const setRef = useCallback(
    (el) => {
      registerImageRef?.(index, el)
    },
    [index, registerImageRef]
  )
  
  return (
    <article
      className='w-full flex flex-row shrink-0 snap-start p-4 md:p-6 gap-4'
      style={{ height: `${INTEGRATIONS_SECTION_HEIGHT_VH}vh`, backgroundColor: '#ffffff' }}
    >
      <div
        className='relative w-1/2 h-full px-8 md:px-14 flex flex-col justify-center gap-3 text-black overflow-hidden'
        style={{
          borderRadius: `${INTEGRATION_CARD_RADIUS_PX}px`,
          backgroundColor: 'rgba(255, 255, 255, 0.58)',
          backgroundImage: LIQUID_GLASS_SURFACE,
          backdropFilter: LIQUID_GLASS_BACKDROP_FILTER,
          WebkitBackdropFilter: LIQUID_GLASS_BACKDROP_FILTER,
          boxShadow: LIQUID_GLASS_VOLUME_SHADOW,
          border: '1px solid rgba(255, 255, 255, 0.9)',
        }}
      >
        <div
          aria-hidden='true'
          className='pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-35 blur-2xl'
          style={{ background: accentColor }}
        />
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{ background: LIQUID_GLASS_SPECULAR_SHEEN }}
        />
        <span className='relative z-10 text-xs font-mono tracking-widest text-black/55 uppercase'>
          {String(index + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
        </span>
        <h3 className='relative z-10 text-2xl md:text-4xl font-semibold tracking-tight'>
          {item.feature}
        </h3>
        <p className='relative z-10 text-sm md:text-base font-mono text-black/75'>
          {item.technology}
        </p>
        <p
          className='relative z-10 text-sm md:text-base leading-relaxed text-black/90 max-w-xl transition-opacity'
          style={{
            opacity: isSettled ? 1 : 0,
            transitionDuration: `${INTEGRATION_DESC_FADE_DURATION_MS}ms`,
          }}
        >
          {item.description}
        </p>
      </div>
      
      <div
        className='w-1/2 h-full flex items-center justify-center overflow-hidden'
        style={{
          ...item.style,
          borderRadius: `${INTEGRATION_CARD_RADIUS_PX}px`,
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 16px 36px rgba(0, 0, 0, 0.14)',
        }}
      >
        <img
          ref={setRef}
          src={item.image}
          alt={`${item.feature} - ${item.technology}`}
          className='w-full h-full object-contain will-change-transform'
          style={{ transform: `scale(${INTEGRATION_REST_SCALE})` }}
          loading='lazy'
        />
      </div>
    </article>
  )
})