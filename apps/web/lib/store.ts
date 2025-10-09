import { Store } from "@tanstack/react-store";

interface PlayerState {
    playerA: string;
    playerB: string;
    champion: string;
}

export const playerStore = new Store<PlayerState>({
    playerA: "Faker",
    playerB: "Chovy",
    champion: "Ahri",
});

export const setPlayerA = (player: string) => {
    playerStore.setState((state) => ({
        ...state,
        playerA: player,
    }));
};

export const setPlayerB = (player: string) => {
    playerStore.setState((state) => ({
        ...state,
        playerB: player,
    }));
};

export const setChampion = (champion: string) => {
    playerStore.setState((state) => ({
        ...state,
        champion: champion,
    }));
};
