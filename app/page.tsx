'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, Loader2 } from 'lucide-react'

interface Message {
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  metadata?: {
    confidence?: number
    sources?: string[]
    follow_up_suggestions?: string[]
  }
}

interface AgentResponse {
  response: string
  confidence?: number
  sources?: string[]
  metadata?: {
    conversation_turn?: number
    topics_covered?: string[]
    follow_up_suggestions?: string[]
  }
}

const AGENT_ID = '68fd6a3ba39d463331e03840'
const CHATBOT_NAME = 'Resume Assistant'
const PROFILE_IMAGE = 'https://api.dicebear.com/7.x/avataaars/svg?seed=resumebot'

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    // Add user message
    const userMessage: Message = {
      type: 'user',
      content: input,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agent_id: AGENT_ID,
          session_id: `session-${Date.now()}`,
        }),
      })

      const data = await response.json()

      if (data.success && data.response) {
        const parsedResponse: AgentResponse = data.response
        const agentMessage: Message = {
          type: 'agent',
          content: parsedResponse.response || 'Unable to process your request.',
          timestamp: new Date(),
          metadata: {
            confidence: parsedResponse.confidence,
            sources: parsedResponse.sources,
            follow_up_suggestions: parsedResponse.metadata?.follow_up_suggestions,
          },
        }
        setMessages(prev => [...prev, agentMessage])
      } else {
        const errorMessage: Message = {
          type: 'agent',
          content: 'Sorry, I encountered an error processing your request. Please try again.',
          timestamp: new Date(),
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } catch (error) {
      const errorMessage: Message = {
        type: 'agent',
        content: 'Connection error. Please check your internet and try again.',
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errorMessage])
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <img
            src={PROFILE_IMAGE}
            alt={CHATBOT_NAME}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{CHATBOT_NAME}</h1>
            <p className="text-xs text-gray-500">Ask me about skills, experience, and projects</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <img
                src={PROFILE_IMAGE}
                alt={CHATBOT_NAME}
                className="w-16 h-16 rounded-full mb-4 object-cover"
              />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome to {CHATBOT_NAME}</h2>
              <p className="text-gray-600 max-w-sm">
                Ask me anything about skills, experience, education, or projects. I'll provide insights from the resume with confidence scores.
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.type === 'agent' && (
                  <img
                    src={PROFILE_IMAGE}
                    alt={CHATBOT_NAME}
                    className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  />
                )}
                <div
                  className={`max-w-sm lg:max-w-md px-4 py-3 rounded-lg ${
                    msg.type === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white text-gray-900 border border-gray-200 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  {msg.type === 'agent' && msg.metadata && (
                    <div className="mt-3 space-y-2 text-xs">
                      {msg.metadata.confidence !== undefined && (
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600">Confidence:</span>
                          <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                            <div
                              className="bg-blue-600 h-1.5 rounded-full"
                              style={{
                                width: `${(msg.metadata.confidence ?? 0) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-gray-600">
                            {((msg.metadata.confidence ?? 0) * 100).toFixed(0)}%
                          </span>
                        </div>
                      )}
                      {msg.metadata.sources && msg.metadata.sources.length > 0 && (
                        <div className="text-gray-600">
                          Sources: {msg.metadata.sources.join(', ')}
                        </div>
                      )}
                      {msg.metadata.follow_up_suggestions && msg.metadata.follow_up_suggestions.length > 0 && (
                        <div className="text-gray-600">
                          Follow-up: {msg.metadata.follow_up_suggestions[0]}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex gap-3 justify-start">
              <img
                src={PROFILE_IMAGE}
                alt={CHATBOT_NAME}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              <div className="bg-white text-gray-900 border border-gray-200 px-4 py-3 rounded-lg rounded-bl-none shadow-sm">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm text-gray-600">Processing...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-4 py-4 shadow-lg">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about skills, experience, projects..."
            disabled={loading}
            className="flex-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
