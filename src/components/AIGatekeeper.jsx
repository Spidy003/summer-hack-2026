import React, { useState, useRef, useEffect } from 'react'
import { Terminal, X, Loader2 } from 'lucide-react'
import { GoogleGenerativeAI } from '@google/generative-ai'

export default function AIGatekeeper({ onClose, onApproved }) {
  const [input, setInput] = useState('')
  const [logs, setLogs] = useState([{ type: 'system', text: 'AI GATEKEEPER INITIALIZED. STATE YOUR REQUEST.' }])
  const [isProcessing, setIsProcessing] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || isProcessing) return

    const userText = input
    setInput('')
    setLogs(prev => [...prev, { type: 'user', text: `> ${userText}` }])
    setIsProcessing(true)

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY
      let responseJson

      if (apiKey) {
        const genAI = new GoogleGenerativeAI(apiKey)
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

        const prompt = `You are a ruthless productivity warden for 'Focus OS'. The user is in a strict lockdown mode meant for working. They are requesting access to the web.
Request: "${userText}"
Decide if this is allowed based on strict productivity rules. Entertainment, social media, and unrelated topics must be denied.
Return STRICTLY valid JSON with the following schema:
{ "allowed": boolean, "platform": string, "search_query": string, "reason": string }

If allowed, extract the best platform (e.g., 'youtube', 'github', 'stackoverflow') and a search query.`

        const result = await model.generateContent(prompt)
        const textResponse = result.response.text()

        // Extract JSON block if surrounded by markdown
        const match = textResponse.match(/```json\n([\s\S]*?)\n```/) || textResponse.match(/{[\s\S]*}/)
        responseJson = JSON.parse(match ? match[0].replace(/```json/g, '').replace(/```/g, '') : textResponse)
      } else {
        // Mock if no API key
        await new Promise(r => setTimeout(r, 1500))
        const isDistraction = /netflix|instagram|youtube/i.test(userText) && !/code|python|tutorial/i.test(userText)
        responseJson = {
          allowed: !isDistraction,
          platform: isDistraction ? '' : 'youtube',
          search_query: isDistraction ? '' : userText,
          reason: isDistraction ? "DENIED. THIS IS ENTERTAINMENT." : "APPROVED FOR PRODUCTIVITY."
        }
      }

      setLogs(prev => [...prev, { type: 'system', text: `WARDEN: ${responseJson.reason}` }])

      if (responseJson.allowed) {
        setTimeout(() => {
          onApproved({ platform: responseJson.platform, searchQuery: responseJson.search_query })
        }, 1500)
      }

    } catch (err) {
      console.error(err)
      setLogs(prev => [...prev, { type: 'error', text: 'ERR: FAILED TO CONSULT AI CORE. ACCESS DENIED BY DEFAULT.' }])
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="glass-panel w-[600px] border-neon-purple shadow-[0_0_30px_rgba(157,0,255,0.2)] flex flex-col overflow-hidden">
      <div className="bg-black/80 p-3 border-b border-purple-900/50 flex justify-between items-center">
        <div className="flex items-center gap-2 text-neon-purple font-mono text-sm tracking-widest">
          <Terminal size={16} /> GATEKEEPER TERMINAL
        </div>
        <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
          <X size={16} />
        </button>
      </div>

      <div className="h-64 p-4 font-mono text-sm overflow-y-auto flex flex-col gap-2">
        {logs.map((log, i) => (
          <div key={i} className={`${log.type === 'system' ? 'text-neon-purple' :
              log.type === 'error' ? 'text-neon-red font-bold' : 'text-gray-300'
            }`}>
            {log.text}
          </div>
        ))}
        {isProcessing && (
          <div className="text-neon-purple flex items-center gap-2">
            <Loader2 size={14} className="animate-spin" /> ANALYZING INTENT...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-purple-900/50 p-2 flex bg-black/50">
        <span className="text-neon-purple p-2">{">"}</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isProcessing}
          autoFocus
          className="flex-1 bg-transparent text-white font-mono focus:outline-none p-2"
          placeholder="State your reason for web access..."
        />
      </form>
    </div>
  )
}
