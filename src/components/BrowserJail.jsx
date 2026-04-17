import React, { useRef, useEffect, useState } from 'react'
import { Shield, X, RefreshCw } from 'lucide-react'

export default function BrowserJail({ session, onClose }) {
  const webviewRef = useRef(null)
  const [isLoading, setIsLoading] = useState(true)

  // Determine URL based on session data
  const getUrl = () => {
    const query = encodeURIComponent(session.searchQuery)
    if (session.platform.toLowerCase().includes('youtube')) {
      return `https://www.youtube.com/results?search_query=${query}`
    }
    return `https://duckduckgo.com/?q=${query}`
  }

  useEffect(() => {
    const webview = webviewRef.current
    if (!webview) return

    const handleDomReady = () => {
      setIsLoading(false)
      
      // Inject CSS based on platform to hide distractions
      if (session.platform.toLowerCase().includes('youtube')) {
        const css = `
          /* Hide Sidebar */
          tp-yt-app-drawer, #guide { display: none !important; }
          /* Hide Related Videos */
          #related { display: none !important; }
          /* Hide Comments */
          #comments { display: none !important; }
          /* Hide Shorts */
          ytd-rich-shelf-renderer { display: none !important; }
          /* Adjust margin for sidebar removal */
          ytd-app[guide-persistent-and-visible] ytd-page-manager.ytd-app { margin-left: 0 !important; }
        `
        webview.insertCSS(css)
      }
    }

    const handleDidStartLoading = () => setIsLoading(true)
    const handleDidStopLoading = () => setIsLoading(false)

    webview.addEventListener('dom-ready', handleDomReady)
    webview.addEventListener('did-start-loading', handleDidStartLoading)
    webview.addEventListener('did-stop-loading', handleDidStopLoading)

    return () => {
      webview.removeEventListener('dom-ready', handleDomReady)
      webview.removeEventListener('did-start-loading', handleDidStartLoading)
      webview.removeEventListener('did-stop-loading', handleDidStopLoading)
    }
  }, [session.platform])

  return (
    <div className="absolute inset-0 bg-black z-50 flex flex-col">
      {/* Jail Header */}
      <div className="h-12 bg-gray-900 border-b border-neon-red flex items-center justify-between px-4">
        <div className="flex items-center gap-3 text-neon-red">
          <Shield size={18} />
          <span className="font-mono text-sm tracking-widest font-bold">RESTRICTED BROWSER ENVIRONMENT</span>
        </div>
        
        <div className="flex items-center gap-4">
          {isLoading && <RefreshCw size={16} className="text-gray-400 animate-spin" />}
          <button 
            onClick={onClose}
            className="px-4 py-1 bg-red-900/50 hover:bg-red-600 text-white text-xs font-bold tracking-widest rounded transition-colors flex items-center gap-2"
          >
            <X size={14} /> TERMINATE SESSION
          </button>
        </div>
      </div>

      {/* Webview */}
      <div className="flex-1 relative bg-white">
        <webview
          ref={webviewRef}
          src={getUrl()}
          className="w-full h-full"
          allowpopups="false"
        />
      </div>
    </div>
  )
}
