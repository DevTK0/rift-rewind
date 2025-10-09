import { StatsTable } from "./stats-table"

export function OffenseSection() {
  return (
    <section className="min-h-screen flex flex-col p-8 pt-32">
      <h2 className="text-5xl font-bold text-white mb-8">Offense</h2>
      <StatsTable
        stats={[
          { label: "Kills", playerA: 245, playerB: 198 },
          { label: "Assists", playerA: 312, playerB: 289, highlight: "A" },
          { label: "Kill participation %", playerA: 68, playerB: 72, highlight: "B" },
          { label: "First blood %", playerA: 15, playerB: 22, highlight: "B" },
          { label: "Solo kills", playerA: 45, playerB: 38 },
          { label: "Damage per minute", playerA: 587, playerB: 623, highlight: "B" },
          { label: "Damage share %", playerA: 24.5, playerB: 26.8, highlight: "B" },
        ]}
      />
    </section>
  )
}
