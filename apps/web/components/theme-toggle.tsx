"use client";

import * as React from "react";
import { Crosshair } from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import { triggerMissiles } from "@/lib/stats-store";

export function ThemeToggle() {
    return (
        <div className="fixed top-0 left-0 right-0 z-[60] flex items-center justify-end px-8 py-2 bg-black/50 backdrop-blur-sm border-b border-white/10">
            <Button
                variant="ghost"
                size="icon"
                onClick={triggerMissiles}
                className="h-8 w-8 text-white hover:bg-red-500/20 hover:text-red-400 transition-colors"
            >
                <Crosshair className="h-4 w-4" />
            </Button>
        </div>
    );
}
