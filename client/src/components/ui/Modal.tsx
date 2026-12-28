import { ReactNode, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  title?: string
}

const Modal = ({ isOpen, onClose, children, title }: ModalProps) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed top-1/2 left-1/2 z-50 w-full max-w-lg max-h-[80vh] transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-premium flex flex-col border border-charcoal-100"
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-charcoal-100">
                <h3 className="text-lg font-semibold text-charcoal-900">{title}</h3>
                <button
                  onClick={onClose}
                  className="text-charcoal-400 hover:text-charcoal-600 transition-colors"
                >
                  ✕
                </button>
              </div>
            )}
            <div className="p-6 overflow-y-auto max-h-[60vh] flex-1">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export { Modal }