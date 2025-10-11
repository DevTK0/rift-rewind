"use client";

import { useEffect, useState } from "react";
import { useStore } from "@tanstack/react-store";
import { statsStore, setSelectedRow } from "@/lib/stats-store";
import { playerStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { AnimateNumber } from "motion-plus/react";
import { cn } from "@workspace/ui/lib/utils";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@workspace/ui/components/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table";
import {
    Tooltip,
    TooltipTrigger,
    TooltipContent,
} from "@workspace/ui/components/tooltip";
import { Sprite } from "@/components/sprite";

interface StatRow {
    label: string;
    statKey: string;
}

// Granular component that only subscribes to a single stat value
const StatCell = ({
    statKey,
    player,
}: {
    statKey: string;
    player: "A" | "B";
}) => {
    const value = useStore(
        statsStore,
        (state) => (state[`${statKey}_player${player}`] as number) ?? 0
    );
    const otherPlayer = player === "A" ? "B" : "A";
    const otherValue = useStore(
        statsStore,
        (state) => (state[`${statKey}_player${otherPlayer}`] as number) ?? 0
    );
    const isBold = value > otherValue;
    const colorClass = isBold ? (player === "A" ? "text-red-500" : "text-blue-500") : "";

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <span className={cn(
                    "w-24 text-center p-2 block cursor-help",
                    isBold && "font-bold",
                    colorClass
                )}>
                    <AnimateNumber format={{ notation: "compact" }}>
                        {value}
                    </AnimateNumber>
                </span>
            </TooltipTrigger>
            <TooltipContent>
                <p>{value.toFixed(2)}</p>
            </TooltipContent>
        </Tooltip>
    );
};

// Separate component for scroll handling - doesn't affect stats rendering
const ScrollHandler = () => {
    const scrollToSection = useStore(
        statsStore,
        (state) => state.scrollToSection
    );
    const lastUpdated = useStore(statsStore, (state) => state.lastUpdated);

    useEffect(() => {
        if (scrollToSection) {
            const element = document.getElementById(scrollToSection);
            if (element) {
                element.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        }
    }, [scrollToSection, lastUpdated]);

    return null;
};

// Individual row component that subscribes to highlights for just this row
const StatRow = ({
    stat,
    section,
}: {
    stat: StatRow;
    section: string;
}) => {
    const highlightedRows = useStore(
        statsStore,
        (state) => state.highlightedRows
    );

    const selectedRow = useStore(
        statsStore,
        (state) => state.selectedRow
    );

    const turretPlaced = useStore(
        playerStore,
        (state) => state.turretPlaced
    );

    const isSelected = selectedRow?.section === section && selectedRow?.label === stat.label;

    const handleSelect = () => {
        if (!turretPlaced) return;

        if (isSelected) {
            setSelectedRow(null);
        } else {
            setSelectedRow({ section, label: stat.label });
        }
    };

    const isHighlighted = highlightedRows.some(
        (row) => row.section === section && row.rowLabel === stat.label
    );

    const spriteIndex = highlightedRows.findIndex(
        (row) => row.section === section && row.rowLabel === stat.label
    );
    const spriteDelay = spriteIndex >= 0 ? spriteIndex * 300 : 0;

    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (isHighlighted) {
            const timer = setTimeout(() => {
                setIsVisible(true);
            }, spriteDelay);
            return () => clearTimeout(timer);
        } else {
            setIsVisible(false);
        }
    }, [isHighlighted, spriteDelay]);

    return (
        <TableRow key={stat.label} asChild>
            <motion.tr
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                data-slot="table-row"
                data-section={section}
                data-label={stat.label}
                className={cn(
                    "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
                    isHighlighted && isVisible
                        ? "bg-primary/10 transition-all duration-300"
                        : ""
                )}
            >
                <TableCell className="w-12 p-0" colSpan={4}>
                    <div className="relative">
                        <button
                            data-cursor-magnetic
                            onClick={handleSelect}
                            className="w-full grid grid-cols-[48px_1fr_96px_96px] text-left transition-all duration-200 relative"
                        >
                            <span className="w-12 p-2">
                                {isHighlighted && <Sprite size={24} delay={spriteDelay} />}
                            </span>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span className="font-medium p-2 truncate overflow-hidden min-w-0 cursor-help">
                                        {stat.label}
                                    </span>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{stat.label}</p>
                                </TooltipContent>
                            </Tooltip>
                            <StatCell statKey={stat.statKey} player="A" />
                            <StatCell statKey={stat.statKey} player="B" />
                        </button>
                        {isSelected && (
                            <svg
                                className="absolute inset-0 pointer-events-none w-full h-full"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <rect
                                    x="0"
                                    y="0"
                                    width="100%"
                                    height="100%"
                                    fill="none"
                                    stroke="lab(54.1736% 13.3369 -74.6839)"
                                    strokeWidth="2"
                                    strokeDasharray="10 5"
                                    className="animate-border-dash"
                                />
                            </svg>
                        )}
                    </div>
                </TableCell>
            </motion.tr>
        </TableRow>
    );
};

