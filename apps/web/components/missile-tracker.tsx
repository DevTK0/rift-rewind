"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { useStore } from "@tanstack/react-store";
import { statsStore } from "@/lib/stats-store";

interface Missile {
    id: string;
    startX: number;
    startY: number;
    targetElement: HTMLElement;
    targetSection: string;
    targetLabel: string;
}

interface Position {
    x: number;
    y: number;
}

export function MissileTracker() {
    const [missiles, setMissiles] = useState<Missile[]>([]);
    const missileIdCounter = useRef(0);
    const highlightedRows = useStore(statsStore, (state) => state.highlightedRows);
    const fireMissiles = useStore(statsStore, (state) => state.fireMissiles);

    // Helper function to get random off-screen spawn position
    const getRandomSpawnPosition = () => {
        const side = Math.floor(Math.random() * 4); // 0=top, 1=right, 2=bottom, 3=left
        const width = window.innerWidth;
        const height = window.innerHeight;
        const margin = 100; // pixels outside viewport

        switch (side) {
            case 0: // top
                return { x: Math.random() * width, y: -margin };
            case 1: // right
                return { x: width + margin, y: Math.random() * height };
            case 2: // bottom
                return { x: Math.random() * width, y: height + margin };
            case 3: // left
                return { x: -margin, y: Math.random() * height };
            default:
                return { x: width / 2, y: -margin };
        }
    };

    // Spawn missiles ONLY when manually triggered
    useEffect(() => {
        if (!fireMissiles || highlightedRows.length === 0) {
            return;
        }

        highlightedRows.forEach((row, index) => {
            // Find the sprite element for this highlighted row
            const rowElement = document.querySelector(
                `[data-slot="table-row"][data-section="${row.section}"][data-label="${row.rowLabel}"]`
            ) as HTMLElement;

            if (!rowElement) return;

            const spriteElement = rowElement.querySelector('[data-sprite="true"]') as HTMLElement;
            const targetElement = spriteElement || rowElement;

            // Spawn missile with a slight delay based on index
            setTimeout(() => {
                const missileId = `missile-${missileIdCounter.current++}`;
                const randomSpawn = getRandomSpawnPosition();
                const missile = {
                    id: missileId,
                    startX: randomSpawn.x,
                    startY: randomSpawn.y,
                    targetElement,
                    targetSection: row.section,
                    targetLabel: row.rowLabel,
                };

                setMissiles((prev) => [...prev, missile]);
            }, index * 150); // Stagger spawns
        });

        // Cleanup missiles after animation completes (long timeout to allow off-screen homing)
        const cleanup = setTimeout(() => {
            setMissiles([]);
        }, 15000); // 15 seconds

        return () => clearTimeout(cleanup);
    }, [fireMissiles]); // Only trigger on button click, not on highlight changes

    return (
        <div className="fixed inset-0 pointer-events-none z-50">
            <AnimatePresence>
                {missiles?.map((missile) => (
                    <MissileProjectile key={missile.id} missile={missile} />
                ))}
            </AnimatePresence>
        </div>
    );
}

interface MissileProjectileProps {
    missile: Missile;
}

