"use client";

import { useState } from "react";
import { PlayerSelector } from "@/components/player-selector";
import { ChampionSelector } from "@/components/champion-selector";
import { AskHeimer } from "@/components/ask-heimer";
import { Button } from "@workspace/ui/components/button";
import { MessageCircle } from "lucide-react";

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isAskHeimerOpen, setIsAskHeimerOpen] = useState(false);

    return (
        <div className="relative">
            <PlayerSelector />
            <ChampionSelector />
            {children}
        </div>
    );
}
