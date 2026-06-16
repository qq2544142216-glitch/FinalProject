import React, { useMemo } from 'react'
import type { CardAnimation } from '@/hooks/useRitualAnimation'

interface RitualCardProps {
  card: CardAnimation
  size?: 'sm' | 'md' | 'lg'
}

const RitualCard: React.FC<RitualCardProps> = ({ card, size = 'md' }) => {
  const glowFilter = useMemo(() => {
    if (!card.glowIntensity) return 'none'
    return `drop-shadow(0 0 ${card.glowIntensity / 30}px rgba(139, 92, 246, ${card.glowIntensity / 100}))`
  }, [card.glowIntensity])

  const dimensions = {
    lg: { width: '144px', height: '208px' },
    md: { width: '112px', height: '160px' },
    sm: { width: '64px', height: '96px' },
  }[size]

  return (
    <div
      className="absolute transition-all duration-300 ease-out select-none"
      style={{
        ...dimensions,
        transform: `translate(${card.offsetX}px, ${card.offsetY}px) rotate(${card.rotation}deg) scale(${card.scale})`,
        zIndex: card.zIndex,
        filter: glowFilter,
      }}
    >
      <div
        className={`w-full h-full rounded-lg border-2 transition-all duration-500 relative overflow-hidden ${
          card.isDrawn ? 'border-primary/60' : 'border-border/60'
        }`}
      >
        {/* Card back */}
        {!card.isFlipped ? (
          <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-indigo-950 to-purple-900 flex items-center justify-center">
            {/* Ornate card back pattern */}
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="absolute inset-2 border border-primary/20 rounded-md"></div>
              <div className="absolute inset-4 border border-primary/10 rounded-sm"></div>
              {/* Center star */}
              <svg className="w-8 h-8 text-primary/30" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              {/* Corner decorations */}
              <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-primary/20"></div>
              <div className="absolute top-3 right-3 w-3 h-3 border-t border-r border-primary/20"></div>
              <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-primary/20"></div>
              <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-primary/20"></div>
            </div>
          </div>
        ) : (
          /* Card front placeholder (flipped state) */
          <div className="absolute inset-0 bg-card border-2 border-primary flex items-center justify-center animate-fadeIn">
            <div className="text-center">
              <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-primary/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default RitualCard
