'use client'

import { useRef, useCallback, type ReactNode, type MouseEvent } from 'react'
import { cn } from '@/lib/utils'

interface MagneticProps {
  children: ReactNode
  className?: string
  strength?: number
}

/**
 * Wrapper que dá efeito "magnetic button" aos filhos: o elemento se desloca
 * levemente na direção do cursor dentro de um limite, retornando ao centro
 * quando o mouse sai.
 *
 * Server-safe: é client component que envolve o conteúdo. Respeita
 * prefers-reduced-motion (neutralizado pelo CSS global).
 */
export function Magnetic({
  children,
  className,
  strength = 6,
}: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null)

  const onMouseMove = useCallback(
    (e: MouseEvent<HTMLSpanElement>) => {
      const el = ref.current
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const r = el.getBoundingClientRect()
      const x = ((e.clientX - (r.left + r.width / 2)) / r.width) * strength
      const y = ((e.clientY - (r.top + r.height / 2)) / r.height) * strength
      el.style.setProperty('--m-x', `${Math.max(-strength, Math.min(strength, x)).toFixed(1)}px`)
      el.style.setProperty('--m-y', `${Math.max(-strength, Math.min(strength, y)).toFixed(1)}px`)
    },
    [strength],
  )

  const onMouseLeave = useCallback(() => {
    const el = ref.current
    if (!el) return
    el.style.removeProperty('--m-x')
    el.style.removeProperty('--m-y')
  }, [])

  return (
    <span
      ref={ref}
      className={cn('magnetic inline-block', className)}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </span>
  )
}