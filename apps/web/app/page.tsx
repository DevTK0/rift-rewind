"use client"

import { useState, useEffect } from "react"
import { Menu } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { AskHeimer } from "@/components/ask-heimer"
import {
    ResizablePanelGroup,
    ResizablePanel,
    ResizableHandle,
} from "@workspace/ui/components/resizable"
import { useMutation, useQuery } from "convex/react"
import { api } from "@workspace/database/convex/_generated/api"

export default function HomePage() {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const placeTurret = useMutation(api.mutations.placeTurret)
    const userState = useQuery(api.queries.getUserState)

    // Sync with Convex state on mount to handle refreshes
    useEffect(() => {
        if (userState?.placedTurret && !sidebarOpen) {
            // Turret is placed in DB but sidebar is closed locally - reset it
            placeTurret({ placed: false })
        }
    }, [userState, sidebarOpen, placeTurret])

    const handleSidebarToggle = (open: boolean) => {
        setSidebarOpen(open)
        placeTurret({ placed: open })
    }

    return (
        <div className="relative h-screen w-screen overflow-hidden">
            <ResizablePanelGroup direction="horizontal" autoSaveId="heimer-chat-layout">
                <ResizablePanel defaultSize={sidebarOpen ? 50 : 100} minSize={30}>
                    <div className="relative w-full h-full">
                        <iframe
                            src="/main"
                            className="w-full h-full"
                            title="Main Content"
                        />
                    </div>
                </ResizablePanel>
                {sidebarOpen && (
                    <>
                        <ResizableHandle withHandle />
                        <ResizablePanel defaultSize={50} minSize={30} collapsible>
                            <AskHeimer isOpen={sidebarOpen} onClose={() => handleSidebarToggle(false)} />
                        </ResizablePanel>
                    </>
                )}
            </ResizablePanelGroup>

            {/* Floating button */}
            {!sidebarOpen && (
                <Button
                    onClick={() => handleSidebarToggle(true)}
                    size="icon"
                    className="fixed bottom-8 right-8 z-50 h-14 w-14 rounded-full shadow-lg"
                >
                    <Menu className="h-6 w-6" />
                </Button>
            )}
        </div>
    )
}
