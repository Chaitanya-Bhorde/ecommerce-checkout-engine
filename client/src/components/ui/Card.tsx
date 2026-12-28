import React from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg'
  hover?: boolean
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, padding = 'md', hover = false, ...props }, ref) => {
    const paddings = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'bg-white rounded-2xl border border-charcoal-100 transition-all duration-300',
          hover && 'hover:shadow-premium hover:-translate-y-2',
          paddings[padding],
          className,
        )}
        {...props}
      />
    )
  },
)

Card.displayName = 'Card'

export { Card }