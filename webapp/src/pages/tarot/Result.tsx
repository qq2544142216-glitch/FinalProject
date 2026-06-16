import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSoundEffects } from '@/hooks/useSoundEffects'
import { tarotService, diaryService, type DrawResult, type TarotCard, type DrawnCard } from '@/services/tarot'
import { ArrowLeft, RefreshCw, BookOpen, Sparkles, Loader2, Volume2, VolumeX, Save } from 'lucide-react'
import { toast } from '@/lib/toast'
import AppLayout from '@/components/AppLayout'
import { motion, AnimatePresence } from 'framer-motion'

const TarotResult: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { play: playSound, toggle: toggleSound, enabled: soundEnabled } = useSoundEffects()

  const [loading, setLoading] = useState(true)
  const [drawResult, setDrawResult] = useState<DrawResult | null>(null)
  const [cards, setCards] = useState<TarotCard[]>([])
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set())
  const [allRevealed, setAllRevealed] = useState(false)
  const [aiReading, setAiReading] = useState<string | null>(null)
  const [fetchingAi, setFetchingAi] = useState(false)

  const flipCard = useCallback((index: number) => {
    setFlippedCards((prev: Set<number>) => {
      if (prev.has(index)) return prev
      const next = new Set(prev)
      next.add(index)
      playSound('flip')
      return next
    })
  }, [playSound])

  const fetchAiInterpretation = useCallback(async (drawId: number) => {
    setFetchingAi(true)
    try {
      const res = await tarotService.getInterpretation(drawId)
      setAiReading(res.interpretation)
    } catch (e) {
      console.error('Failed to fetch AI interpretation:', e)
      setAiReading('The alignment of your cards suggests a period of transition. The energy of the spread indicates that you should trust your intuition while remaining grounded in your current reality.')
    } finally {
      setFetchingAi(false)
    }
  }, [])

  const autoReveal = useCallback(async (count: number) => {
    for (let i = 0; i < count; i++) {
      await new Promise(r => setTimeout(r, 500))
      setFlippedCards((prev: Set<number>) => {
        if (prev.has(i)) return prev
        const next = new Set(prev)
        next.add(i)
        playSound('flip')
        return next
      })
    }
    await new Promise(r => setTimeout(r, 400))
    setAllRevealed(true)
    playSound('success')
  }, [playSound])

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (!id) return
      try {
        const [allCards, savedResult] = await Promise.all([
          tarotService.getCards(),
          localStorage.getItem('lastDrawResult'),
        ])
        
        if (!isMounted) return;

        setCards(allCards)
        if (savedResult) {
          const result: DrawResult = JSON.parse(savedResult)
          setDrawResult(result)
          setLoading(false)
          
          if (result.aiInterpretation) {
            setAiReading(result.aiInterpretation)
          } else {
            fetchAiInterpretation(result.drawId)
          }
          
          autoReveal(result.cards.length)
        }
      } catch (e) {
        console.error('Failed to load result:', e)
        if (isMounted) setLoading(false)
      }
    }
    load()
    return () => { isMounted = false };
  }, [id, autoReveal, fetchAiInterpretation])

  const revealAll = () => {
    if (!drawResult) return
    drawResult.cards.forEach((_: DrawnCard, i: number) => {
      setTimeout(() => flipCard(i), i * 200)
    })
  }

  const goBack = () => navigate('/tarot')
  const goToDiary = () => navigate('/diary')

  const [savingDiary, setSavingDiary] = useState(false)
  const [diaryContent, setDiaryContent] = useState('')
  const [selectedMood, setSelectedMood] = useState('peaceful')
  const [diarySaved, setDiarySaved] = useState(false)

  const saveDiary = async () => {
    if (!drawResult || !diaryContent.trim() || savingDiary) return
    setSavingDiary(true)
    try {
      await diaryService.create({
        drawId: drawResult.drawId,
        content: diaryContent,
        mood: selectedMood
      })
      toast.success('Diary saved successfully')
      setDiarySaved(true)
    } catch (e: any) {
      if (e.message?.includes('已经有关联的日记')) {
        toast.error('A diary entry already exists for this reading')
        setDiarySaved(true)
      } else {
        toast.error('Failed to save diary')
      }
    } finally {
      setSavingDiary(false)
    }
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col mb-6">
          <button
            onClick={goBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Draw
          </button>
          <button
            onClick={() => toggleSound()}
            className="inline-flex items-center gap-1 mt-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {soundEnabled ? 'Sound On' : 'Sound Off'}
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Reading...</p>
          </div>
        ) : drawResult ? (
          <div className="space-y-8">
            <div className="text-center">
              <h1 className="text-3xl font-serif text-primary mb-2">Draw Result</h1>
              <p className="text-muted-foreground">Click the cards to reveal your fate</p>
            </div>

            {/* Cards display with flip animation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {drawResult.cards.map((card: DrawnCard, index: number) => (
                <div key={index} className="relative group">
                  {/* 3D card flip container */}
                  <div
                    className="w-full cursor-pointer"
                    style={{ perspective: '1000px' }}
                    onClick={() => flipCard(index)}
                  >
                    <div
                      className="relative w-full transition-transform duration-700 ease-in-out"
                      style={{
                        transformStyle: 'preserve-3d',
                        transform: flippedCards.has(index) ? 'rotateY(180deg)' : 'rotateY(0deg)',
                        aspectRatio: '2/3',
                      }}
                    >
                      {/* Card Back */}
                      <div
                        className="absolute inset-0 rounded-xl border-2 border-primary/30 bg-gradient-to-br from-purple-950 via-indigo-950 to-purple-900 flex items-center justify-center overflow-hidden"
                        style={{ backfaceVisibility: 'hidden' }}
                      >
                        <div className="relative w-full h-full flex items-center justify-center">
                          <div className="absolute inset-3 border border-primary/20 rounded-lg"></div>
                          <div className="absolute inset-5 border border-primary/10 rounded-md"></div>
                          <svg className="w-12 h-12 text-primary/30 group-hover:text-primary/50 transition-colors" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-primary/10 to-transparent"></div>
                        </div>
                        {!flippedCards.has(index) && (
                          <div className="absolute bottom-3 text-xs text-primary/40 group-hover:text-primary/70 transition-colors">
                            Click to flip
                          </div>
                        )}
                      </div>

                      {/* Card Front */}
                      <div
                        className="absolute inset-0 rounded-xl border-2 border-primary bg-card overflow-hidden flex flex-col items-center justify-center p-5"
                        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                      >
                        <div className={`mb-3 px-3 py-1 rounded-full text-xs font-medium ${
                          card.position === 'Upright' ? 'bg-primary/20 text-primary' : 'bg-destructive/20 text-destructive'
                        }`}>
                          {card.position}
                        </div>
                        <h3 className="text-xl font-serif font-semibold text-center mb-4">{card.cardName}</h3>
                        <div className="w-12 h-px bg-primary/30 mb-4"></div>
                        <p className="text-sm text-muted-foreground text-center leading-relaxed line-clamp-4">
                          {card.meaning}
                        </p>
                        <div className={`absolute inset-0 pointer-events-none animate-pulse ${
                          card.position === 'Upright' ? 'shadow-[inset_0_0_30px_rgba(139,92,246,0.1)]' : 'shadow-[inset_0_0_30px_rgba(239,68,68,0.1)]'
                        }`}></div>
                      </div>
                    </div>
                  </div>
                  <p className="text-center mt-3 text-sm text-muted-foreground">
                    Card {index + 1}
                  </p>
                </div>
              ))}
            </div>

            {/* Reveal all button */}
            {!allRevealed && (
              <div className="text-center">
                <button
                  onClick={revealAll}
                  className="px-6 py-2 bg-muted rounded-lg text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all"
                >
                  Reveal All
                </button>
              </div>
            )}

            {/* AI Interpretation Section */}
            <AnimatePresence>
              {allRevealed && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="mt-12 p-8 bg-card/80 backdrop-blur-md border border-primary/20 rounded-2xl shadow-2xl relative overflow-hidden group"
                >
                  {/* Decorative elements */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/5 rounded-full blur-2xl -ml-12 -mb-12"></div>

                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-primary/20 rounded-lg">
                        <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                      </div>
                      <h2 className="text-2xl font-serif text-primary">AI Overall Analysis</h2>
                    </div>

                    {fetchingAi ? (
                      <div className="flex items-center gap-3 text-muted-foreground py-4">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <p className="animate-pulse">Synthesizing cosmic energies...</p>
                      </div>
                    ) : aiReading ? (
                      <div className="prose prose-invert max-w-none">
                        <p className="text-lg leading-relaxed text-foreground/90 first-letter:text-3xl first-letter:font-serif first-letter:mr-2 first-letter:float-left">
                          {aiReading}
                        </p>
                      </div>
                    ) : (
                      <p className="text-muted-foreground italic">No analysis available for this reading.</p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions (show after reveal) */}
            {allRevealed && (
              <div className="space-y-8 pt-8 border-t border-border">
                {/* Diary Input Section */}
                {!diarySaved ? (
                  <div className="bg-card/30 border border-border rounded-2xl p-6">
                    <h3 className="text-xl font-serif text-primary mb-4 flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Record Your Mood
                    </h3>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {[
                        { value: 'happy', label: '😊' },
                        { value: 'sad', label: '😢' },
                        { value: 'anxious', label: '😰' },
                        { value: 'peaceful', label: '😌' },
                        { value: 'excited', label: '🤩' },
                        { value: 'confused', label: '😵' },
                      ].map((m) => (
                        <button
                          key={m.value}
                          onClick={() => setSelectedMood(m.value)}
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                            selectedMood === m.value
                              ? 'bg-primary text-white scale-110 shadow-lg'
                              : 'bg-muted text-muted-foreground hover:bg-muted/80'
                          }`}
                        >
                          <span className="text-xl">{m.label}</span>
                        </button>
                      ))}
                    </div>

                    <textarea
                      value={diaryContent}
                      onChange={(e) => setDiaryContent(e.target.value)}
                      placeholder="What insights did you gain from this reading? How do you feel now?"
                      className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all resize-none mb-4 min-h-[120px]"
                    />

                    <button
                      onClick={saveDiary}
                      disabled={savingDiary || !diaryContent.trim()}
                      className="w-full py-3 bg-primary/20 text-primary hover:bg-primary/30 font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {savingDiary ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Save className="w-5 h-5" />
                      )}
                      Save to Mood Diary
                    </button>
                  </div>
                ) : (
                  <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 text-center animate-fadeIn">
                    <p className="text-green-500 font-medium mb-2">✨ Diary entry saved to your cosmic record</p>
                    <button 
                      onClick={goToDiary}
                      className="text-sm text-primary hover:underline"
                    >
                      View all entries
                    </button>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={goBack}
                    className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-white font-bold rounded-xl hover:bg-secondary transition-all"
                  >
                    <RefreshCw className="w-5 h-5" />
                    Draw Again
                  </button>
                  <button
                    onClick={goToDiary}
                    className="flex items-center justify-center gap-2 px-8 py-3 bg-card border border-border text-foreground font-medium rounded-xl hover:bg-muted transition-all"
                  >
                    <BookOpen className="w-5 h-5" />
                    View Diary
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Result not found.</p>
            <button onClick={goBack} className="text-primary hover:underline mt-4">Go Back</button>
          </div>
        )}
      </div>
    </AppLayout>
  )
}

export default TarotResult
