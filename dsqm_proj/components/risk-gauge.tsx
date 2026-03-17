"use client"

import { cn } from "@/lib/utils"

interface RiskGaugeProps {
  score: number
  size?: number
  className?: string
}

export function RiskGauge({ score, size = 160, className }: RiskGaugeProps) {
  const radius = (size - 20) / 2
  const cx = size / 2
  const cy = size / 2 + 10
  const startAngle = Math.PI
  const endAngle = 0
  const totalAngle = startAngle - endAngle
  const scoreAngle = startAngle - (score / 100) * totalAngle

  const arcPath = (startA: number, endA: number, r: number) => {
    const x1 = cx + r * Math.cos(startA)
    const y1 = cy - r * Math.sin(startA)
    const x2 = cx + r * Math.cos(endA)
    const y2 = cy - r * Math.sin(endA)
    const large = Math.abs(endA - startA) > Math.PI ? 1 : 0
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 0 ${x2} ${y2}`
  }

  // 3-zone arcs: green, amber, red
  const zones = [
    { from: 0, to: 40, colorClass: "stroke-emerald-500" },
    { from: 40, to: 70, colorClass: "stroke-amber-500" },
    { from: 70, to: 100, colorClass: "stroke-red-500" },
  ]

  const scoreColor =
    score >= 70 ? "text-red-500" : score >= 40 ? "text-amber-500" : "text-emerald-500"

  const needleX = cx + (radius - 14) * Math.cos(scoreAngle)
  const needleY = cy - (radius - 14) * Math.sin(scoreAngle)

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <svg width={size} height={size / 2 + 30} viewBox={`0 0 ${size} ${size / 2 + 30}`}>
        {/* Background track */}
        <path
          d={arcPath(startAngle, endAngle, radius)}
          fill="none"
          className="stroke-muted/40"
          strokeWidth={14}
          strokeLinecap="butt"
        />

        {/* Colored zone arcs */}
        {zones.map((zone, i) => {
          const zoneStart = startAngle - (zone.from / 100) * totalAngle
          const zoneEnd = startAngle - (zone.to / 100) * totalAngle
          return (
            <path
              key={i}
              d={arcPath(zoneStart, zoneEnd, radius)}
              fill="none"
              className={zone.colorClass}
              strokeWidth={14}
              strokeLinecap="butt"
              opacity={0.25}
            />
          )
        })}

        {/* Active arc up to score */}
        <path
          d={arcPath(startAngle, scoreAngle, radius)}
          fill="none"
          className={score >= 70 ? "stroke-red-500" : score >= 40 ? "stroke-amber-500" : "stroke-emerald-500"}
          strokeWidth={14}
          strokeLinecap="round"
        />

        {/* Tick marks */}
        {[0, 20, 40, 60, 80, 100].map((tick) => {
          const a = startAngle - (tick / 100) * totalAngle
          const inner = radius - 12
          const outer = radius + 4
          return (
            <g key={tick}>
              <line
                x1={cx + inner * Math.cos(a)}
                y1={cy - inner * Math.sin(a)}
                x2={cx + outer * Math.cos(a)}
                y2={cy - outer * Math.sin(a)}
                className="stroke-muted-foreground/40"
                strokeWidth={1}
              />
              <text
                x={cx + (outer + 10) * Math.cos(a)}
                y={cy - (outer + 10) * Math.sin(a)}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-current text-muted-foreground"
                style={{ fontSize: size * 0.06 }}
              >
                {tick}
              </text>
            </g>
          )
        })}

        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={needleX}
          y2={needleY}
          className="stroke-foreground"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={5} className="fill-foreground" />
        <circle cx={cx} cy={cy} r={2.5} className="fill-background" />

        {/* Score text */}
        <text
          x={cx}
          y={cy - 20}
          textAnchor="middle"
          className={cn("font-bold fill-current", scoreColor)}
          style={{ fontSize: size * 0.2 }}
        >
          {score}
        </text>
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          className="fill-current text-muted-foreground"
          style={{ fontSize: size * 0.075 }}
        >
          Risk Score
        </text>
      </svg>
    </div>
  )
}
