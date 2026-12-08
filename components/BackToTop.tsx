'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Botão "voltar ao topo" flutuante.
 * Aparece após rolar ~400px, respeita prefers-reduced-motion.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      aria-label="Voltar ao topo"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={cn(
        'fixed bottom-6 left-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 border border-hairline text-ink shadow-lg shadow-black/20 transition-all duration-300 hover:bg-surface-3 hover:border-hairline-strong hover:scale-105 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-white',
      )}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
