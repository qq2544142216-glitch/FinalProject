import React, { useState, useEffect, useCallback } from 'react'
import { communityService, type Post } from '@/services/tarot'
import { toast } from '@/lib/toast'
import { Users, Send, Heart, Loader2 } from 'lucide-react'
import AppLayout from '@/components/AppLayout'

const CommunityIndex: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [newPost, setNewPost] = useState('')

  const loadPosts = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const res = await communityService.getPosts(p, 10)
      if (p === 1) {
        setPosts(res.list)
      } else {
        setPosts(prev => [...prev, ...res.list])
      }
      setHasMore(posts.length + res.list.length < res.total)
    } catch (e) {
      toast.error('Failed to load posts')
    } finally {
      setLoading(false)
    }
  }, [posts.length])

  useEffect(() => {
    loadPosts(1)
  }, [])

  const publishPost = async () => {
    if (!newPost.trim()) return

    setPublishing(true)
    try {
      const post = await communityService.createPost(newPost)
      setPosts(prev => [post, ...prev])
      setNewPost('')
      toast.success('Published successfully')
    } catch (e) {
      toast.error('Failed to publish')
    } finally {
      setPublishing(false)
    }
  }

  const likePost = async (id: number) => {
    try {
      const res = await communityService.likePost(id)
      setPosts(prev => prev.map(p => p.id === id ? { ...p, likeCount: res.likeCount } : p))
    } catch (e) {
      toast.error('Failed to like')
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleLoadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    loadPosts(nextPage)
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif text-primary mb-2">Anonymous Community</h1>
          <p className="text-muted-foreground">Share your tarot stories and connect with others</p>
        </div>

        {/* Publish box */}
        <div className="bg-card/50 border border-border rounded-xl p-4 mb-8">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold flex-shrink-0">
              ?
            </div>
            <div className="flex-1">
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Share your tarot experience..."
                className="w-full bg-muted border border-border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                rows={3}
              ></textarea>
              <div className="flex justify-end mt-3">
                <button
                  onClick={publishPost}
                  disabled={publishing || !newPost.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition-colors disabled:opacity-50"
                >
                  {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Publish
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Posts list */}
        {loading && posts.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 bg-card/50 border border-border rounded-xl">
            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No posts yet</p>
            <p className="text-sm text-muted-foreground mt-2">Be the first to share!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map(post => (
              <div
                key={post.id}
                className="bg-card/50 border border-border rounded-xl p-4"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-medium">
                    ?
                  </div>
                  <span className="text-sm text-muted-foreground">Anonymous</span>
                  <span className="text-xs text-muted-foreground">&middot;</span>
                  <span className="text-xs text-muted-foreground">{formatDate(post.createdAt)}</span>
                </div>
                <p className="text-foreground mb-4 whitespace-pre-wrap">{post.content}</p>
                <button
                  onClick={() => likePost(post.id)}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Heart className={`w-4 h-4 ${post.likeCount > 0 ? 'fill-current text-red-500' : ''}`} />
                  {post.likeCount || 0}
                </button>
              </div>
            ))}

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

export default CommunityIndex
