"use client"

import { useState } from "react"
import { X, Send } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useMutation } from "convex/react"
import { api } from "@workspace/database/convex/_generated/api"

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

const PRESETS = [
  {
    message: "Show me farming stats",
    scrollTo: "farming",
    highlights: [
      { section: "farming", rowLabel: "Total Minions Killed" },
      { section: "farming", rowLabel: "Lane Minions First 10 Minutes" },
      { section: "gold", rowLabel: "Gold Per Minute" },
    ],
  },
  {
    message: "Highlight jungle control",
    scrollTo: "jungle",
    highlights: [
      { section: "jungle", rowLabel: "Total Enemy Jungle Minions Killed" },
      { section: "jungle", rowLabel: "Enemy Jungle Monster Kills" },
      { section: "farming", rowLabel: "Neutral Minions Killed" },
    ],
  },
  {
    message: "Show economy overview",
    scrollTo: "gold",
    highlights: [
      { section: "gold", rowLabel: "Gold Earned" },
      { section: "gold", rowLabel: "Bounty Gold" },
      { section: "items", rowLabel: "Items Purchased" },
    ],
  },
  {
    message: "Clear highlights",
    scrollTo: undefined,
    highlights: [],
  },
];

export function AskHeimer({ isOpen, onClose }: AskHeimerProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState("")
  const updateUserState = useMutation(api.mutations.updateUserState)

  if (!isOpen) return null

  const handlePresetClick = (preset: typeof PRESETS[0]) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      text: preset.message,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);

    setTimeout(() => {
      // First scroll to section, then add highlights after scroll completes
      updateUserState({
        highlightedRows: [],
        scrollToSection: preset.scrollTo,
      });

      setTimeout(() => {
        updateUserState({
          highlightedRows: preset.highlights,
          scrollToSection: preset.scrollTo,
        });

        const heimerResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: `I've highlighted the key metrics for you!`,
          sender: "heimer",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, heimerResponse]);
      }, 800);
    }, 500);
  };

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
    <div className="w-full h-full bg-sidebar border-l border-white/20 flex flex-col">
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

      {/* Recommendations - above input */}
      <div className="px-6 pb-2">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Button
              key={preset.message}
              onClick={() => handlePresetClick(preset)}
              variant="outline"
              size="sm"
            >
              {preset.message}
            </Button>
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
