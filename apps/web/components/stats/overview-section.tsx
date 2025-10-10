"use client";

import { useQuery } from "convex/react";
import { api } from "@workspace/database/convex/_generated/api";
import { Doc } from "@workspace/database/convex/_generated/dataModel";
import {
    Bar,
    BarChart,
    CartesianGrid,
    LabelList,
    XAxis,
    YAxis,
} from "recharts";
import {
    Card,
    CardContent,
} from "@workspace/ui/components/card";
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@workspace/ui/components/chart";

interface OverviewSectionProps {
    playerA: Doc<"players"> | null;
    playerB: Doc<"players"> | null;
}

const chartData = [
    { category: "Farming", score: 85 },
    { category: "Offense", score: 72 },
    { category: "Defense", score: 68 },
    { category: "Utility", score: 91 },
    { category: "Teamplay", score: 78 },
];

const chartConfig = {
    score: {
        label: "Score",
        color: "hsl(var(--chart-1))",
    },
    label: {
        color: "hsl(var(--background))",
    },
} satisfies ChartConfig;

const chartDataPlayerA = [
    { category: "Farming", score: 78 },
    { category: "Offense", score: 82 },
    { category: "Defense", score: 75 },
    { category: "Utility", score: 68 },
    { category: "Teamplay", score: 71 },
];

const chartDataPlayerB = [
    { category: "Farming", score: 85 },
    { category: "Offense", score: 72 },
    { category: "Defense", score: 68 },
    { category: "Utility", score: 91 },
    { category: "Teamplay", score: 78 },
];

const categories = ["Farming", "Offense", "Defense", "Utility", "Teamplay"];

export function OverviewSection({ playerA, playerB }: OverviewSectionProps) {
    const statsA = useQuery(
        api.queries.getPlayerStatsByPuuid,
        playerA ? { puuid: playerA.puuid } : "skip"
    );
    const statsB = useQuery(
        api.queries.getPlayerStatsByPuuid,
        playerB ? { puuid: playerB.puuid } : "skip"
    );

    if (!playerA || !playerB || !statsA || !statsB) {
        return (
            <section className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
                <div className="w-full max-w-6xl">
                    <div className="flex items-center justify-center gap-4 mb-12">
                        <span className="text-xl text-white">ℹ️</span>
                        <h2 className="text-3xl font-bold text-white">
                            Select two players to compare
                        </h2>
                    </div>
                </div>
            </section>
        );
    }

    // Calculate scores (placeholder - we'll need to define proper scoring logic)
    const chartDataPlayerA = [
        { category: "Farming", score: 78 },
        { category: "Offense", score: 82 },
        { category: "Defense", score: 75 },
        { category: "Utility", score: 68 },
        { category: "Teamplay", score: 71 },
    ];

    const chartDataPlayerB = [
        { category: "Farming", score: 85 },
        { category: "Offense", score: 72 },
        { category: "Defense", score: 68 },
        { category: "Utility", score: 91 },
        { category: "Teamplay", score: 78 },
    ];

    return (
        <section className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
            <div className="w-full max-w-6xl">
                <div className="relative flex items-center justify-center gap-4 mb-12 py-6 px-8 overflow-hidden rounded-lg">
                    {/* Red to Blue diagonal gradient background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-red-900 via-red-700 to-orange-600"
                        style={{
                            clipPath: "polygon(0 0, 60% 0, 40% 100%, 0 100%)",
                        }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-l from-blue-900 via-blue-700 to-blue-600"
                        style={{
                            clipPath: "polygon(60% 0, 100% 0, 100% 100%, 40% 100%)",
                        }}
                    />

                    {/* Content */}
                    <span className="text-xl text-white relative z-10">🏆</span>
                    <h2 className="text-3xl font-bold text-white relative z-10">
                        {playerA.riotIdGameName} vs {playerB.riotIdGameName}
                    </h2>
                </div>

                <Card>
                    <CardContent>
                        <div className="grid grid-cols-[1fr_auto_1fr] gap-0 min-w-0">
                            {/* Player A Chart (Right to Left) */}
                            <div className="flex justify-end min-w-0">
                                <ChartContainer
                                    config={chartConfig}
                                    className="w-full min-w-0"
                                >
                                    <BarChart
                                        accessibilityLayer
                                        data={chartDataPlayerA}
                                        layout="vertical"
                                        margin={{ left: 16 }}
                                    >
                                        <CartesianGrid horizontal={false} />
                                        <YAxis
                                            dataKey="category"
                                            type="category"
                                            tickLine={false}
                                            axisLine={false}
                                            hide
                                        />
                                        <XAxis
                                            dataKey="score"
                                            type="number"
                                            hide
                                            reversed
                                        />
                                        <ChartTooltip
                                            cursor={false}
                                            content={
                                                <ChartTooltipContent indicator="line" />
                                            }
                                        />
                                        <Bar
                                            dataKey="score"
                                            fill="var(--color-score)"
                                            radius={4}
                                        >
                                            <LabelList
                                                dataKey="score"
                                                position="insideLeft"
                                                offset={8}
                                                className="fill-background"
                                                fontSize={12}
                                            />
                                        </Bar>
                                    </BarChart>
                                </ChartContainer>
                            </div>

                            {/* Center Labels */}
                            <div className="flex flex-col justify-center gap-[18px] px-4">
                                {categories.map((category) => (
                                    <div
                                        key={category}
                                        className="text-sm font-medium text-foreground h-[40px] flex items-center justify-center text-center"
                                    >
                                        {category}
                                    </div>
                                ))}
                            </div>

                            {/* Player B Chart (Left to Right) */}
                            <div className="flex justify-start min-w-0">
                                <ChartContainer
                                    config={chartConfig}
                                    className="w-full min-w-0"
                                >
                                    <BarChart
                                        accessibilityLayer
                                        data={chartDataPlayerB}
                                        layout="vertical"
                                        margin={{ right: 16 }}
                                    >
                                        <CartesianGrid horizontal={false} />
                                        <YAxis
                                            dataKey="category"
                                            type="category"
                                            tickLine={false}
                                            axisLine={false}
                                            hide
                                        />
                                        <XAxis
                                            dataKey="score"
                                            type="number"
                                            hide
                                        />
                                        <ChartTooltip
                                            cursor={false}
                                            content={
                                                <ChartTooltipContent indicator="line" />
                                            }
                                        />
                                        <Bar
                                            dataKey="score"
                                            fill="var(--color-score)"
                                            radius={4}
                                        >
                                            <LabelList
                                                dataKey="score"
                                                position="insideLeft"
                                                offset={8}
                                                className="fill-background"
                                                fontSize={12}
                                            />
                                        </Bar>
                                    </BarChart>
                                </ChartContainer>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}
