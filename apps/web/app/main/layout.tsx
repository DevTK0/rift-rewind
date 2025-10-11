"use client";

import { PlayerSelector } from "@/components/player-selector";
import { ChampionSelector } from "@/components/champion-selector";
import { ThemeToggle } from "@/components/theme-toggle";
import { Turret } from "@/components/turret";
import { MagneticCursor } from "@/components/magnetic-cursor";
import { MissileTracker } from "@/components/missile-tracker";
import { LaserBeam } from "@/components/laser-beam";
import { useQuery } from "convex/react";
import { api } from "@workspace/database/convex/_generated/api";
import { setTurretPlaced } from "@/lib/store";
import { useEffect } from "react";

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const userState = useQuery(api.queries.getUserState);
    const turretPlaced = userState?.placedTurret ?? false;

    useEffect(() => {
        setTurretPlaced(turretPlaced);
    }, [turretPlaced]);

    return (
        <div className="relative">
            <ThemeToggle />
            <PlayerSelector />
            <ChampionSelector />
            {turretPlaced && <Turret />}
            {turretPlaced && <MagneticCursor />}
            {turretPlaced && <MissileTracker />}
            {turretPlaced && <LaserBeam />}
            {children}
        </div>
    );
}
