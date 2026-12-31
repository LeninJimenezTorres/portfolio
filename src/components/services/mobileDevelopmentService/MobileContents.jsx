// src/components/mobileDevelopmentService/MobileContents.jsx
import React from 'react'
import BackButton from '../../BackButton'
import CircleSlider from '../../developmentSections/components/CircleSlider'
import PlatformLogos from "../../logos/PlatformLogos";

function MobileContents({
                          onBack,
                          scrollFunc,
                          scrollFuncExit,
                          onNextSection,
                          clickedOnce = false,
                        }) {
  const handleNext = () => {
    if (onNextSection) {
      onNextSection()
      return
    }
    if (clickedOnce) return
    scrollFunc?.()
  }
  
  return (
    <section className='w-full h-screen shrink-0 snap-start px-8 md:px-14 py-8 flex flex-col justify-between bg-white text-black border-b border-black/15'>
      <div className='w-full flex flex-[0.1] items-center justify-between'>
        <BackButton title='Back' onClick={onBack} />
      </div>
      
      <div className='flex flex-row w-full' style={{ flex: 0.8 }}>
        <div className='flex-1 h-full min-h-0 flex flex-col gap-4 justify-center items-center'>
          <span className='text-xs font-mono uppercase tracking-widest text-black/60'>
            Mobile Engineering
          </span>
          <h2 className='text-3xl md:text-5xl font-semibold tracking-tight'>
            Android &amp; iOS Development
          </h2>
          <p className='text-base md:text-lg text-black/80 leading-relaxed'>
            Native mobile programming with Kotlin and Java on Android, Swift on iOS,
            and cross-platform delivery in React Native and Flutter.
          </p>
        </div>
        <div className='flex-1 flex-col gap-4'>
          <PlatformLogos />
        </div>
      </div>
      
      <div className='flex flex-[0.1] items-center justify-between text-xs font-mono uppercase tracking-widest text-black/50'>
        <span>01 / Contents</span>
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
          {(scrollFunc || onNextSection) && (
            <button
              type='button'
              onClick={handleNext}
              className='p-2 cursor-pointer'
              aria-label='Next section'
            >
              <CircleSlider />
            </button>
          )}
        </div>
        <span>Scroll down to integrations</span>
      </div>
    </section>
  )
}

export default MobileContents