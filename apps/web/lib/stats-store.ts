import { Store } from "@tanstack/react-store";

interface HighlightedRow {
    section: string;
    rowLabel: string;
}

interface SelectedRow {
    section: string;
    label: string;
}

interface StatsState {
    // Individual stat values stored as "statKey_playerA" or "statKey_playerB"
    [key: string]: any;
    // User state for highlights and scroll
    highlightedRows: HighlightedRow[];
    scrollToSection?: string;
    lastUpdated: number;
    selectedRow?: SelectedRow | null;
    fireMissiles?: number; // Timestamp to trigger missile firing
}

export const statsStore = new Store<StatsState>({
    highlightedRows: [],
    scrollToSection: undefined,
    lastUpdated: 0,
    selectedRow: null,
    fireMissiles: undefined,
});

// Set individual stat value
export const setStat = (statKey: string, player: "A" | "B", value: number) => {
    const key = `${statKey}_player${player}`;
    statsStore.setState((state) => ({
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
    statsStore.setState((state) => ({
        ...state,
        ...updates,
    }));
};

// Update user state (highlights and scroll)
export const setUserState = (highlightedRows: HighlightedRow[], scrollToSection?: string) => {
    statsStore.setState((state) => ({
        ...state,
        highlightedRows,
        scrollToSection,
        lastUpdated: Date.now(),
    }));
};

// Set selected row
export const setSelectedRow = (selectedRow: SelectedRow | null) => {
    statsStore.setState((state) => ({
        ...state,
        selectedRow,
    }));
};

// Trigger missile firing
export const triggerMissiles = () => {
    statsStore.setState((state) => ({
        ...state,
        fireMissiles: Date.now(),
    }));
};
