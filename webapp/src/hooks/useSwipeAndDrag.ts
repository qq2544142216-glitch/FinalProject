import { useState, useCallback, useEffect, RefObject } from 'react'

export interface SwipeCallbacks {
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
}

export interface DragState {
  isDragging: boolean
  startX: number
  startY: number
  deltaX: number
  deltaY: number
  currentX: number
  currentY: number
}

const SWIPE_THRESHOLD = 50

export function useSwipeAndDrag(elementRef: RefObject<HTMLElement | null>, callbacks: SwipeCallbacks = {}) {
  const [drag, setDrag] = useState<DragState>({
    isDragging: false,
    startX: 0,
    startY: 0,
    deltaX: 0,
    deltaY: 0,
    currentX: 0,
    currentY: 0,
  })

  const onPointerDown = useCallback((e: PointerEvent) => {
    const el = elementRef.current
    if (!el) return

    el.setPointerCapture(e.pointerId)
    setDrag({
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      deltaX: 0,
      deltaY: 0,
      currentX: e.clientX,
      currentY: e.clientY,
    })
  }, [elementRef])

  const onPointerMove = useCallback((e: PointerEvent) => {
    setDrag(prev => {
      if (!prev.isDragging) return prev
      return {
        ...prev,
        deltaX: e.clientX - prev.startX,
        deltaY: e.clientY - prev.startY,
        currentX: e.clientX,
        currentY: e.clientY,
      }
    })
  }, [])

  const onPointerUp = useCallback((e: PointerEvent) => {
    setDrag(prev => {
      if (!prev.isDragging) return prev

      const { deltaX, deltaY } = prev
      const absX = Math.abs(deltaX)
      const absY = Math.abs(deltaY)

      if (absX > SWIPE_THRESHOLD && absX > absY) {
        if (deltaX > 0) callbacks.onSwipeRight?.()
        else callbacks.onSwipeLeft?.()
      } else if (absY > SWIPE_THRESHOLD && absY > absX) {
        if (deltaY > 0) callbacks.onSwipeDown?.()
        else callbacks.onSwipeUp?.()
      }

      return {
        ...prev,
        isDragging: false,
        deltaX: 0,
        deltaY: 0,
      }
    })
  }, [callbacks])

  useEffect(() => {
    const el = elementRef.current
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
  }, [elementRef, onPointerDown, onPointerMove, onPointerUp])

  return { drag }
}
