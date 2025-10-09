import { StatsTable } from "./stats-table"

export function DefenseSection() {
  return (
    <section className="min-h-screen flex flex-col p-8 pt-32">
      <h2 className="text-5xl font-bold text-white mb-8">Defense</h2>
      <StatsTable
        stats={[
          { label: "Deaths", playerA: 156, playerB: 142 },
          { label: "KDA Ratio", playerA: 3.57, playerB: 3.43 },
          { label: "Damage taken per minute", playerA: 412, playerB: 389, highlight: "B" },
          { label: "Damage mitigated", playerA: 8952, playerB: 9124, highlight: "B" },
          { label: "Wards destroyed", playerA: 78, playerB: 92, highlight: "B" },
          { label: "Survival time %", playerA: 88, playerB: 90, highlight: "B" },
        ]}
      />
    </section>
  )
}
