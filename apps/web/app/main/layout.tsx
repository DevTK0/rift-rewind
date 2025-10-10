"use client";

import { PlayerSelector } from "@/components/player-selector";
import { ChampionSelector } from "@/components/champion-selector";
import { ThemeToggle } from "@/components/theme-toggle";
import { CursorTracker } from "@/components/cursor-tracker";
import { useQuery } from "convex/react";
import { api } from "@workspace/database/convex/_generated/api";

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const userState = useQuery(api.queries.getUserState);
    const turretPlaced = userState?.placedTurret ?? false;

    return (
        <div className="relative">
            <ThemeToggle />
            <PlayerSelector />
            <ChampionSelector />
            {turretPlaced && <CursorTracker />}
            {children}
        </div>
    );
}
