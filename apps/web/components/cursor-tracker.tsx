"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useFBX } from "@react-three/drei";
import { useRef, useState, useEffect } from "react";
import * as THREE from "three";

function Turret({
    mouse,
    containerRef,
}: {
    mouse: { x: number; y: number };
    containerRef: React.RefObject<HTMLDivElement | null>;
}) {
    const ref = useRef<THREE.Group>(null);
    const fbx = useFBX("/Turret.fbx");

    useFrame(({ camera }) => {
        if (ref.current && containerRef.current) {
            // Get the canvas bounding box
            const rect = containerRef.current.getBoundingClientRect();

            // Project turret's world position to screen coordinates
            const turretWorldPos = ref.current.position.clone();
            const turretScreenPos = turretWorldPos.project(camera);

            // Convert normalized coords (-1 to 1) to screen pixels
            const turretScreenX =
                ((turretScreenPos.x + 1) / 2) * rect.width + rect.left;
            const turretScreenY =
                ((-turretScreenPos.y + 1) / 2) * rect.height + rect.top;

            // Calculate direction from turret screen position to mouse
            const dx = mouse.x - turretScreenX;
            const dy = mouse.y - turretScreenY;

            // Calculate the angle (negate dy because screen Y is inverted)
            const angle = Math.atan2(-dy, dx);

            // Apply rotation
            ref.current.rotation.set(1.4, 7.85 + angle, 0);
        }
    });

    return (
        <primitive ref={ref} object={fbx} scale={0.9} position={[3, -5, -20]} />
    );
}

export function CursorTracker() {
    const [mouse, setMouse] = useState({ x: 0, y: 0 });
    const canvasRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMouse({ x: e.clientX, y: e.clientY });
        };

        // Attach to document so it captures events even over canvas
        document.addEventListener("mousemove", handleMouseMove, true);

        return () => {
            document.removeEventListener("mousemove", handleMouseMove, true);
        };
    }, []);

    return (
        <div ref={canvasRef} className="fixed bottom-5 right-5 w-32 h-32 z-50">
            <Canvas camera={{ position: [0, 0, 0] }}>
                <ambientLight intensity={3} />
                <Turret mouse={mouse} containerRef={canvasRef} />
            </Canvas>
        </div>
    );
}
