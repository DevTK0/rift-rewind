"use client";

import { useState, useEffect } from "react";
import { useStore } from "@tanstack/react-store";
import { LoadingScreen } from "@/components/loading-screen";
import { playerStore } from "@/lib/store";
import { OverviewSection } from "@/components/stats/overview-section";
import { FarmingSection } from "@/components/stats/farming-section";
import { StatsSync } from "@/components/stats-sync";

export default function Page() {
    const [isLoading, setIsLoading] = useState(true);
    const [loadingKey, setLoadingKey] = useState(0);
    const playerA = useStore(playerStore, (state) => state.playerA);
    const playerB = useStore(playerStore, (state) => state.playerB);

    useEffect(() => {
        // Trigger loading animation when players change
        setIsLoading(true);
        setLoadingKey((prev) => prev + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [playerA, playerB]);

    return (
        <>
            <StatsSync />
            {isLoading && (
                <LoadingScreen
                    key={loadingKey}
                    onComplete={() => setIsLoading(false)}
                    playerA={playerA?.riotIdGameName ?? null}
                    playerB={playerB?.riotIdGameName ?? null}
                />
            )}
            <div className="bg-black">
                <OverviewSection playerA={playerA} playerB={playerB} />
                <FarmingSection />
            </div>
        </>
    );
}