export function FarmingSection() {
    const StatsCard = ({
        title,
        stats,
        section,
    }: {
        title: string;
        stats: StatRow[];
        section: string;
    }) => {
        return (
            <Card id={section}>
                <CardHeader>
                    <CardTitle className="text-xl font-semibold">
                        {title}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12"></TableHead>
                                <TableHead></TableHead>
                                <TableHead className="w-24 text-center text-red-500">
                                    Red
                                </TableHead>
                                <TableHead className="w-24 text-center text-blue-500">
                                    Blue
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <AnimatePresence>
                                {stats.map((stat) => (
                                    <StatRow
                                        key={stat.label}
                                        stat={stat}
                                        section={section}
                                    />
                                ))}
                            </AnimatePresence>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        );
    };

    const farmingStats: StatRow[] = [
        { label: "Total Minions Killed", statKey: "totalMinionsKilled" },
        { label: "Neutral Minions Killed", statKey: "neutralMinionsKilled" },
        {
            label: "Lane Minions First 10 Minutes",
            statKey: "c_laneMinionsFirst10Minutes",
        },
        {
            label: "Max CS Advantage On Lane Opponent",
            statKey: "c_maxCsAdvantageOnLaneOpponent",
        },
        {
            label: "Twenty Minions In 3 Seconds Count",
            statKey: "c_twentyMinionsIn3SecondsCount",
        },
    ];

    const jungleStats: StatRow[] = [
        {
            label: "Total Enemy Jungle Minions Killed",
            statKey: "totalEnemyJungleMinionsKilled",
        },
        {
            label: "Total Ally Jungle Minions Killed",
            statKey: "totalAllyJungleMinionsKilled",
        },
        {
            label: "Allied Jungle Monster Kills",
            statKey: "c_alliedJungleMonsterKills",
        },
        {
            label: "Enemy Jungle Monster Kills",
            statKey: "c_enemyJungleMonsterKills",
        },
    ];

    const goldStats: StatRow[] = [
        { label: "Gold Earned", statKey: "goldEarned" },
        { label: "Gold Spent", statKey: "goldSpent" },
        { label: "Gold Per Minute", statKey: "c_goldPerMinute" },
        { label: "Bounty Gold", statKey: "c_bountyGold" },
        { label: "Bounty Level", statKey: "bountyLevel" },
    ];

    const itemStats: StatRow[] = [
        { label: "Items Purchased", statKey: "itemsPurchased" },
        { label: "Consumables Purchased", statKey: "consumablesPurchased" },
    ];

    return (
        <>
            <ScrollHandler />
            <section className="min-h-screen flex flex-col p-8 pt-32">
                <h1 className="text-5xl font-bold text-white mb-8 text-left">
                    Economy
                </h1>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <StatsCard
                        title="Farming"
                        stats={farmingStats}
                        section="farming"
                    />
                    <StatsCard
                        title="Jungle"
                        stats={jungleStats}
                        section="jungle"
                    />
                    <StatsCard title="Gold" stats={goldStats} section="gold" />
                    <StatsCard
                        title="Items"
                        stats={itemStats}
                        section="items"
                    />
                </div>
            </section>
        </>
    );
}
