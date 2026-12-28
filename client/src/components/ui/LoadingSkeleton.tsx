import React from 'react'
import { motion } from 'framer-motion'

interface LoadingSkeletonProps {
  width?: string | number
  height?: string | number
  className?: string
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  width = '100%',
  height = '16px',
  className,
}) => {
  return (
    <motion.div
      animate={{
        opacity: [0.4, 1, 0.4],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={className}
      style={{
        width,
        height,
        background: 'linear-gradient(90deg, #e5e5e5 0%, #f2f2f2 50%, #e5e5e5 100%)',
        backgroundSize: '200% 100%',
        borderRadius: '8px',
      }}
    />
  )
}

export { LoadingSkeleton }