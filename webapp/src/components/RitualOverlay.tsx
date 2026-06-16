import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { RitualPhase } from '@/hooks/useRitualAnimation'

interface RitualOverlayProps {
  phase: RitualPhase
  progress: number
}

const phaseText: Record<RitualPhase, string> = {
  idle: '',
  meditating: 'Meditating...',
  shuffling: 'Shuffling...',
  drawing: 'Drawing your fate...',
  revealing: 'Revealing the truth...',
  complete: 'Reading complete',
}

const phaseIcon: Record<RitualPhase, string> = {
  idle: '',
  meditating: '✦',
  shuffling: '♀',
  drawing: '☽',
  revealing: '✧',
  complete: '★',
}

const RitualOverlay: React.FC<RitualOverlayProps> = ({ phase, progress }) => {
  return (
    <AnimatePresence>
      {phase !== 'idle' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center"
        >
          {/* Progress ring */}
          <div className="relative">
            {/* Outer glow ring */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(from 0deg, rgba(139,92,246,${progress * 0.6}), transparent, rgba(139,92,246,${progress * 0.3}))`,
                filter: 'blur(20px)',
                transform: `scale(${1 + progress * 0.1})`,
              }}
            ></div>

            {/* Ring */}
            <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="70" stroke="rgba(139,92,246,0.15)" stroke-width="3" fill="none" />
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="url(#ritualGradient)"
                stroke-width="3"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={440}
                strokeDashoffset={440 - 440 * progress}
                className="transition-all duration-300"
              />
              <defs>
                <linearGradient id="ritualGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </svg>

            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl mb-2 animate-pulse">{phaseIcon[phase]}</span>
              <span className="text-sm text-purple-200 font-medium tracking-wider">{phaseText[phase]}</span>
            </div>
          </div>

          {/* Particles */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-1 h-1 rounded-full bg-primary/40 animate-float"
                style={{
                  left: `${10 + ((i + 1) * 7) % 80}%`,
                  top: `${5 + ((i + 1) * 13) % 90}%`,
                  animationDuration: `${3 + (i % 3)}s`,
                  animationDelay: `${i * 0.2}s`,
                  opacity: 0.3 + (i % 5) * 0.1,
                }}
              ></div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default RitualOverlay
