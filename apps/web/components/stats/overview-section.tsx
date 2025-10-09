"use client";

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
    CardHeader,
    CardTitle,
} from "@workspace/ui/components/card";
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@workspace/ui/components/chart";

interface OverviewSectionProps {
    playerB: string;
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

export function OverviewSection({ playerB }: OverviewSectionProps) {
    return (
        <section className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
            <div className="w-full max-w-6xl">
                <div className="flex items-center justify-center gap-4 mb-12">
                    <span className="text-xl text-white">🏆</span>
                    <h2 className="text-3xl font-bold text-white">{playerB}</h2>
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
