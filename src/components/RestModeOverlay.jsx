import React, { useState, useEffect } from 'react'
import { Coffee } from 'lucide-react'

export default function RestModeOverlay({ onComplete }) {
  const [timeLeft, setTimeLeft] = useState(5 * 60) // 5 minutes

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval)
          onComplete()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [onComplete])

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="absolute inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center pointer-events-auto">
      <Coffee className="text-neon-blue w-24 h-24 mb-8 animate-pulse" />
      <h1 className="text-5xl font-black tracking-widest text-white text-glow mb-4">REST MODE INITIATED</h1>
      <p className="text-gray-400 text-xl tracking-widest mb-12">STEP AWAY FROM THE KEYBOARD</p>
      
      <div className="text-9xl font-mono font-bold text-neon-blue text-glow">
        {formatTime(timeLeft)}
      </div>

      <div className="mt-16 text-xs text-gray-600 tracking-widest animate-pulse">
        INPUTS LOCKED UNTIL TIMER EXPIRES
      </div>
    </div>
  )
}
