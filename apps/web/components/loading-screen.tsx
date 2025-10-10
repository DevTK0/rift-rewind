"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar";
import { Progress } from "@workspace/ui/components/progress";

interface LoadingScreenProps {
    onComplete: () => void
    playerA: string | null
    playerB: string | null
}

export function LoadingScreen({ onComplete, playerA, playerB }: LoadingScreenProps) {
    const [progress, setProgress] = useState(0);
    const [hasClashed, setHasClashed] = useState(false);
    const [showContent, setShowContent] = useState(false);
    const [hideContent, setHideContent] = useState(false);
    const [splitAnimation, setSplitAnimation] = useState(false);

    useEffect(() => {
        // Initial clash animation
        setTimeout(() => setHasClashed(true), 100);

        // Show VS and loading bar after clash animation completes (700ms transition)
        setTimeout(() => setShowContent(true), 800);

        // Start progress bar after clash
        setTimeout(() => {
            const progressInterval = setInterval(() => {
                setProgress((prev) => {
                    if (prev >= 100) {
                        clearInterval(progressInterval);
                        setTimeout(() => {
                            setHideContent(true);
                            setTimeout(() => {
                                setSplitAnimation(true);
                                setTimeout(() => onComplete(), 700);
                            }, 400);
                        }, 300);
                        return 100;
                    }
                    return prev + 2;
                });
            }, 50);
        }, 800);
    }, [onComplete]);

    return (
        <div className="fixed inset-0 z-[100]">
            <div className="absolute inset-0 flex items-center justify-center">
                {/* Left Side (Red) */}
                <div
                    className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-red-900 via-red-700 to-orange-600 transition-all duration-700 ease-out"
                    style={{
                        width: splitAnimation
                            ? "0%"
                            : hasClashed
                              ? "calc(50% + 100px)"
                              : "0%",
                        transformOrigin: "left",
                        clipPath: hasClashed
                            ? "polygon(0 0, 100% 0, calc(100% - 200px) 100%, 0 100%)"
                            : "none",
                    }}
                >
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-8">
                        <Avatar className="w-32 h-32 border-4 border-white/60">
                            <AvatarFallback className="bg-gradient-to-br from-orange-900/50 to-red-900/50 text-white text-4xl font-bold">
                                {playerA?.[0] ?? "?"}
                            </AvatarFallback>
                        </Avatar>
                        <span className="text-white text-2xl font-bold tracking-wider">
                            {playerA ?? "Player A"}
                        </span>
                    </div>
                </div>

                {/* Right Side (Blue) */}
                <div
                    className="absolute right-0 top-0 bottom-0 bg-gradient-to-l from-blue-900 via-blue-700 to-blue-600 transition-all duration-700 ease-out"
                    style={{
                        width: splitAnimation
                            ? "0%"
                            : hasClashed
                              ? "calc(50% + 100px)"
                              : "0%",
                        transformOrigin: "right",
                        clipPath: hasClashed
                            ? "polygon(200px 0, 100% 0, 100% 100%, 0 100%)"
                            : "none",
                    }}
                >
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-8">
                        <Avatar className="w-32 h-32 border-4 border-white/60">
                            <AvatarFallback className="bg-gradient-to-br from-blue-900/50 to-blue-700/50 text-white text-4xl font-bold">
                                {playerB?.[0] ?? "?"}
                            </AvatarFallback>
                        </Avatar>
                        <span className="text-white text-2xl font-bold tracking-wider">
                            {playerB ?? "Player B"}
                        </span>
                    </div>
                </div>

                {/* VS Text with sparks */}
                {showContent && (
                    <div
                        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 transition-opacity duration-300 ${hideContent ? "opacity-0" : "opacity-100"}`}
                    >
                        <div className="relative">
                            <span className="text-8xl font-black text-white drop-shadow-2xl">
                                VS
                            </span>
                        </div>
                    </div>
                )}

                {/* Loading Bar */}
                {showContent && (
                    <div
                        className={`absolute bottom-32 left-1/2 -translate-x-1/2 w-96 transition-opacity duration-300 ${hideContent ? "opacity-0" : "opacity-100"}`}
                    >
                        <Progress value={progress} />
                    </div>
                )}
            </div>
        </div>
    );
}
