import React, { useState, useEffect } from 'react'
import SetupDashboard from './components/SetupDashboard'
import LockdownHUD from './components/LockdownHUD'
import RestModeOverlay from './components/RestModeOverlay'

export default function App() {
  const [isLocked, setIsLocked] = useState(false)
  const [config, setConfig] = useState(null)
  const [isResting, setIsResting] = useState(false)
  const [violationData, setViolationData] = useState(null)

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onTriggerBreak(() => {
        setIsResting(true)
      })

      window.electronAPI.onViolation((data) => {
        setViolationData(data)
      })
    }
  }, [])

  const handleInitiate = (lockdownConfig) => {
    setConfig(lockdownConfig)
    setIsLocked(true)
    if (window.electronAPI) {
      window.electronAPI.initiateLockdown(lockdownConfig)
    }
  }

  const handleEndRest = () => {
    setIsResting(false)
    if (window.electronAPI) {
      window.electronAPI.endBreak()
    }
  }

  const returnToWork = () => {
    setViolationData(null)
    window.location.reload()
  }

  return (
    <div className="w-screen h-screen flex items-center justify-center relative bg-black">
      {!isLocked ? (
        <SetupDashboard onInitiate={handleInitiate} />
      ) : (
        <LockdownHUD config={config} />
      )}
      
      {isResting && <RestModeOverlay onComplete={handleEndRest} />}

      {violationData && (
        <div className="fixed inset-0 z-[9999] bg-black text-white flex flex-col justify-center items-center font-sans p-10 text-center">
          <h1 className="text-6xl font-black mb-6 text-red-600 animate-pulse drop-shadow-[0_0_20px_rgba(220,38,38,0.5)]">
            ⚠️ DISTRACTION DETECTED
          </h1>
          <p className="text-2xl text-gray-400 mb-10 tracking-widest">
            YOU ATTEMPTED TO ACCESS: <span className="text-white font-mono bg-red-900/30 px-4 py-1 rounded border border-red-500/50">{violationData.app}</span>
          </p>
          <button 
            onClick={returnToWork} 
            className="bg-white text-black font-black px-12 py-5 rounded-full text-xl hover:scale-110 transition-transform active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.3)]"
          >
            RETURN TO MISSION
          </button>
          <div className="mt-12 text-gray-600 text-xs tracking-[0.3em]">
            SYSTEM LOCK ACTIVE • NO ESCAPE POSSIBLE
          </div>
        </div>
      )}
    </div>
  )
}
