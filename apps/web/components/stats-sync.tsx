"use client";

import { useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@workspace/database/convex/_generated/api";
import { useStore } from "@tanstack/react-store";
import { playerStore } from "@/lib/store";
import { setPlayerStats, setUserState } from "@/lib/stats-store";

// Component responsible for syncing Convex data to the stats store
export function StatsSync() {
    const playerA = useStore(playerStore, (state) => state.playerA);
    const playerB = useStore(playerStore, (state) => state.playerB);
    const viewMode = useStore(playerStore, (state) => state.viewMode);
    const selectedRole = useStore(playerStore, (state) => state.selectedRole);
    const selectedChampion = useStore(playerStore, (state) => state.selectedChampion);

    // Query player stats (overall + byRole)
    const statsA = useQuery(
        api.queries.getPlayerStatsByPuuid,
        playerA ? { puuid: playerA.puuid } : "skip"
    );
    const statsB = useQuery(
        api.queries.getPlayerStatsByPuuid,
        playerB ? { puuid: playerB.puuid } : "skip"
    );

    // Query champion stats separately when in byChampion mode
    const championStatsA = useQuery(
        api.queries.getChampionStats,
        playerA && viewMode === "byChampion" && selectedChampion
            ? { puuid: playerA.puuid, championId: selectedChampion }
            : "skip"
    );
    const championStatsB = useQuery(
        api.queries.getChampionStats,
        playerB && viewMode === "byChampion" && selectedChampion
            ? { puuid: playerB.puuid, championId: selectedChampion }
            : "skip"
    );

    // Query user state
    const userState = useQuery(api.queries.getUserState);

    // Helper to get the right stats based on view mode
    const getStats = (playerStats: any, championStats: any) => {
        if (!playerStats) return {};
        if (viewMode === "overall") return playerStats.overall || {};
        if (viewMode === "byRole" && selectedRole) {
            return playerStats.byRole?.[selectedRole] || {};
        }
        if (viewMode === "byChampion" && selectedChampion) {
            // Use new championStats table if available, fallback to deprecated byChampion field
            return championStats?.stats || playerStats.byChampion?.[selectedChampion] || {};
        }
        return playerStats.overall || {};
    };

    // Sync stats to store whenever they change
    useEffect(() => {
        if (!statsA || !statsB) return;

        const statsAData = getStats(statsA, championStatsA);
        const statsBData = getStats(statsB, championStatsB);

        const statsAUpdate: Record<string, number> = {
            totalMinionsKilled: statsAData.totalMinionsKilled || 0,
            neutralMinionsKilled: statsAData.neutralMinionsKilled || 0,
            c_laneMinionsFirst10Minutes: statsAData.c_laneMinionsFirst10Minutes || 0,
            c_maxCsAdvantageOnLaneOpponent: statsAData.c_maxCsAdvantageOnLaneOpponent || 0,
            c_twentyMinionsIn3SecondsCount: statsAData.c_twentyMinionsIn3SecondsCount || 0,
            totalEnemyJungleMinionsKilled: statsAData.totalEnemyJungleMinionsKilled || 0,
            totalAllyJungleMinionsKilled: statsAData.totalAllyJungleMinionsKilled || 0,
            c_alliedJungleMonsterKills: statsAData.c_alliedJungleMonsterKills || 0,
            c_enemyJungleMonsterKills: statsAData.c_enemyJungleMonsterKills || 0,
            goldEarned: statsAData.goldEarned || 0,
            goldSpent: statsAData.goldSpent || 0,
            c_goldPerMinute: statsAData.c_goldPerMinute || 0,
            c_bountyGold: statsAData.c_bountyGold || 0,
            bountyLevel: statsAData.bountyLevel || 0,
            itemsPurchased: statsAData.itemsPurchased || 0,
            consumablesPurchased: statsAData.consumablesPurchased || 0,
        };

        const statsBUpdate: Record<string, number> = {
            totalMinionsKilled: statsBData.totalMinionsKilled || 0,
            neutralMinionsKilled: statsBData.neutralMinionsKilled || 0,
            c_laneMinionsFirst10Minutes: statsBData.c_laneMinionsFirst10Minutes || 0,
            c_maxCsAdvantageOnLaneOpponent: statsBData.c_maxCsAdvantageOnLaneOpponent || 0,
            c_twentyMinionsIn3SecondsCount: statsBData.c_twentyMinionsIn3SecondsCount || 0,
            totalEnemyJungleMinionsKilled: statsBData.totalEnemyJungleMinionsKilled || 0,
            totalAllyJungleMinionsKilled: statsBData.totalAllyJungleMinionsKilled || 0,
            c_alliedJungleMonsterKills: statsBData.c_alliedJungleMonsterKills || 0,
            c_enemyJungleMonsterKills: statsBData.c_enemyJungleMonsterKills || 0,
            goldEarned: statsBData.goldEarned || 0,
            goldSpent: statsBData.goldSpent || 0,
            c_goldPerMinute: statsBData.c_goldPerMinute || 0,
            c_bountyGold: statsBData.c_bountyGold || 0,
            bountyLevel: statsBData.bountyLevel || 0,
            itemsPurchased: statsBData.itemsPurchased || 0,
            consumablesPurchased: statsBData.consumablesPurchased || 0,
        };

        setPlayerStats("A", statsAUpdate);
        setPlayerStats("B", statsBUpdate);
    }, [statsA, statsB, championStatsA, championStatsB, viewMode, selectedRole, selectedChampion]);

    // Sync user state to store
    useEffect(() => {
        if (userState) {
            setUserState(
                userState.highlightedRows || [],
                userState.scrollToSection
            );
        }
    }, [userState]);

    return null;
}
