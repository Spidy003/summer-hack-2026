import React, { useState } from 'react'
import { ShieldAlert, Crosshair, Clock, TerminalSquare, CheckCircle2 } from 'lucide-react'

const AVAILABLE_APPS = [
  { id: 'vscode', name: 'VS CODE', icon: '💻' },
  { id: 'word', name: 'MS WORD', icon: '📝' },
  { id: 'ppt', name: 'POWERPOINT', icon: '📊' },
  { id: 'excel', name: 'EXCEL', icon: '📈' },
  { id: 'notepad', name: 'NOTEPAD', icon: '📒' },
  { id: 'calculator', name: 'CALCULATOR', icon: '🧮' },
  { id: 'git', name: 'GIT BASH', icon: '🐙' },
  { id: 'snippingtool', name: 'SNIPPING TOOL', icon: '✂️' }
]

export default function SetupDashboard({ onInitiate }) {
  const [goal, setGoal] = useState('')
  const [allowedApps, setAllowedApps] = useState(['vscode'])
  const [primaryApp, setPrimaryApp] = useState('vscode')
  const [duration, setDuration] = useState('60')
  const [strictMode, setStrictMode] = useState(true)

  const toggleApp = (id) => {
    setAllowedApps(prev => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev
        const filtered = prev.filter(a => a !== id)
        if (primaryApp === id) setPrimaryApp(filtered[0])
        return filtered
      }
      return [...prev, id]
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onInitiate({ 
      goal, 
      allowedApps,
      primaryApp,
      duration: parseInt(duration, 10), 
      strictMode 
    })
  }

  return (
    <div className="glass-panel p-10 max-w-xl w-full max-h-[90vh] overflow-y-auto flex flex-col items-center animate-in fade-in zoom-in duration-500 custom-scrollbar">
      <div className="text-center mb-8">
        <ShieldAlert className="w-16 h-16 mx-auto mb-4 text-neon-red drop-shadow-[0_0_15px_rgba(255,42,42,0.8)] animate-pulse" />
        <h1 className="text-4xl font-black tracking-widest text-white text-glow mb-2">FOCUS OS</h1>
        <p className="text-gray-400 text-sm tracking-widest">GHOST WARDEN v2.0</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-6">
        <div className="space-y-2">
          <label className="text-xs text-gray-400 tracking-wider flex items-center gap-2">
            <Crosshair size={14} className="text-neon-purple" /> MISSION OBJECTIVE
          </label>
          <input
            type="text"
            required
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="What are we focusing on?"
            className="w-full bg-black/50 border border-gray-700 rounded p-3 text-white focus:outline-none focus:border-neon-purple focus:glow-purple transition-all"
          />
        </div>

        <div className="space-y-3">
          <label className="text-xs text-gray-400 tracking-wider flex items-center gap-2">
            <TerminalSquare size={14} className="text-neon-blue" /> ALLOWED APPLICATIONS
          </label>
          <div className="grid grid-cols-2 gap-2">
            {AVAILABLE_APPS.map(app => (
              <button
                key={app.id}
                type="button"
                onClick={() => toggleApp(app.id)}
                className={`p-3 border rounded text-sm flex items-center justify-between transition-all ${
                  allowedApps.includes(app.id) 
                    ? 'border-neon-blue bg-blue-900/20 text-white' 
                    : 'border-gray-700 bg-black/30 text-gray-500'
                }`}
              >
                <span>{app.icon} {app.name}</span>
                {allowedApps.includes(app.id) && <CheckCircle2 size={14} className="text-neon-blue" />}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-gray-400 tracking-wider flex items-center gap-2">
              <ShieldAlert size={14} className="text-neon-purple" /> PRIMARY APP
            </label>
            <select
              value={primaryApp}
              onChange={(e) => setPrimaryApp(e.target.value)}
              className="w-full bg-black/50 border border-gray-700 rounded p-3 text-white focus:outline-none focus:border-neon-purple transition-all"
            >
              {allowedApps.map(id => (
                <option key={id} value={id}>
                  {AVAILABLE_APPS.find(a => a.id === id)?.name}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-gray-500 italic mt-1">* Closing this triggers warden immediately</p>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs text-gray-400 tracking-wider flex items-center gap-2">
              <Clock size={14} className="text-neon-red" /> DURATION
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full bg-black/50 border border-gray-700 rounded p-3 text-white focus:outline-none focus:border-neon-red transition-all"
            >
              <option value="1">1 MIN (TEST)</option>
              <option value="30">30 MINS</option>
              <option value="60">60 MINS</option>
              <option value="120">120 MINS</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-red-950/20 border border-red-900/30 rounded">
          <div>
            <div className="text-sm font-bold text-red-500">STRICT LOCKDOWN</div>
            <div className="text-xs text-gray-500">Enable Ghost Jail & Key Blocking</div>
          </div>
          <button
            type="button"
            onClick={() => setStrictMode(!strictMode)}
            className={`w-12 h-6 rounded-full flex items-center transition-colors ${strictMode ? 'bg-neon-red glow-red' : 'bg-gray-800'}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full mx-1 transition-transform ${strictMode ? 'translate-x-6' : ''}`} />
          </button>
        </div>

        <button
          type="submit"
          className="w-full py-4 mt-4 bg-red-600/20 border border-red-500 text-red-500 font-bold tracking-widest rounded hover:bg-red-600 hover:text-white transition-all glow-red relative overflow-hidden group"
        >
          <span className="relative z-10">INITIATE LOCKDOWN</span>
          <div className="absolute inset-0 bg-red-600 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left z-0"></div>
        </button>
      </form>
      
      <div className="mt-8 text-xs text-gray-600 text-center">
        Emergency Exit: <span className="text-gray-400">Ctrl + Shift + X</span>
      </div>
    </div>
  )
}
