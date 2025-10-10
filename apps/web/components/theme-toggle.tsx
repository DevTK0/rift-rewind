"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@workspace/ui/components/button";

export function ThemeToggle() {
    const [theme, setTheme] = React.useState<"light" | "dark">("dark");

    const toggleTheme = () => {
        const newTheme = theme === "light" ? "dark" : "light";
        setTheme(newTheme);
        document.documentElement.classList.toggle("dark", newTheme === "dark");
    };

    return (
        <div className="fixed top-0 left-0 right-0 z-[60] flex items-center justify-end px-8 py-2 bg-black/50 backdrop-blur-sm border-b border-white/10">
            <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="h-8 w-8 text-white hover:bg-white/10"
            >
                {theme === "light" ? (
                    <Moon className="h-4 w-4" />
                ) : (
                    <Sun className="h-4 w-4" />
                )}
            </Button>
        </div>
    );
}
