import React from 'react'
import { ShieldX, AlertTriangle } from 'lucide-react'

export default function LockdownHUD({ config }) {
  return (
    <div className="w-full h-full bg-black/95 flex flex-col items-center justify-center p-20 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,0,0,0.1)_0%,_transparent_70%)] animate-pulse" />
      
      <div className="relative z-10 text-center space-y-8 max-w-2xl">
        <div className="inline-block p-4 rounded-full bg-red-600/20 border-2 border-red-500 animate-bounce">
          <ShieldX size={64} className="text-red-500" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-6xl font-black text-white tracking-tighter">DISTRACTION DETECTED</h2>
          <div className="h-1 w-full bg-red-600 shadow-[0_0_10px_rgba(255,0,0,1)]" />
        </div>

        <p className="text-2xl text-gray-400 font-bold uppercase tracking-widest">
          Access Denied: <span className="text-white">{config?.targetApp?.toUpperCase() || 'MASTER APP'}</span> REQUIRED
        </p>

        <div className="grid grid-cols-2 gap-6 pt-10">
          <div className="p-6 bg-red-950/20 border border-red-900/50 rounded flex flex-col items-center">
            <span className="text-xs text-red-500 font-bold tracking-widest mb-2 uppercase">Current Mission</span>
            <span className="text-white text-lg font-bold">{config?.goal || 'STAY FOCUSED'}</span>
          </div>
          <div className="p-6 bg-red-950/20 border border-red-900/50 rounded flex flex-col items-center">
            <span className="text-xs text-red-500 font-bold tracking-widest mb-2 uppercase">Status</span>
            <span className="text-red-500 text-lg font-bold flex items-center gap-2">
               <AlertTriangle size={18} /> LOCKED OUT
            </span>
          </div>
        </div>

        <div className="pt-10 text-red-600 font-mono text-sm animate-pulse">
          // RETURN TO YOUR ASSIGNED WORKSPACE TO RESUME ACCESS
        </div>
      </div>
    </div>
  )
}
