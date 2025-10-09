"use client"

import { useState } from "react"
import { Menu } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { AskHeimer } from "@/components/ask-heimer"

export default function HomePage() {
    const [sidebarOpen, setSidebarOpen] = useState(false)

    return (
        <div className="relative h-screen w-screen overflow-hidden">
            {/* Main content iframe */}
            <div
                className={`h-full transition-all duration-300 ${
                    sidebarOpen ? "w-1/2" : "w-full"
                }`}
            >
                <iframe
                    src="/main"
                    className="w-full h-full"
                    title="Main Content"
                />
            </div>

            {/* Sidebar */}
            <AskHeimer isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            {/* Floating button */}
            {!sidebarOpen && (
                <Button
                    onClick={() => setSidebarOpen(true)}
                    size="icon"
                    className="fixed bottom-8 right-8 z-50 h-14 w-14 rounded-full shadow-lg"
                >
                    <Menu className="h-6 w-6" />
                </Button>
            )}
        </div>
    )
}
