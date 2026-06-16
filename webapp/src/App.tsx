import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useAuth } from '@/hooks/useAuth'

// Lazy load pages
const Login = React.lazy(() => import('@/pages/Login'))
const Register = React.lazy(() => import('@/pages/Register'))
const Tarot = React.lazy(() => import('@/pages/tarot/Index'))
const TarotResult = React.lazy(() => import('@/pages/tarot/Result'))
const Diary = React.lazy(() => import('@/pages/diary/Index'))
const DiaryDetail = React.lazy(() => import('@/pages/diary/Detail'))
const Community = React.lazy(() => import('@/pages/community/Index'))
const Subscription = React.lazy(() => import('@/pages/subscription/Index'))

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isLoggedIn } = useAuth()
  
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

const GuestRoute = ({ children }: { children: React.ReactNode }) => {
  const { isLoggedIn } = useAuth()

  if (isLoggedIn) {
    return <Navigate to="/tarot" replace />
  }
  return <>{children}</>
}

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen bg-background text-foreground">
        <React.Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
          <Routes>
            <Route path="/" element={<Navigate to="/tarot" replace />} />
            
            <Route path="/login" element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            } />
            
            <Route path="/register" element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            } />

            <Route path="/tarot" element={
              <ProtectedRoute>
                <Tarot />
              </ProtectedRoute>
            } />

            <Route path="/tarot/result/:id" element={
              <ProtectedRoute>
                <TarotResult />
              </ProtectedRoute>
            } />

            <Route path="/diary" element={
              <ProtectedRoute>
                <Diary />
              </ProtectedRoute>
            } />

            <Route path="/diary/:id" element={
              <ProtectedRoute>
                <DiaryDetail />
              </ProtectedRoute>
            } />

            <Route path="/community" element={
              <ProtectedRoute>
                <Community />
              </ProtectedRoute>
            } />

            <Route path="/subscription" element={
              <ProtectedRoute>
                <Subscription />
              </ProtectedRoute>
            } />
          </Routes>
        </React.Suspense>
        
        <Toaster 
          position="top-center"
          toastOptions={{
            className: 'group toast bg-card border-border text-foreground',
          }}
        />
      </div>
    </Router>
  )
}

export default App
