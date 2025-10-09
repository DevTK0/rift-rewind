"use client"

import * as React from "react"
import { useStore } from "@tanstack/react-store"
import { Check, ChevronsUpDown } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@workspace/ui/components/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@workspace/ui/components/popover"
import { cn } from "@workspace/ui/lib/utils"
import { playerStore, setPlayerA, setPlayerB, setChampion } from "@/lib/store"

const LOL_PLAYERS = [
    { value: "faker", label: "Faker" },
    { value: "chovy", label: "Chovy" },
    { value: "showmaker", label: "Showmaker" },
    { value: "deft", label: "Deft" },
    { value: "keria", label: "Keria" },
    { value: "zeus", label: "Zeus" },
    { value: "gumayusi", label: "Gumayusi" },
    { value: "ruler", label: "Ruler" },
]

export function PlayerSelector() {
    const playerA = useStore(playerStore, (state) => state.playerA)
    const playerB = useStore(playerStore, (state) => state.playerB)
    const [openA, setOpenA] = React.useState(false)
    const [openB, setOpenB] = React.useState(false)

    return (
        <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 border-b border-white/20 bg-black overflow-visible">
            {/* Player A Selector */}
            <Popover open={openA} onOpenChange={setOpenA}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openA}
                        className="w-[200px] justify-between border-2 border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white hover:border-white/60"
                    >
                        {playerA}
                        <ChevronsUpDown className="opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                    <Command>
                        <CommandInput placeholder="Search player..." className="h-9" />
                        <CommandList>
                            <CommandEmpty>No player found.</CommandEmpty>
                            <CommandGroup>
                                {LOL_PLAYERS.map((player) => (
                                    <CommandItem
                                        key={player.value}
                                        value={player.value}
                                        onSelect={() => {
                                            setPlayerA(player.label)
                                            setOpenA(false)
                                        }}
                                    >
                                        {player.label}
                                        <Check
                                            className={cn(
                                                "ml-auto",
                                                playerA === player.label ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            {/* Spacer for center alignment */}
            <div className="w-[200px]" />

            {/* Player B Selector */}
            <Popover open={openB} onOpenChange={setOpenB}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openB}
                        className="w-[200px] justify-between border-2 border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white hover:border-white/60"
                    >
                        {playerB}
                        <ChevronsUpDown className="opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0">
                    <Command>
                        <CommandInput placeholder="Search player..." className="h-9" />
                        <CommandList>
                            <CommandEmpty>No player found.</CommandEmpty>
                            <CommandGroup>
                                {LOL_PLAYERS.map((player) => (
                                    <CommandItem
                                        key={player.value}
                                        value={player.value}
                                        onSelect={() => {
                                            setPlayerB(player.label)
                                            setOpenB(false)
                                        }}
                                    >
                                        {player.label}
                                        <Check
                                            className={cn(
                                                "ml-auto",
                                                playerB === player.label ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    )
}
