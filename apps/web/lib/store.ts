import { Store } from "@tanstack/react-store";
import { Doc } from "@workspace/database/convex/_generated/dataModel";

type Player = Doc<"players">;

type ViewMode = "overall" | "byRole" | "byChampion";

// Store each stat as a separate key for fine-grained reactivity
interface PlayerState {
    playerA: Player | null;
    playerB: Player | null;
    viewMode: ViewMode;
    selectedRole: string | null;
    selectedChampion: string | null;
    turretPlaced: boolean;
    // Each stat gets its own key in the format: "statKey_playerA" or "statKey_playerB"
    [key: string]: any;
}

export const playerStore = new Store<PlayerState>({
    playerA: null,
    playerB: null,
    viewMode: "overall",
    selectedRole: null,
    selectedChampion: null,
    turretPlaced: false,
});

export const setPlayerA = (player: Player | null) => {
    playerStore.setState((state) => ({
        ...state,
        playerA: player,
    }));
};

export const setPlayerB = (player: Player | null) => {
    playerStore.setState((state) => ({
        ...state,
        playerB: player,
    }));
};

export const setViewMode = (viewMode: ViewMode) => {
    playerStore.setState((state) => ({
        ...state,
        viewMode,
    }));
};

export const setSelectedRole = (role: string | null) => {
    playerStore.setState((state) => ({
        ...state,
        selectedRole: role,
        viewMode: "byRole",
    }));
};

export const setSelectedChampion = (champion: string | null) => {
    playerStore.setState((state) => ({
        ...state,
        selectedChampion: champion,
        viewMode: "byChampion",
    }));
};

export const setTurretPlaced = (placed: boolean) => {
    playerStore.setState((state) => ({
        ...state,
        turretPlaced: placed,
    }));
};

// Set individual stat value with granular key
export const setStat = (statKey: string, player: "A" | "B", value: number) => {
    const key = `${statKey}_player${player}`;
    playerStore.setState((state) => ({
        ...state,
        [key]: value,
    }));
};

// Batch update stats for a player
export const setPlayerStats = (player: "A" | "B", stats: Record<string, number>) => {
    const updates: Record<string, any> = {};
    Object.entries(stats).forEach(([statKey, value]) => {
        updates[`${statKey}_player${player}`] = value;
    });
    playerStore.setState((state) => ({
        ...state,
        ...updates,
    }));
};
