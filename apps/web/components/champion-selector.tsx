"use client"

import * as React from "react"
import { useStore } from "@tanstack/react-store"
import { Check } from "lucide-react"
import { useMutation } from "convex/react"
import { api } from "@workspace/database/convex/_generated/api"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@workspace/ui/components/popover"
import { cn } from "@workspace/ui/lib/utils"
import { playerStore, setViewMode, setSelectedRole, setSelectedChampion } from "@/lib/store"

const ROLES = ["TOP", "JUNGLE", "MID", "ADC", "SUPPORT"]

const LOL_CHAMPIONS = [
    { id: 103, label: "Ahri" },
    { id: 84, label: "Akali" },
    { id: 22, label: "Ashe" },
    { id: 268, label: "Azir" },
    { id: 79, label: "Gragas" },
    { id: 7, label: "LeBlanc" },
    { id: 56, label: "Nocturne" },
    { id: 61, label: "Orianna" },
    { id: 134, label: "Syndra" },
    { id: 157, label: "Yasuo" },
    { id: 238, label: "Zed" },
]

export function ChampionSelector() {
    const viewMode = useStore(playerStore, (state) => state.viewMode)
    const selectedRole = useStore(playerStore, (state) => state.selectedRole)
    const selectedChampion = useStore(playerStore, (state) => state.selectedChampion)
    const [open, setOpen] = React.useState(false)
    const updateUserState = useMutation(api.mutations.updateUserState)

    const getDisplayLabel = () => {
        if (viewMode === "overall") return "Overall"
        if (viewMode === "byRole") return selectedRole || "Select Role"
        if (viewMode === "byChampion") {
            return selectedChampion || "Select Champion"
        }
        return "Overall"
    }

    return (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60]">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button className="cursor-pointer transition-opacity hover:opacity-80">
                        <Avatar className="w-20 h-20 border-2 border-white/40 bg-black">
                            <AvatarFallback className="bg-gradient-to-br from-purple-900 to-blue-900 text-white text-xl font-bold">
                                {getDisplayLabel()[0]}
                            </AvatarFallback>
                        </Avatar>
                    </button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] max-h-[600px] overflow-y-auto p-4">
                    <div className="space-y-6">
                        {/* Overall Section */}
                        <div>
                            <h3 className="text-sm font-semibold text-white/60 mb-3 uppercase tracking-wider">Overall</h3>
                            <div className="flex justify-center">
                                <button
                                    onClick={() => {
                                        updateUserState({
                                            highlightedRows: [],
                                            scrollToSection: undefined,
                                        })
                                        setViewMode("overall")
                                        setOpen(false)
                                    }}
                                    className="relative group"
                                >
                                    <Avatar className={cn(
                                        "w-16 h-16 border-2 transition-all",
                                        viewMode === "overall"
                                            ? "border-white scale-110"
                                            : "border-white/40 group-hover:border-white/60 group-hover:scale-105"
                                    )}>
                                        <AvatarFallback className="bg-gradient-to-br from-slate-900/50 to-slate-700/50 text-white text-xl font-bold">
                                            ALL
                                        </AvatarFallback>
                                    </Avatar>
                                    {viewMode === "overall" && (
                                        <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5">
                                            <Check className="w-3 h-3 text-black" />
                                        </div>
                                    )}
                                    <div className="text-xs text-white text-center mt-1">Overall</div>
                                </button>
                            </div>
                        </div>

                        {/* By Role Section */}
                        <div>
                            <h3 className="text-sm font-semibold text-white/60 mb-3 uppercase tracking-wider">By Role</h3>
                            <div className="grid grid-cols-5 gap-2">
                                {ROLES.map((role) => (
                                    <button
                                        key={role}
                                        onClick={() => {
                                            updateUserState({
                                                highlightedRows: [],
                                                scrollToSection: undefined,
                                            })
                                            setSelectedRole(role)
                                            setOpen(false)
                                        }}
                                        className="relative group"
                                    >
                                        <Avatar className={cn(
                                            "w-16 h-16 border-2 transition-all",
                                            selectedRole === role && viewMode === "byRole"
                                                ? "border-white scale-110"
                                                : "border-white/40 group-hover:border-white/60 group-hover:scale-105"
                                        )}>
                                            <AvatarFallback className="bg-gradient-to-br from-blue-900/50 to-blue-700/50 text-white text-xs font-bold">
                                                {role === "JUNGLE" ? "JG" : role.slice(0, 3)}
                                            </AvatarFallback>
                                        </Avatar>
                                        {selectedRole === role && viewMode === "byRole" && (
                                            <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5">
                                                <Check className="w-3 h-3 text-black" />
                                            </div>
                                        )}
                                        <div className="text-xs text-white text-center mt-1 truncate">
                                            {role}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* By Champion Section */}
                        <div>
                            <h3 className="text-sm font-semibold text-white/60 mb-3 uppercase tracking-wider">By Champion</h3>
                            <div className="grid grid-cols-4 gap-3">
                                {LOL_CHAMPIONS.map((champ) => (
                                    <button
                                        key={champ.id}
                                        onClick={() => {
                                            updateUserState({
                                                highlightedRows: [],
                                                scrollToSection: undefined,
                                            })
                                            setSelectedChampion(champ.label)
                                            setOpen(false)
                                        }}
                                        className="relative group"
                                    >
                                        <Avatar className={cn(
                                            "w-16 h-16 border-2 transition-all",
                                            selectedChampion === champ.label && viewMode === "byChampion"
                                                ? "border-white scale-110"
                                                : "border-white/40 group-hover:border-white/60 group-hover:scale-105"
                                        )}>
                                            <AvatarFallback className="bg-gradient-to-br from-purple-900/50 to-blue-900/50 text-white text-xl font-bold">
                                                {champ.label[0]}
                                            </AvatarFallback>
                                        </Avatar>
                                        {selectedChampion === champ.label && viewMode === "byChampion" && (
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
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}
