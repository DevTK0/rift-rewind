"use client"

import { useState } from "react"
import { X, Send } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"

interface Message {
  id: string
  text: string
  sender: "user" | "heimer"
  timestamp: Date
}

interface AskHeimerProps {
  isOpen: boolean
  onClose: () => void
}

export function AskHeimer({ isOpen, onClose }: AskHeimerProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState("")

  if (!isOpen) return null

  const handleSendMessage = () => {
    if (!inputValue.trim()) return

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages([...messages, newMessage])
    setInputValue("")

    // Simulate Heimer response
    setTimeout(() => {
      const heimerResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm Heimer, and I'm here to help! (This is a placeholder response)",
        sender: "heimer",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, heimerResponse])
    }, 500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="absolute top-0 right-0 w-1/2 h-full bg-sidebar border-l border-white/20 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/20">
        <h2 className="text-lg font-semibold">Ask Heimer</h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Messages container - grows to fill space */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-end">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.sender === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                <p className="text-sm">{message.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Input area - fixed at bottom */}
      <div className="p-6 border-t border-white/20">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask Heimer anything..."
            className="flex-1"
          />
          <Button onClick={handleSendMessage} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
