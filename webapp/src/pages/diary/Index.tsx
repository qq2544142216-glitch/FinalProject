import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { diaryService, type Diary } from '@/services/tarot'
import { toast } from '@/lib/toast'
import { BookOpen, Plus, ChevronRight, Trash2 } from 'lucide-react'
import AppLayout from '@/components/AppLayout'

const moods = [
  { value: 'happy', label: '😊 Happy', color: 'bg-green-500' },
  { value: 'sad', label: '😢 Sad', color: 'bg-blue-500' },
  { value: 'anxious', label: '😰 Anxious', color: 'bg-yellow-500' },
  { value: 'peaceful', label: '😌 Peaceful', color: 'bg-purple-500' },
  { value: 'excited', label: '🤩 Excited', color: 'bg-red-500' },
  { value: 'confused', label: '😵 Confused', color: 'bg-gray-500' },
]

const DiaryIndex: React.FC = () => {
  const navigate = useNavigate()
  const [diaries, setDiaries] = useState<Diary[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  const getMoodInfo = (mood: string) => {
    return moods.find(m => m.value === mood) || moods[0]
  }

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

  const loadDiaries = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const res = await diaryService.getList(p, 10)
      if (p === 1) {
        setDiaries(res.list)
      } else {
        setDiaries(prev => [...prev, ...res.list])
      }
      setHasMore(diaries.length + res.list.length < res.total)
    } catch (e) {
      toast.error('Failed to load diaries')
    } finally {
      setLoading(false)
    }
  }, [diaries.length])

  useEffect(() => {
    loadDiaries(1)
  }, [])

  const deleteDiary = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation()
    if (!window.confirm('Are you sure you want to delete this diary?')) return
    try {
      await diaryService.delete(id)
      setDiaries(prev => prev.filter(d => d.id !== id))
      toast.success('Deleted successfully')
    } catch (e) {
      toast.error('Failed to delete')
    }
  }

  const goToDetail = (id: number) => {
    navigate(`/diary/${id}`)
  }

  const handleLoadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    loadDiaries(nextPage)
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif text-primary mb-2">Mood Diary</h1>
            <p className="text-muted-foreground">Record your feelings after each reading</p>
          </div>
        </div>

        {!loading && diaries.length === 0 ? (
          <div className="text-center py-12 bg-card/50 border border-border rounded-xl">
            <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">No diaries yet</p>
            <Link
              to="/tarot"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg"
            >
              <Plus className="w-5 h-5" />
              Start a reading and record your mood
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {diaries.map(diary => {
              const moodInfo = getMoodInfo(diary.mood)
              return (
                <div
                  key={diary.id}
                  className="bg-card/50 border border-border rounded-xl p-4 hover:bg-card transition-colors cursor-pointer group"
                  onClick={() => goToDetail(diary.id)}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0 ${moodInfo.color}`}
                    >
                      {moodInfo.label.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">{formatDate(diary.createdAt)}</span>
                        <button
                          onClick={(e) => deleteDiary(e, diary.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-muted rounded transition-all"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </div>
                      <p className="text-sm line-clamp-2">{diary.content}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs px-2 py-0.5 bg-muted rounded-full">
                          Draw #{diary.drawId}
                        </span>
                        <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}

            {hasMore && (
              <div className="text-center py-4">
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="px-6 py-2 bg-muted rounded-lg hover:bg-muted/80 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  )
}

export default DiaryIndex
