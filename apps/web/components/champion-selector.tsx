"use client"

import * as React from "react"
import { useStore } from "@tanstack/react-store"
import { Check } from "lucide-react"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@workspace/ui/components/popover"
import { cn } from "@workspace/ui/lib/utils"
import { playerStore, setChampion } from "@/lib/store"

const LOL_CHAMPIONS = [
    { value: "ahri", label: "Ahri" },
    { value: "yasuo", label: "Yasuo" },
    { value: "zed", label: "Zed" },
    { value: "leblanc", label: "LeBlanc" },
    { value: "azir", label: "Azir" },
    { value: "orianna", label: "Orianna" },
    { value: "syndra", label: "Syndra" },
    { value: "akali", label: "Akali" },
]

export function ChampionSelector() {
    const champion = useStore(playerStore, (state) => state.champion)
    const [open, setOpen] = React.useState(false)

    return (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60]">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button className="cursor-pointer transition-opacity hover:opacity-80">
                        <Avatar className="w-20 h-20 border-2 border-white/40 bg-black">
                            <AvatarFallback className="bg-gradient-to-br from-purple-900 to-blue-900 text-white text-3xl font-bold">
                                {champion[0]}
                            </AvatarFallback>
                        </Avatar>
                    </button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-4">
                    <div className="grid grid-cols-4 gap-3">
                        {LOL_CHAMPIONS.map((champ) => (
                            <button
                                key={champ.value}
                                onClick={() => {
                                    setChampion(champ.label)
                                    setOpen(false)
                                }}
                                className="relative group"
                            >
                                <Avatar className={cn(
                                    "w-16 h-16 border-2 transition-all",
                                    champion === champ.label
                                        ? "border-white scale-110"
                                        : "border-white/40 group-hover:border-white/60 group-hover:scale-105"
                                )}>
                                    <AvatarFallback className="bg-gradient-to-br from-purple-900/50 to-blue-900/50 text-white text-xl font-bold">
                                        {champ.label[0]}
                                    </AvatarFallback>
                                </Avatar>
                                {champion === champ.label && (
                                    <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5">
                                        <Check className="w-3 h-3 text-black" />
                                    </div>
                                )}
                                <div className="text-xs text-white text-center mt-1 truncate">
                                    {champ.label}
                                </div>
                            </button>
                        ))}
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}
