import { cn } from "@workspace/ui/lib/utils"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

export interface Stat {
  label: string
  playerA: number
  playerB: number
  highlight?: "A" | "B"
}

interface StatsTableProps {
  stats: Stat[]
}

export function StatsTable({ stats }: StatsTableProps) {
  return (
    <div className="mb-12">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-white">Stat</TableHead>
            <TableHead className="text-white text-right">Player A</TableHead>
            <TableHead className="text-white text-right">Player B</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {stats.map((stat, idx) => (
            <TableRow key={idx}>
              <TableCell className="text-white">{stat.label}</TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className={cn(
                    "text-white font-mono",
                    stat.highlight === "A" && "font-bold"
                  )}>{stat.playerA}</span>
                  {stat.highlight === "A" && <span className="text-white">↓</span>}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className={cn(
                    "text-white font-mono",
                    stat.highlight === "B" && "font-bold"
                  )}>{stat.playerB}</span>
                  {stat.highlight === "B" && <span className="text-white">↓</span>}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
