import { StatsTable } from "./stats-table"

export function UtilitySection() {
  return (
    <section className="min-h-screen flex flex-col p-8 pt-32">
      <h2 className="text-5xl font-bold text-white mb-8">Utility</h2>
      <StatsTable
        stats={[
          { label: "Vision score per minute", playerA: 1.2, playerB: 1.5, highlight: "B" },
          { label: "Wards placed", playerA: 342, playerB: 398, highlight: "B" },
          { label: "Control wards purchased", playerA: 145, playerB: 167, highlight: "B" },
          { label: "Crowd control score", playerA: 234, playerB: 198 },
          { label: "Healing provided", playerA: 12450, playerB: 15680, highlight: "B" },
          { label: "Shielding provided", playerA: 8920, playerB: 7650 },
        ]}
      />
    </section>
  )
}
