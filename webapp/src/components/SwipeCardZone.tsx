import React, { useState, useRef, useEffect, useCallback } from 'react'

interface SwipeCardZoneProps {
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
  onTap?: () => void
  children: React.ReactNode
}

const THRESHOLD = 60

const SwipeCardZone: React.FC<SwipeCardZoneProps> = ({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  onTap,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [startY, setStartY] = useState(0)
  const [deltaX, setDeltaX] = useState(0)
  const [deltaY, setDeltaY] = useState(0)
  
  const [cardRotation, setCardRotation] = useState(0)
  const [cardTranslateX, setCardTranslateX] = useState(0)
  const [cardTranslateY, setCardTranslateY] = useState(0)

  const onPointerDown = useCallback((e: PointerEvent) => {
    const el = containerRef.current
    if (!el) return

    el.setPointerCapture(e.pointerId)
    setIsDragging(true)
    setStartX(e.clientX)
    setStartY(e.clientY)
    setDeltaX(0)
    setDeltaY(0)
  }, [])

  const onPointerMove = useCallback((e: PointerEvent) => {
    if (!isDragging) return

    const dx = e.clientX - startX
    const dy = e.clientY - startY
    setDeltaX(dx)
    setDeltaY(dy)
    
    setCardTranslateX(dx * 0.6)
    setCardTranslateY(dy * 0.3)
    setCardRotation(dx * 0.08)
  }, [isDragging, startX, startY])

  const onPointerUp = useCallback(() => {
    if (!isDragging) return
    setIsDragging(false)

    const absX = Math.abs(deltaX)
    const absY = Math.abs(deltaY)

    if (absX < 10 && absY < 10) {
      onTap?.()
    } else if (absX > THRESHOLD && absX > absY) {
      if (deltaX > 0) onSwipeRight?.()
      else onSwipeLeft?.()
    } else if (absY > THRESHOLD && absY > absX) {
      if (deltaY > 0) onSwipeDown?.()
      else onSwipeUp?.()
    }

    // Reset with spring feel
    setDeltaX(0)
    setDeltaY(0)
    
    // Reset visual with CSS transition
    setTimeout(() => {
      setCardRotation(0)
      setCardTranslateX(0)
      setCardTranslateY(0)
    }, 10)
  }, [isDragging, deltaX, deltaY, onTap, onSwipeRight, onSwipeLeft, onSwipeDown, onSwipeUp])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointercancel', onPointerUp)

    return () => {
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('pointercancel', onPointerUp)
    }
  }, [onPointerDown, onPointerMove, onPointerUp])

  return (
    <div
      ref={containerRef}
      className="relative touch-none select-none cursor-grab active:cursor-grabbing"
      style={{ minHeight: '200px' }}
    >
      <div
        className={`w-40 h-56 mx-auto transition-transform duration-300 ease-out ${
          isDragging ? 'duration-100' : ''
        }`}
        style={{
          transform: `translateX(${cardTranslateX}px) translateY(${cardTranslateY}px) rotate(${cardRotation}deg)`,
        }}
      >
        {children}
      </div>

      {/* Swipe hint arrows */}
      <div className="flex justify-center gap-8 mt-4 text-muted-foreground/40 text-sm">
        <span>&larr; Cut</span>
        <span>Shuffle &rarr;</span>
      </div>
    </div>
  )
}

export default SwipeCardZone
