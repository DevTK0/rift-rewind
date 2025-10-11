"use client";

import { useEffect, useState, useRef } from "react";
import { useStore } from "@tanstack/react-store";
import { statsStore } from "@/lib/stats-store";
import { motion, AnimatePresence } from "framer-motion";

export function LaserBeam() {
    const selectedRow = useStore(statsStore, (state) => state.selectedRow);
    const [laserPath, setLaserPath] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
    const [showLaser, setShowLaser] = useState(false);

    useEffect(() => {
        if (!selectedRow) {
            setShowLaser(false);
            return;
        }

        // Find turret position
        const turretElement = document.querySelector('.turret-container');
        if (!turretElement) return;

        const turretRect = turretElement.getBoundingClientRect();
        const turretX = turretRect.left + turretRect.width / 2;
        const turretY = turretRect.top + turretRect.height / 2;

        // Find selected row position
        const rowElement = document.querySelector(
            `[data-slot="table-row"][data-section="${selectedRow.section}"][data-label="${selectedRow.label}"]`
        );
        if (!rowElement) return;

        const rowRect = rowElement.getBoundingClientRect();
        const rowX = rowRect.left + rowRect.width / 2;
        const rowY = rowRect.top + rowRect.height / 2;

        setLaserPath({ x1: turretX, y1: turretY, x2: rowX, y2: rowY });
        setShowLaser(true);

        // Flash effect
        const flashTimeout = setTimeout(() => {
            setShowLaser(false);
        }, 300); // Show for 300ms

        return () => clearTimeout(flashTimeout);
    }, [selectedRow]);

    // Update laser position on scroll
    useEffect(() => {
        if (!selectedRow || !showLaser) return;

        const updateLaserPosition = () => {
            const turretElement = document.querySelector('.turret-container');
            const rowElement = document.querySelector(
                `[data-slot="table-row"][data-section="${selectedRow.section}"][data-label="${selectedRow.label}"]`
            );

            if (!turretElement || !rowElement) return;

            const turretRect = turretElement.getBoundingClientRect();
            const rowRect = rowElement.getBoundingClientRect();

            const turretX = turretRect.left + turretRect.width / 2;
            const turretY = turretRect.top + turretRect.height / 2;
            const rowX = rowRect.left + rowRect.width / 2;
            const rowY = rowRect.top + rowRect.height / 2;

            setLaserPath({ x1: turretX, y1: turretY, x2: rowX, y2: rowY });
        };

        window.addEventListener('scroll', updateLaserPosition, true);
        window.addEventListener('resize', updateLaserPosition);

        return () => {
            window.removeEventListener('scroll', updateLaserPosition, true);
            window.removeEventListener('resize', updateLaserPosition);
        };
    }, [selectedRow, showLaser]);

    if (!showLaser || !laserPath) return null;

    return (
        <div className="fixed inset-0 pointer-events-none z-40">
            <svg className="w-full h-full">
                <defs>
                    <linearGradient id="laserGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="lab(54.1736% 13.3369 -74.6839)" stopOpacity="0.2" />
                        <stop offset="50%" stopColor="lab(54.1736% 13.3369 -74.6839)" stopOpacity="1" />
                        <stop offset="100%" stopColor="lab(54.1736% 13.3369 -74.6839)" stopOpacity="0.2" />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                <AnimatePresence>
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.1 }}
                    >
                        {/* Outer glow */}
                        <motion.line
                            x1={laserPath.x1}
                            y1={laserPath.y1}
                            x2={laserPath.x2}
                            y2={laserPath.y2}
                            stroke="lab(54.1736% 13.3369 -74.6839)"
                            strokeWidth="12"
                            strokeOpacity="0.3"
                            filter="url(#glow)"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.05, ease: "easeOut" }}
                        />

                        {/* Mid glow */}
                        <motion.line
                            x1={laserPath.x1}
                            y1={laserPath.y1}
                            x2={laserPath.x2}
                            y2={laserPath.y2}
                            stroke="lab(54.1736% 13.3369 -74.6839)"
                            strokeWidth="6"
                            strokeOpacity="0.6"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.05, ease: "easeOut" }}
                        />

                        {/* Core beam */}
                        <motion.line
                            x1={laserPath.x1}
                            y1={laserPath.y1}
                            x2={laserPath.x2}
                            y2={laserPath.y2}
                            stroke="white"
                            strokeWidth="2"
                            strokeOpacity="1"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.05, ease: "easeOut" }}
                        />

                        {/* Impact point */}
                        <motion.circle
                            cx={laserPath.x2}
                            cy={laserPath.y2}
                            r="8"
                            fill="lab(54.1736% 13.3369 -74.6839)"
                            fillOpacity="0.6"
                            filter="url(#glow)"
                            initial={{ scale: 0 }}
                            animate={{ scale: [1, 1.5, 0] }}
                            transition={{ duration: 0.3 }}
                        />
                    </motion.g>
                </AnimatePresence>
            </svg>
        </div>
    );
}
