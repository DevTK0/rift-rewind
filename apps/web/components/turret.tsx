"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useRef, useState, useEffect } from "react";
import * as THREE from "three";

function TurretModel({
    mouse,
    containerRef,
    cameraRef,
}: {
    mouse: { x: number; y: number };
    containerRef: React.RefObject<HTMLDivElement | null>;
    cameraRef: React.RefObject<THREE.Camera | null>;
}) {
    const ref = useRef<THREE.Group>(null);
    const spawnGltf = useGLTF("/turret_spawn.glb");
    const idleGltf = useGLTF("/turret_idle.glb");
    const mixerRef = useRef<THREE.AnimationMixer | null>(null);
    const [currentModel, setCurrentModel] = useState<"spawn" | "idle">("spawn");
    const [spawnComplete, setSpawnComplete] = useState(false);
    const [transitionProgress, setTransitionProgress] = useState(0);

    // Setup animations and handle spawn -> idle transition
    useEffect(() => {
        if (currentModel === "spawn" && !spawnComplete) {
            // Play spawn animation once
            if (spawnGltf.animations && spawnGltf.animations.length > 0) {
                mixerRef.current = new THREE.AnimationMixer(spawnGltf.scene);
                spawnGltf.animations.forEach((clip) => {
                    const action = mixerRef.current!.clipAction(clip);
                    action.setLoop(THREE.LoopOnce, 1);
                    action.clampWhenFinished = true;
                    action.play();

                    // Listen for when spawn animation finishes
                    mixerRef.current!.addEventListener("finished", () => {
                        setSpawnComplete(true);
                        setCurrentModel("idle");
                    });
                });
            }
        } else if (currentModel === "idle") {
            // Play idle animation in loop
            if (idleGltf.animations && idleGltf.animations.length > 0) {
                mixerRef.current = new THREE.AnimationMixer(idleGltf.scene);
                idleGltf.animations.forEach((clip) => {
                    const action = mixerRef.current!.clipAction(clip);
                    action.play();
                });
            }
        }

        return () => {
            if (mixerRef.current) {
                mixerRef.current.stopAllAction();
            }
        };
    }, [currentModel, spawnComplete, spawnGltf, idleGltf]);

    useFrame(({ camera }, delta) => {
        // Update animation mixer
        if (mixerRef.current) {
            mixerRef.current.update(delta);
        }

        // Animate camera and turret position during spawn->idle transition
        if (spawnComplete && transitionProgress < 1) {
            const newProgress = Math.min(transitionProgress + delta * 0.8, 1);
            setTransitionProgress(newProgress);

            // Smooth easing function
            const eased = newProgress * newProgress * (3 - 2 * newProgress);

            // Animate camera from [0, 5, 15] to [0, 2, 10]
            if (cameraRef.current) {
                cameraRef.current.position.y = THREE.MathUtils.lerp(5, 2, eased);
                cameraRef.current.position.z = THREE.MathUtils.lerp(15, 10, eased);
            }

            // Animate turret Y position from -3 to -2
            if (ref.current) {
                ref.current.position.y = THREE.MathUtils.lerp(-3, -2, eased);
            }
        }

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

            // Apply rotation - adjusted for GLB model
            ref.current.rotation.set(1.5, 1.5 + angle, 0.3);
        }
    });

    const currentScene = currentModel === "spawn" ? spawnGltf.scene : idleGltf.scene;
    const yPosition = currentModel === "spawn" ? -3 : -2;

    return (
        <primitive
            ref={ref}
            object={currentScene}
            scale={0.1}
            position={[0, yPosition, -5]}
        />
    );
}

export function Turret() {
    const [mouse, setMouse] = useState({ x: 0, y: 0 });
    const canvasRef = useRef<HTMLDivElement>(null);
    const cameraRef = useRef<THREE.Camera>(null);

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
        <div ref={canvasRef} className="turret-container fixed bottom-0 right-0 w-32 h-32 z-50">
            <Canvas
                camera={{ position: [0, 5, 15] }}
                onCreated={({ camera }) => {
                    if (cameraRef.current === null) {
                        (cameraRef as any).current = camera;
                    }
                }}
            >
                <ambientLight intensity={1} />
                <TurretModel
                    mouse={mouse}
                    containerRef={canvasRef}
                    cameraRef={cameraRef}
                />
            </Canvas>
        </div>
    );
}
