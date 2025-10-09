import { StatsTable } from "./stats-table"

export function FarmingSection() {
  return (
    <section className="min-h-screen flex flex-col p-8 pt-32">
      <h2 className="text-5xl font-bold text-white mb-8">Farming</h2>
      <StatsTable
        stats={[
          { label: "CS per minute (overall)", playerA: 123, playerB: 123 },
          { label: "CS per minute (laning)", playerA: 123, playerB: 123, highlight: "B" },
          { label: "CS per minute (mid)", playerA: 123, playerB: 123 },
          { label: "CS per minute (late)", playerA: 123, playerB: 123, highlight: "A" },
          { label: "Gold per minute (overall)", playerA: 123, playerB: 123 },
          { label: "Gold per minute (laning)", playerA: 123, playerB: 123 },
          { label: "Gold per minute (mid)", playerA: 123, playerB: 123, highlight: "B" },
          { label: "Gold per minute (late)", playerA: 123, playerB: 123, highlight: "A" },
        ]}
      />
      <StatsTable
        stats={[
          { label: "Towers destroyed", playerA: 2, playerB: 2 },
          { label: "Avg. Kills", playerA: 5, playerB: 5, highlight: "B" },
          { label: "Avg. time spent dead (s)", playerA: 60, playerB: 60 },
        ]}
      />
    </section>
  )
}
