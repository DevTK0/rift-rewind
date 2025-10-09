import { StatsTable } from "./stats-table"

export function TeamplaySection() {
  return (
    <section className="min-h-screen flex flex-col p-8 pt-32">
      <h2 className="text-5xl font-bold text-white mb-8">Teamplay</h2>
      <StatsTable
        stats={[
          { label: "Teamfight participation %", playerA: 75, playerB: 82, highlight: "B" },
          { label: "Objective control rating", playerA: 7.8, playerB: 8.2, highlight: "B" },
          { label: "Dragons secured", playerA: 23, playerB: 28, highlight: "B" },
          { label: "Barons secured", playerA: 12, playerB: 15, highlight: "B" },
          { label: "Herald secured", playerA: 18, playerB: 14 },
          { label: "Assists per death", playerA: 2.0, playerB: 2.04, highlight: "B" },
          { label: "Gold given to team", playerA: 45670, playerB: 52340, highlight: "B" },
        ]}
      />
    </section>
  )
}
