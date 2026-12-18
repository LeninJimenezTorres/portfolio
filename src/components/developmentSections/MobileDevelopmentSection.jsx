import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

import { stylesVariable } from '../../menustyles'
import { useAnimationContext } from '../../context/AnimationContext'
import CircleSlider from './components/CircleSlider'

const MobileDevelopmentSection = ({ externalRef, scrollFunc, scrollFuncExit }) => {
  const { setShowWebSection } = useAnimationContext()
  const [showText, setShowText] = useState(false)
  const [clickedOnce, setClickedOnce] = useState(false)
  
  const handleScroll = () => {
    if (clickedOnce) return
    setClickedOnce(true)
    
    scrollFunc?.()
    setShowWebSection(true)
  }
  
  useEffect(() => {
    if (!clickedOnce) return
    
    const contentTimer = setTimeout(() => {
      setClickedOnce(false)
    }, 5000)
    
    return () => clearTimeout(contentTimer)
  }, [clickedOnce])
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowText(true)
    }, 1000)
    
    return () => clearTimeout(timer)
  }, [])
  
  return (
    <div
      ref={externalRef}
      className='h-screen w-full justify-center items-center content-center align-middle mt-0 mb-0 flex flex-col'
      style={{ background: 'black' }}
    >
      <div
        className='w-full justify-center items-center content-center align-middle mt-0 mb-0 flex flex-row'
        style={{ height: '90%' }}
      >
        <motion.div
          className='flex items-center justify-center flex-col'
          animate={{ width: '95%', opacity: 1 }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
          style={{ height: '100vh', overflow: 'hidden' }}
        >
          <motion.div
            className='flex items-center justify-center flex-col'
            style={{ width: '100%', height: '90%' }}
            initial='hidden'
            animate='visible'
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.3,
                  delayChildren: 0.3,
                },
              },
            }}
          >
            {showText && (
              <motion.h2
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 1.0, ease: 'easeOut' } },
                }}
                className={`${stylesVariable.sectionHeadText} pt-10 pl-10 flex h-auto w-[100%] text-justify font-mono`}
                style={{ background: 'transparent' }}
              >
                Mobile Development
              </motion.h2>
            )}
            
            {showText && (
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 1.7, ease: 'easeOut' } },
                }}
                className={`${stylesVariable.sectionSubText} pt-10 flex pl-10 h-auto w-full text-justify`}
                style={{ background: 'transparent' }}
              >
                Native & Multiplatform
              </motion.p>
            )}
            
            {showText && (
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 2.4, ease: 'easeOut' } },
                }}
                className='flex pl-10 m-10 text-justify text-[17px] leading-10'
                style={{ width: '80%' }}
              >
                Build your mobile app using the best tech stack tailored to your needs. Experience building native
                solutions (iOS and Android) and with cross-platform frameworks like Flutter and React Native.
              </motion.p>
            )}
          </motion.div>
          
          <div
            onClick={scrollFuncExit}
            className='justify-center items-center flex z-20'
            style={{ width: '10%', height: '10%' }}
          >
            <CircleSlider />
          </div>
        </motion.div>
        
        <div
          onClick={handleScroll}
          className='mb-100 bottom-0 justify-center items-center flex z-20'
          style={{ width: '5%', height: '100vh' }}
        >
          <CircleSlider />
        </div>
      </div>
    </div>
  )
}

export default MobileDevelopmentSection