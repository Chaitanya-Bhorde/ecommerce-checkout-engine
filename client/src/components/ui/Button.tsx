import React from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'premium' | 'outline' | 'ghost' | 'violet'
  size?: 'sm' | 'md' | 'lg'
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'premium', size = 'md', asChild = false, ...props }, ref) => {
    const Comp = asChild ? React.Fragment : 'button'

    const variants = {
      premium: 'bg-charcoal-900 text-white hover:bg-violet-600 hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]',
      outline: 'border border-charcoal-300 text-charcoal-700 hover:bg-charcoal-100 hover:border-charcoal-400',
      ghost: 'text-charcoal-600 hover:bg-charcoal-100',
      violet: 'bg-violet-600 text-white hover:bg-violet-700 hover:shadow-[0_0_20px_rgba(168,85,247,0.4)]',
    }

    const sizes = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-base',
      lg: 'px-8 py-4 text-lg',
    }

    return (
      <Comp
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none',
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    )
  },
)

Button.displayName = 'Button'

export { Button }