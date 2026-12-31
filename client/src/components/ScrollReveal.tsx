import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface ScrollRevealProps {
  children: React.ReactElement
  variant?: 'fade' | 'slide-up' | 'scale'
  delay?: number
  duration?: number
  once?: boolean
  threshold?: number
  className?: string
}

export function ScrollReveal({
  children,
  variant = 'slide-up',
  delay = 0,
  duration = 0.8,
  once = true,
  threshold = 0.1,
  className,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [hasTriggered, setHasTriggered] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          if (once && !hasTriggered) {
            setHasTriggered(true)
            observer.unobserve(entry.target)
          }
        } else if (!once) {
          setIsVisible(false)
        }
      },
      { threshold },
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [once, threshold, hasTriggered])

  const variants = {
    fade: {
      hidden: { opacity: 0 },
      visible: { opacity: 1, transition: { duration, delay } },
    },
    'slide-up': {
      hidden: { opacity: 0, y: 40 },
      visible: { opacity: 1, y: 0, transition: { duration, delay, ease: 'easeOut' } },
    },
    scale: {
      hidden: { opacity: 0, scale: 0.95 },
      visible: { opacity: 1, scale: 1, transition: { duration, delay, ease: 'easeOut' } },
    },
  }

  // Respect prefers-reduced-motion
  const mediaQuery = useRef<MediaQueryList | null>(null)
  useEffect(() => {
    mediaQuery.current = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = () => setIsVisible(mediaQuery.current!.matches)
    mediaQuery.current!.addEventListener('change', handler)
    return () => mediaQuery.current!.removeEventListener('change', handler)
  }, [])

  if (mediaQuery.current?.matches) {
    return <div ref={ref} className={className}>{children}</div>
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0 }}
      animate={isVisible ? variants[variant].visible : variants[variant].hidden}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default ScrollReveal