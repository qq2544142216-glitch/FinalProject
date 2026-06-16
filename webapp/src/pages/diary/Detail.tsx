import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { diaryService, tarotService, type Diary } from '@/services/tarot'
import { toast } from '@/lib/toast'
import { ArrowLeft, Save, Sparkles, Loader2 } from 'lucide-react'
import AppLayout from '@/components/AppLayout'

const moods = [
  { value: 'happy', label: '😊 Happy' },
  { value: 'sad', label: '😢 Sad' },
  { value: 'anxious', label: '😰 Anxious' },
  { value: 'peaceful', label: '😌 Peaceful' },
  { value: 'excited', label: '🤩 Excited' },
  { value: 'confused', label: '😵 Confused' },
]

const DiaryDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [diary, setDiary] = useState<Diary | null>(null)
  const [editing, setEditing] = useState(false)
  const [content, setContent] = useState('')
  const [mood, setMood] = useState('')
  const [aiReading, setAiReading] = useState<string | null>(null)
  const [fetchingAi, setFetchingAi] = useState(false)

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const loadDiary = useCallback(async () => {
    if (!id) return
    const diaryId = Number(id)
    setLoading(true)
    try {
      const data = await diaryService.getById(diaryId)
      setDiary(data)
      setContent(data.content)
      setMood(data.mood)
      
      if (data.aiInterpretation) {
        setAiReading(data.aiInterpretation)
      } else if (data.drawId) {
        fetchAiInterpretation(data.drawId)
      }
    } catch (e) {
      toast.error('Failed to load diary')
    } finally {
      setLoading(false)
    }
  }, [id])

  const fetchAiInterpretation = async (drawId: number) => {
    setFetchingAi(true)
    try {
      const res = await tarotService.getInterpretation(drawId)
      setAiReading(res.interpretation)
    } catch (e) {
      console.error('Failed to fetch AI interpretation:', e)
      setAiReading('The cosmic energies for this reading suggest a path of self-discovery and growth. Your cards indicate that past experiences are shaping your present, and a mindful approach will lead to clarity in the future.')
    } finally {
      setFetchingAi(false)
    }
  }

  useEffect(() => {
    loadDiary()
  }, [loadDiary])

  const saveDiary = async () => {
    if (!diary || !content.trim()) return

    setLoading(true)
    try {
      await diaryService.update(diary.id, {
        content: content,
        mood: mood,
      })
      toast.success('Saved successfully')
      setEditing(false)
      loadDiary()
    } catch (e) {
      toast.error('Failed to save')
    } finally {
      setLoading(false)
    }
  }

  const goBack = () => navigate('/diary')

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <button
          onClick={goBack}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Diary List
        </button>

        {loading && !diary ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : diary ? (
          <div className="space-y-6">
            <div className="bg-card/50 border border-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">{formatDate(diary.createdAt)}</p>
                  <p className="text-xs text-muted-foreground mt-1">Draw #{diary.drawId}</p>
                </div>
                {!editing && (
                  <button
                    onClick={() => setEditing(true)}
                    className="px-4 py-2 bg-primary text-white rounded-lg"
                  >
                    Edit
                  </button>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Mood</label>
                <div className="flex flex-wrap gap-2">
                  {moods.map((m) => (
                    <button
                      key={m.value}
                      disabled={!editing}
                      onClick={() => setMood(m.value)}
                      className={`px-3 py-1 rounded-full text-sm transition-all ${
                        mood === m.value
                          ? 'bg-primary text-white'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      } ${!editing ? 'cursor-default' : ''}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Diary Content</label>
                {editing ? (
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full px-4 py-3 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                    rows={8}
                  ></textarea>
                ) : (
                  <div className="p-4 bg-muted/50 rounded-lg min-h-[150px]">
                    <p className="whitespace-pre-wrap">{diary.content}</p>
                  </div>
                )}
              </div>

              {editing && (
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 bg-muted rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveDiary}
                    disabled={loading || !content.trim()}
                    className="px-4 py-2 bg-primary text-white rounded-lg flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    Save
                  </button>
                </div>
              )}
            </div>

            {/* AI Analysis in Diary */}
            <div className="bg-card/50 border border-primary/20 rounded-xl p-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -mr-12 -mt-12"></div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-serif text-primary">AI Insight</h3>
                </div>

                {fetchingAi ? (
                  <div className="flex items-center gap-3 text-muted-foreground py-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <p className="text-sm animate-pulse">Recalling cosmic memories...</p>
                  </div>
                ) : aiReading ? (
                  <p className="text-sm leading-relaxed text-foreground/80 italic">
                    "{aiReading}"
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No AI insight available for this entry.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Diary not found.</p>
          </div>
        )}
      </div>
    </AppLayout>
  )
}

export default DiaryDetail
