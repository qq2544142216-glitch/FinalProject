import { useState, useCallback, useMemo } from 'react'

export type RitualPhase = 'idle' | 'meditating' | 'shuffling' | 'drawing' | 'revealing' | 'complete'

export interface CardAnimation {
  id: number
  index: number
  isFlipped: boolean
  isDrawn: boolean
  offsetX: number
  offsetY: number
  rotation: number
  scale: number
  zIndex: number
  glowIntensity: number
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export function useRitualAnimation(cardCount: number) {
  const [phase, setPhase] = useState<RitualPhase>('idle')
  const [progress, setProgress] = useState(0)
  const [shuffleCount, setShuffleCount] = useState(0)
  const [deckCards, setDeckCards] = useState<CardAnimation[]>([])
  const [drawnCards, setDrawnCards] = useState<CardAnimation[]>([])

  const isAnimating = useMemo(() => phase !== 'idle' && phase !== 'complete', [phase])

  const initDeck = useCallback(() => {
    const total = 22
    const initialDeck = Array.from({ length: total }, (_, i) => ({
      id: i,
      index: i,
      isFlipped: false,
      isDrawn: false,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      scale: 1,
      zIndex: total - i,
      glowIntensity: 0,
    }))
    setDeckCards(initialDeck)
    setDrawnCards([])
  }, [])

  // Phase 1: Meditation glow
  const startMeditation = useCallback(async () => {
    setPhase('meditating')
    setProgress(0)
    initDeck()

    const duration = 2000
    const steps = 60
    for (let i = 0; i <= steps; i++) {
      const p = i / steps
      setProgress(p)
      const glow = Math.sin(p * Math.PI) * 100
      setDeckCards(prev => prev.map(c => ({ ...c, glowIntensity: glow })))
      await sleep(duration / steps)
    }
  }, [initDeck])

  // Phase 2: Shuffle animation
  const startShuffle = useCallback(async () => {
    setPhase('shuffling')
    setProgress(0)
    setShuffleCount(0)

    const rounds = 3
    const cardsPerRound = 6
    const totalSteps = rounds * cardsPerRound

    for (let r = 0; r < rounds; r++) {
      for (let i = 0; i < cardsPerRound; i++) {
        const currentShuffleCount = r * cardsPerRound + i + 1
        setShuffleCount(currentShuffleCount)
        setProgress(currentShuffleCount / totalSteps)

        setDeckCards(prev => {
          const next = [...prev]
          const a = Math.floor(Math.random() * next.length)
          let b = Math.floor(Math.random() * next.length)
          while (b === a) b = Math.floor(Math.random() * next.length)

          next[a] = {
            ...next[a],
            offsetX: (Math.random() - 0.5) * 80,
            offsetY: -20 - Math.random() * 40,
            rotation: (Math.random() - 0.5) * 15,
          }
          next[b] = {
            ...next[b],
            offsetX: (Math.random() - 0.5) * 80,
            offsetY: 20 + Math.random() * 40,
            rotation: (Math.random() - 0.5) * 15,
          }
          return next
        })

        await sleep(100)

        // Settle
        setDeckCards(prev => prev.map(c => ({ ...c, offsetX: 0, offsetY: 0, rotation: 0 })))
        await sleep(60)
      }
    }
    setProgress(1)
    await sleep(300)
  }, [])

  // Phase 3: Drawing cards
  const startDrawing = useCallback(async (count: number, onCardDrawn?: (index: number) => void) => {
    setPhase('drawing')
    setProgress(0)

    for (let i = 0; i < count; i++) {
      setProgress((i + 0.5) / count)

      let cardToDraw: CardAnimation | undefined
      
      setDeckCards(prev => {
        if (prev.length === 0) return prev
        const cardIndex = Math.floor(Math.random() * prev.length)
        const card = prev[cardIndex]
        
        cardToDraw = {
          ...card,
          offsetY: -200 - i * 60,
          offsetX: (i - count / 2) * 100,
          scale: 1.1,
          zIndex: 100 + i,
          glowIntensity: 80,
        }
        return prev.map(c => c.id === card.id ? cardToDraw! : c)
      })

      await sleep(400)

      if (cardToDraw) {
        const drawnCard = cardToDraw // local copy to satisfy TS
        setDrawnCards(prev => [...prev, { ...drawnCard, isDrawn: true }])
        setDeckCards(prev => prev.filter(c => c.id !== drawnCard.id))
      }

      await sleep(200)
      onCardDrawn?.(i)
    }

    setProgress(1)
    await sleep(500)
  }, [])

  // Phase 4: Reveal flip
  const startReveal = useCallback(async () => {
    setPhase('revealing')
    setProgress(0)

    for (let i = 0; i < 3; i++) { // Assuming 3 cards for now, or use drawnCards.length if available
      setProgress((i + 0.5) / 3)
      setDrawnCards(prev => {
        if (i >= prev.length) return prev
        const next = [...prev]
        next[i] = { ...next[i], isFlipped: true, glowIntensity: 60 }
        return next
      })
      await sleep(600)
    }

    setProgress(1)
    setPhase('complete')
    await sleep(800)
  }, [])

  // Full ritual sequence
  const runRitual = useCallback(async (count: number, onPhaseChange?: (phase: RitualPhase) => void, onCardDrawn?: (index: number) => void) => {
    try {
      await startMeditation()
      onPhaseChange?.('meditating')

      await startShuffle()
      onPhaseChange?.('shuffling')

      await startDrawing(count, onCardDrawn)
      onPhaseChange?.('drawing')

      await startReveal()
      onPhaseChange?.('revealing')
    } catch (e) {
      console.error('Ritual failed:', e)
      setPhase('idle')
    }
  }, [startMeditation, startShuffle, startDrawing, startReveal])

  const reset = useCallback(() => {
    setPhase('idle')
    setProgress(0)
    setShuffleCount(0)
    setDeckCards([])
    setDrawnCards([])
  }, [])

  return {
    phase,
    progress,
    shuffleCount,
    deckCards,
    drawnCards,
    isAnimating,
    initDeck,
    startMeditation,
    startShuffle,
    startDrawing,
    startReveal,
    runRitual,
    reset,
  }
}
