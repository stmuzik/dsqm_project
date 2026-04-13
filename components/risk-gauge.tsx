'use client'

import { cn } from "@/lib/utils"

interface RiskGaugeProps {
  score: number
  size?: number
  className?: string
}

export function RiskGauge({ score = 0, size = 140, className }: RiskGaugeProps) {
  const clampedScore = Math.min(Math.max(score, 0), 100)

  // Determine color and status based on thresholds
  let color: string
  let statusText: string
  if (clampedScore <= 33) {
    color = "#059669" // Green
    statusText = "Low"
  } else if (clampedScore <= 67) {
    color = "#f59e0b" // Yellow
    statusText = "Medium"
  } else {
    color = "#ef4444" // Red
    statusText = "High"
  }

  // Calculate stroke-dashoffset for circular progress
  const radius = 45
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference

  // Generate tick marks at 10-unit increments: 0, 10, 20, 30, ..., 100
  const ticks = Array.from({ length: 11 }, (_, i) => i * 10)

  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
      {/* Circular progress SVG */}
      <div className="relative" style={{ width: `${size}px`, height: `${size}px` }}>
        <svg viewBox="0 0 120 120" className="w-full h-full" style={{ transform: "rotate(90deg)" }}>
          <defs>
            <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} stopOpacity="1" />
              <stop offset="100%" stopColor={color} stopOpacity="0.6" />
            </linearGradient>
          </defs>

          {/* Background circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="6"
            opacity="0.15"
          />

          {/* Progress circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="url(#scoreGradient)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              transition: "stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
              filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))",
            }}
          />

          {/* Tick marks */}
          {ticks.map((tick) => {
            const angle = (-90 + (tick / 100) * 360) * (Math.PI / 180)
            const tickRadius = 50
            const innerRadius = 42
            const x1 = 60 + innerRadius * Math.cos(angle)
            const y1 = 60 + innerRadius * Math.sin(angle)
            const x2 = 60 + tickRadius * Math.cos(angle)
            const y2 = 60 + tickRadius * Math.sin(angle)
            return (
              <g key={`tick-${tick}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth="1.5"
                  opacity="0.4"
                  strokeLinecap="round"
                />
              </g>
            )
          })}


        </svg>

        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-2xl font-bold text-foreground">{clampedScore}</div>
        </div>
      </div>

      {/* Label and status */}
      <div className="text-center w-full">
        <div className="text-xs text-muted-foreground mb-1">Risk Score</div>
        <div className="flex items-center justify-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-xs font-medium" style={{ color }}>
            {statusText}
          </span>
        </div>
      </div>
    </div>
  )
}
