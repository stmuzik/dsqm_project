'use client'

interface CircularGaugeProps {
  value: number // 0-100
  label?: string
  unit?: string
}

export function CircularGauge({ value = 0, label = "Defect Rate", unit = "%" }: CircularGaugeProps) {
  const clampedValue = Math.min(Math.max(value, 0), 100)

  // Determine color and status based on thresholds
  let color: string
  let statusText: string
  if (clampedValue <= 15) {
    color = "#22c55e" // Green
    statusText = "Good"
  } else if (clampedValue <= 25) {
    color = "#eab308" // Yellow
    statusText = "Warning"
  } else {
    color = "#ef4444" // Red
    statusText = "Critical"
  }

  // Calculate stroke-dashoffset for circular progress
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (clampedValue / 100) * circumference

  return (
    <div className="flex flex-col items-center justify-center gap-4 w-full">
      {/* Circular progress SVG */}
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 120 120" className="w-full h-full" style={{ transform: "rotate(-90deg)" }}>
          <defs>
            <linearGradient id="circleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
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
            strokeWidth="8"
            opacity="0.15"
          />

          {/* Progress circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="url(#circleGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{
              transition: "stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
              filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))",
            }}
          />
        </svg>

        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-3xl font-bold text-foreground">{clampedValue.toFixed(1)}</div>
          {unit && <div className="text-xs text-muted-foreground">{unit}</div>}
        </div>
      </div>

      {/* Label and status */}
      <div className="text-center w-full">
        {label && <div className="text-xs text-muted-foreground mb-2">{label}</div>}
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
