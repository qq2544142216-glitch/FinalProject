import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { useSoundEffects } from '@/hooks/useSoundEffects'
import { useRitualAnimation, type CardAnimation } from '@/hooks/useRitualAnimation'
import { tarotService, type TarotCard, type DrawResult } from '@/services/tarot'
import { toast } from '@/lib/toast'
import { Sparkles, Shuffle, RefreshCw, Crown, AlertCircle, Volume2, VolumeX, Hand } from 'lucide-react'
import AppLayout from '@/components/AppLayout'
import RitualOverlay from '@/components/RitualOverlay'
import SwipeCardZone from '@/components/SwipeCardZone'
import RitualCard from '@/components/RitualCard'

const TarotIndex: React.FC = () => {
  const navigate = useNavigate()
  const { user, userStatus, fetchStatus, quota, isPremium } = useAuth()
  const { play: playSound, toggle: toggleSound, enabled: soundEnabled } = useSoundEffects()

  useEffect(() => {
    console.log('TarotIndex - Auth Debug:', {
      user,
      userStatus,
      isPremium,
      userType: user?.userType,
      statusUserType: userStatus?.userType
    });
  }, [user, userStatus, isPremium]);

  const [selectedCount, setSelectedCount] = useState(3)
  const [question, setQuestion] = useState('')
  const [emotionState, setEmotionState] = useState('')
  const [showEmotionInput, setShowEmotionInput] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [cards, setCards] = useState<TarotCard[]>([])
  const [showRitual, setShowRitual] = useState(false)

  const canUseEmotion = useMemo(() => isPremium, [isPremium])

  const toggleEmotionInput = () => {
    if (!canUseEmotion) {
      toast.error('Emotional resonance requires a Premium subscription.')
      return
    }
    setShowEmotionInput(prev => !prev)
  }

  // Ritual animation
  const {
    phase,
    progress,
    shuffleCount,
    deckCards,
    drawnCards,
    isAnimating,
    initDeck,
    runRitual,
    reset: resetRitual,
  } = useRitualAnimation(selectedCount)

  // Swipe interaction
  const [swipeCount, setSwipeCount] = useState(0)
  const requiredSwipes = 3

  const onSwipeLeft = useCallback(() => {
    playSound('whoosh')
    setSwipeCount(prev => Math.min(prev + 1, requiredSwipes))
  }, [playSound])

  const onSwipeRight = useCallback(() => {
    playSound('whoosh')
    setSwipeCount(prev => Math.min(prev + 1, requiredSwipes))
  }, [playSound])

  const onTap = useCallback(() => {
    playSound('draw')
    setSwipeCount(prev => Math.min(prev + 1, requiredSwipes))
  }, [playSound])

  // Load cards
  useEffect(() => {
    const load = async () => {
      try {
        const data = await tarotService.getCards()
        setCards(data)
        await fetchStatus()
      } catch (e) {
        console.error('Failed to load cards:', e)
      }
    }
    load()
  }, [fetchStatus])

  // Draw with full ritual
  const handleDraw = async () => {
    if (drawing || isAnimating) return
    if (quota.remaining <= 0 && !isPremium) {
      toast.error('Free draws exhausted today. Subscribe to continue')
      return
    }

    setDrawing(true)
    setShowRitual(true)
    playSound('shuffle')

    try {
      const ritualPromise = runRitual(selectedCount, (p) => {
        if (p === 'shuffling') playSound('shuffle')
        if (p === 'drawing') playSound('draw')
        if (p === 'revealing') playSound('glow')
      }, () => {
        playSound('flip')
      })

      const apiPromise = (async () => {
        const token = localStorage.getItem('token');
        console.log('Current Token before draw:', token);
        if (canUseEmotion && showEmotionInput && emotionState) {
          return tarotService.weightedDraw({
            count: selectedCount,
            emotionState,
          })
        } else {
          return tarotService.drawCards(selectedCount)
        }
      })()

      const [, result] = await Promise.all([ritualPromise, apiPromise])

      localStorage.setItem('lastDrawResult', JSON.stringify(result))
      await fetchStatus()

      playSound('success')
      await new Promise(r => setTimeout(r, 800))

      setShowRitual(false)
      navigate(`/tarot/result/${result.drawId}`)
    } catch (e: any) {
      if (e.code === 'QUOTA_EXCEEDED' || e.status === 403) {
        toast.error('Free draws exhausted today. Subscribe to continue')
      } else {
        toast.error(e.message || 'Draw failed')
      }
      setShowRitual(false)
      resetRitual()
    } finally {
      setDrawing(false)
    }
  }

  // Quick draw (skip ritual)
  const handleQuickDraw = async () => {
    if (drawing || isAnimating) return
    if (quota.remaining <= 0 && !isPremium) {
      toast.error('Free draws exhausted today. Subscribe to continue')
      return
    }

    setDrawing(true)
    try {
      let result: DrawResult
      if (canUseEmotion && showEmotionInput && emotionState) {
        result = await tarotService.weightedDraw({
          count: selectedCount,
          emotionState: emotionState,
        })
      } else {
        result = await tarotService.drawCards(selectedCount)
      }
      localStorage.setItem('lastDrawResult', JSON.stringify(result))
      await fetchStatus()
      navigate(`/tarot/result/${result.drawId}`)
    } catch (e: any) {
      toast.error(e.message || 'Draw failed')
    } finally {
      setDrawing(false)
    }
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl lg:text-4xl font-serif text-primary mb-2">Tarot Reading</h1>
          <p className="text-muted-foreground">Meditate and draw your cards of fate</p>
          <button
            onClick={() => toggleSound()}
            className="inline-flex items-center gap-1 mt-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {soundEnabled ? 'Sound On' : 'Sound Off'}
          </button>
        </div>

        {/* Quota info */}
        <div className="bg-card/50 border border-border rounded-xl p-4 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">{isPremium ? 'VIP Member' : 'Free User'}</p>
              <p className="text-sm text-muted-foreground">
                {isPremium ? 'Unlimited draws' : `${quota.remaining} / ${quota.limit} remaining today`}
              </p>
            </div>
          </div>
          {!isPremium && (
            <button
              onClick={() => navigate('/subscription')}
              className="flex items-center gap-2 px-4 py-2 bg-gold/20 text-gold hover:bg-gold/30 rounded-lg transition-colors text-sm font-medium"
            >
              <Crown className="w-4 h-4" />
              Upgrade
            </button>
          )}
        </div>

        {/* Setup phase */}
        {!showRitual && (
          <div className="space-y-8 animate-fadeIn">
            {/* Premium Options */}
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Premium Options
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Emotional Resonance</span>
                  <button
                    onClick={toggleEmotionInput}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      showEmotionInput
                        ? 'bg-primary text-white shadow-lg shadow-primary/25'
                        : !canUseEmotion
                        ? 'bg-muted text-muted-foreground hover:bg-muted/80'
                        : 'bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20'
                    }`}
                  >
                    {showEmotionInput ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
                {showEmotionInput && canUseEmotion && (
                  <div className="pt-2">
                    <input
                      value={emotionState}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmotionState(e.target.value)}
                      placeholder="Describe your current state of mind..."
                      className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                    />
                  </div>
                )}
                {!canUseEmotion && (
                  <p className="text-[10px] text-muted-foreground flex items-start gap-1.5 py-1 px-2 bg-muted/30 rounded-lg">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
                    Emotional resonance is a VIP feature that allows the AI to guide your draw based on your energy.
                  </p>
                )}
              </div>
            </div>

            {/* Interaction zone */}
            <div className="bg-card border border-border rounded-2xl p-12 text-center">
              <SwipeCardZone
                onSwipeLeft={onSwipeLeft}
                onSwipeRight={onSwipeRight}
                onTap={onTap}
              >
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-purple-900 to-indigo-900 border-2 border-primary/40 flex items-center justify-center shadow-2xl relative overflow-hidden group">
                  <div className="absolute inset-2 border border-primary/20 rounded-lg"></div>
                  <Sparkles className="w-12 h-12 text-primary/40 group-hover:scale-110 transition-transform duration-500" />
                  
                  {/* Progress indicators */}
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5">
                    {Array.from({ length: requiredSwipes }).map((_: unknown, i: number) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                          i < swipeCount ? 'bg-primary' : 'bg-primary/20'
                        }`}
                      ></div>
                    ))}
                  </div>
                </div>
              </SwipeCardZone>

              <div className="mt-8 space-y-4">
                <p className="text-muted-foreground">
                  {swipeCount < requiredSwipes
                    ? 'Swipe or tap the deck to prepare your cards'
                    : 'The deck is ready for your ritual'}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    disabled={swipeCount < requiredSwipes || drawing}
                    onClick={handleDraw}
                    className="w-full sm:w-auto px-8 py-3 bg-primary hover:bg-secondary text-white font-bold rounded-xl transition-all shadow-lg shadow-primary/25 disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-2"
                  >
                    <Shuffle className={`w-5 h-5 ${drawing ? 'animate-spin' : ''}`} />
                    Start Ritual
                  </button>
                  <button
                    disabled={drawing}
                    onClick={handleQuickDraw}
                    className="w-full sm:w-auto px-8 py-3 bg-muted hover:bg-muted/80 text-foreground font-medium rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Quick Draw
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Ritual animation phase */}
        {showRitual && (
          <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none">
            {/* Deck visualization */}
            <div className="relative w-full h-full flex items-center justify-center">
              {deckCards.map((card: CardAnimation) => (
                <RitualCard key={card.id} card={card} />
              ))}
              {drawnCards.map((card: CardAnimation) => (
                <RitualCard key={card.id} card={card} size="lg" />
              ))}
            </div>
            <RitualOverlay phase={phase} progress={progress} />
          </div>
        )}
      </div>
    </AppLayout>
  )
}

export default TarotIndex