function MissileProjectile({ missile }: MissileProjectileProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!ref.current) return;

        const element = ref.current;

        const startTime = Date.now();
        let animationFrame: number;

        // Get initial target position for initial direction
        const initialRect = missile.targetElement.getBoundingClientRect();
        const initialTarget = {
            x: initialRect.left + initialRect.width / 2,
            y: initialRect.top + initialRect.height / 2,
        };

        // Initial direction: towards target with LARGE random offset
        const dx = initialTarget.x - missile.startX;
        const dy = initialTarget.y - missile.startY;
        const targetAngle = Math.atan2(dy, dx);
        const angleOffset = (Math.random() - 0.5) * Math.PI / 1.2; // ±75 degrees (much wider spread)
        const initialAngle = targetAngle + angleOffset;

        let currentVelX = Math.cos(initialAngle) * 20; // Start very fast
        let currentVelY = Math.sin(initialAngle) * 20;
        let currentX = missile.startX;
        let currentY = missile.startY;

        const animate = () => {
            // Recalculate target position every frame (handles scrolling)
            const rect = missile.targetElement.getBoundingClientRect();
            const target = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
            };

            // Calculate direction to target
            const toTargetX = target.x - currentX;
            const toTargetY = target.y - currentY;
            const distanceToTarget = Math.sqrt(toTargetX * toTargetX + toTargetY * toTargetY);

            // Check if we've reached the target
            if (distanceToTarget < 20) {
                // Impact
                element.style.left = `${target.x - 12}px`;
                element.style.top = `${target.y - 12}px`;
                element.style.transform = `scale(1.5)`;

                // Fade out
                setTimeout(() => {
                    const fadeStart = Date.now();
                    const fadeOut = () => {
                        const fadeElapsed = Date.now() - fadeStart;
                        const fadeProgress = Math.min(fadeElapsed / 200, 1);

                        const fadeScale = 1.5 - fadeProgress * 1.5;
                        const fadeOpacity = 1 - fadeProgress;

                        element.style.transform = `scale(${fadeScale})`;
                        element.style.opacity = `${fadeOpacity}`;

                        if (fadeProgress < 1) {
                            requestAnimationFrame(fadeOut);
                        }
                    };
                    requestAnimationFrame(fadeOut);
                }, 50);
                return;
            }

            // Calculate progress based on time
            const elapsed = Date.now() - startTime;
            const timeProgress = Math.min(elapsed / 3000, 1);

            // Homing only kicks in after initial burst (0.3 seconds delay)
            const burstDuration = 300; // ms
            const homingActive = elapsed > burstDuration;

            if (homingActive) {
                // Normalize direction
                const dirX = toTargetX / distanceToTarget;
                const dirY = toTargetY / distanceToTarget;

                // Very aggressive homing that increases over time
                // Start: 0.8, End: 2.5 (much stronger steering)
                const homingProgress = Math.min((elapsed - burstDuration) / 2700, 1);
                const homingStrength = 0.8 + homingProgress * 1.7;

                // Apply strong homing force to velocity
                currentVelX += dirX * homingStrength;
                currentVelY += dirY * homingStrength;
            }

            // Speed decreases as we get closer to target
            // Far away: fast (18), Close: slow (6)
            const speed = Math.sqrt(currentVelX * currentVelX + currentVelY * currentVelY);
            const maxDistance = 800; // Distance at which we start slowing
            const distanceFactor = Math.min(distanceToTarget / maxDistance, 1);
            const desiredSpeed = 6 + distanceFactor * 12; // 6 to 18

            if (speed > 0.1) {
                currentVelX = (currentVelX / speed) * desiredSpeed;
                currentVelY = (currentVelY / speed) * desiredSpeed;
            }

            // Update position
            currentX += currentVelX;
            currentY += currentVelY;

            // Direct DOM manipulation for smooth 60fps animation
            element.style.left = `${currentX - 12}px`;
            element.style.top = `${currentY - 12}px`;

            // Scale and opacity
            let currentScale = 1;
            let currentOpacity = 1;

            if (timeProgress < 0.1) {
                currentScale = timeProgress * 10;
                currentOpacity = timeProgress * 10;
            } else if (timeProgress > 0.9) {
                currentScale = 1 + (timeProgress - 0.9) * 5;
            }

            element.style.transform = `scale(${currentScale})`;
            element.style.opacity = `${currentOpacity}`;

            animationFrame = requestAnimationFrame(animate);
        };

        animationFrame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationFrame);
    }, [missile]);

    return (
        <div
            ref={ref}
            className="absolute"
            style={{
                left: missile.startX - 12,
                top: missile.startY - 12,
                opacity: 0,
                transform: 'scale(0)',
            }}
        >
            {/* Main missile circle */}
            <motion.div
                className="relative"
                animate={{
                    rotate: 360,
                }}
                transition={{
                    duration: 0.5,
                    repeat: Infinity,
                    ease: "linear",
                }}
            >
                <div className="w-6 h-6 rounded-full bg-red-500 shadow-lg shadow-red-500/50" />

                {/* Inner glow */}
                <motion.div
                    className="absolute inset-0 w-6 h-6 rounded-full bg-red-300"
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.8, 0.3, 0.8],
                    }}
                    transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
            </motion.div>

            {/* Trail effect */}
            <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                animate={{
                    scale: [1, 2.5],
                    opacity: [0.6, 0],
                }}
                transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    ease: "easeOut",
                }}
            >
                <div className="w-6 h-6 rounded-full bg-red-500/40 blur-sm" />
            </motion.div>

            {/* Secondary trail */}
            <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                animate={{
                    scale: [1, 3],
                    opacity: [0.4, 0],
                }}
                transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: 0.2,
                }}
            >
                <div className="w-6 h-6 rounded-full bg-red-400/30 blur-md" />
            </motion.div>

            {/* Particle ring */}
            <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                animate={{
                    rotate: -360,
                }}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "linear",
                }}
            >
                {[0, 1, 2, 3].map((i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1.5 h-1.5 rounded-full bg-orange-400"
                        style={{
                            left: Math.cos((i * Math.PI) / 2) * 12,
                            top: Math.sin((i * Math.PI) / 2) * 12,
                        }}
                        animate={{
                            opacity: [1, 0.3, 1],
                        }}
                        transition={{
                            duration: 0.6,
                            repeat: Infinity,
                            delay: i * 0.15,
                        }}
                    />
                ))}
            </motion.div>
        </div>
    );
}
