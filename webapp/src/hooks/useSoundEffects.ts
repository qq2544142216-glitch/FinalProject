import { useState, useCallback } from 'react'

// Audio context singleton
let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

export type SoundEffect = 'shuffle' | 'flip' | 'draw' | 'glow' | 'success' | 'whoosh'

// Web Audio API sound synthesis
function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
  try {
    const ctx = getAudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(frequency, ctx.currentTime)

    gain.gain.setValueAtTime(0, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
  } catch {
    // Audio not supported or blocked by browser
  }
}

function playNoise(duration: number, volume = 0.05) {
  try {
    const ctx = getAudioContext()
    const bufferSize = ctx.sampleRate * duration
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.setValueAtTime(3000, ctx.currentTime)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    source.start(ctx.currentTime)
  } catch {
    // Audio not supported
  }
}

const soundMap: Record<SoundEffect, () => void> = {
  shuffle() {
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        playNoise(0.08, 0.03 + Math.random() * 0.02)
        playTone(800 + Math.random() * 400, 0.06, 'triangle', 0.05)
      }, i * 60)
    }
  },

  flip() {
    playNoise(0.12, 0.06)
    playTone(600, 0.08, 'sine', 0.08)
    setTimeout(() => playTone(900, 0.06, 'sine', 0.05), 40)
  },

  draw() {
    playNoise(0.15, 0.04)
    playTone(440, 0.1, 'triangle', 0.06)
    setTimeout(() => playTone(660, 0.08, 'triangle', 0.04), 50)
  },

  glow() {
    playTone(523, 0.3, 'sine', 0.04)
    setTimeout(() => playTone(659, 0.25, 'sine', 0.03), 80)
    setTimeout(() => playTone(784, 0.3, 'sine', 0.04), 160)
  },

  success() {
    playTone(523, 0.4, 'sine', 0.06)
    setTimeout(() => playTone(659, 0.35, 'sine', 0.05), 100)
    setTimeout(() => playTone(784, 0.35, 'sine', 0.05), 200)
    setTimeout(() => playTone(1047, 0.5, 'sine', 0.04), 300)
  },

  whoosh() {
    playNoise(0.2, 0.08)
    const ctx = getAudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1200, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.15)
    gain.gain.setValueAtTime(0.04, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.2)
  },
}

export function useSoundEffects() {
  const [enabled, setEnabled] = useState(true)

  const play = useCallback((effect: SoundEffect) => {
    if (!enabled) return
    soundMap[effect]()
  }, [enabled])

  const toggle = useCallback(() => {
    setEnabled(prev => !prev)
  }, [])

  return { enabled, play, toggle }
}
