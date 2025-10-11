"use client";

import * as React from "react";
import { useStore } from "@tanstack/react-store";
import { Check, ChevronsUpDown, Globe } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@workspace/database/convex/_generated/api";
import { Button } from "@workspace/ui/components/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@workspace/ui/components/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@workspace/ui/components/popover";
import { cn } from "@workspace/ui/lib/utils";
import { playerStore, setPlayerA, setPlayerB } from "@/lib/store";

const REGIONS = [
    { value: "americas", label: "Americas" },
    { value: "europe", label: "Europe" },
    { value: "asia", label: "Asia" },
] as const;

export function PlayerSelector() {
    const playerA = useStore(playerStore, (state) => state.playerA);
    const playerB = useStore(playerStore, (state) => state.playerB);
    const [openA, setOpenA] = React.useState(false);
    const [openB, setOpenB] = React.useState(false);
    const [openRegionA, setOpenRegionA] = React.useState(false);
    const [openRegionB, setOpenRegionB] = React.useState(false);
    const [searchA, setSearchA] = React.useState("");
    const [searchB, setSearchB] = React.useState("");
    const [regionA, setRegionA] = React.useState<string>("americas");
    const [regionB, setRegionB] = React.useState<string>("americas");

    const searchResultsA = useQuery(api.queries.searchPlayers, {
        searchTerm: searchA,
    });
    const searchResultsB = useQuery(api.queries.searchPlayers, {
        searchTerm: searchB,
    });

    return (
        <div className="fixed top-[44px] left-0 right-0 z-50 flex items-center justify-between px-8 py-6  overflow-visible  bg-linear-170 from-red-600  from-49% via-violet-600  via-50% to-51% to-blue-700">
            {/* Player A Selector */}
            <div className="flex items-center gap-2">
                <Popover open={openRegionA} onOpenChange={setOpenRegionA}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 border-2 border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white hover:border-white/60"
                        >
                            <Globe className="h-3.5 w-3.5" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[150px] p-0">
                        <Command>
                            <CommandList>
                                <CommandGroup>
                                    {REGIONS.map((region) => (
                                        <CommandItem
                                            key={region.value}
                                            value={region.value}
                                            onSelect={() => {
                                                setRegionA(region.value);
                                                setOpenRegionA(false);
                                            }}
                                        >
                                            {region.label}
                                            <Check
                                                className={cn(
                                                    "ml-auto",
                                                    regionA === region.value
                                                        ? "opacity-100"
                                                        : "opacity-0"
                                                )}
                                            />
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
                <Popover open={openA} onOpenChange={setOpenA}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            role="input"
                            aria-expanded={openA}
                            className="w-[200px] justify-between border-2 border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white hover:border-white/60"
                        >
                            {playerA
                                ? `${playerA.riotIdGameName}#${playerA.riotIdTagline}`
                                : "Select player..."}
                            <ChevronsUpDown className="opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[200px] p-0">
                        <Command shouldFilter={false}>
                            <CommandInput
                                placeholder="Search player..."
                                className="h-9"
                                value={searchA}
                                onValueChange={setSearchA}
                            />
                            <CommandList>
                                <CommandEmpty>No player found.</CommandEmpty>
                                <CommandGroup>
                                    {searchResultsA?.map((player) => (
                                        <CommandItem
                                            key={player._id}
                                            value={player.puuid}
                                            onSelect={() => {
                                                setPlayerA(player);
                                                setOpenA(false);
                                            }}
                                        >
                                            {player.riotIdGameName}#
                                            {player.riotIdTagline}
                                            <Check
                                                className={cn(
                                                    "ml-auto",
                                                    playerA?.puuid ===
                                                        player.puuid
                                                        ? "opacity-100"
                                                        : "opacity-0"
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

            {/* Spacer for center alignment */}
            <div className="w-[200px]" />

            {/* Player B Selector */}
            <div className="flex items-center gap-2">
                <Popover open={openB} onOpenChange={setOpenB}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openB}
                            className="w-[200px] justify-between border-2 border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white hover:border-white/60"
                        >
                            {playerB
                                ? `${playerB.riotIdGameName}#${playerB.riotIdTagline}`
                                : "Select player..."}
                            <ChevronsUpDown className="opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[200px] p-0">
                        <Command shouldFilter={false}>
                            <CommandInput
                                placeholder="Search player..."
                                className="h-9"
                                value={searchB}
                                onValueChange={setSearchB}
                            />
                            <CommandList>
                                <CommandEmpty>No player found.</CommandEmpty>
                                <CommandGroup>
                                    {searchResultsB?.map((player) => (
                                        <CommandItem
                                            key={player._id}
                                            value={player.puuid}
                                            onSelect={() => {
                                                setPlayerB(player);
                                                setOpenB(false);
                                            }}
                                        >
                                            {player.riotIdGameName}#
                                            {player.riotIdTagline}
                                            <Check
                                                className={cn(
                                                    "ml-auto",
                                                    playerB?.puuid ===
                                                        player.puuid
                                                        ? "opacity-100"
                                                        : "opacity-0"
                                                )}
                                            />
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
                <Popover open={openRegionB} onOpenChange={setOpenRegionB}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 border-2 border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white hover:border-white/60"
                        >
                            <Globe className="h-3.5 w-3.5" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[150px] p-0">
                        <Command>
                            <CommandList>
                                <CommandGroup>
                                    {REGIONS.map((region) => (
                                        <CommandItem
                                            key={region.value}
                                            value={region.value}
                                            onSelect={() => {
                                                setRegionB(region.value);
                                                setOpenRegionB(false);
                                            }}
                                        >
                                            {region.label}
                                            <Check
                                                className={cn(
                                                    "ml-auto",
                                                    regionB === region.value
                                                        ? "opacity-100"
                                                        : "opacity-0"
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
        </div>
    );
}
