"use client"

import { cn } from "@/lib/utils"
import type { CausalDriver } from "@/lib/types"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface CausalGraphProps {
  drivers: CausalDriver[]
  className?: string
}

export function CausalGraph({ drivers, className }: CausalGraphProps) {
  const width = 700
  const height = 380
  const centerX = width / 2
  const centerY = height / 2

  const intermediateNode = { x: centerX + 60, y: centerY, label: "Micro impurity\nincrease" }
  const outputNode = { x: width - 80, y: centerY, label: "Predicted\ndefect" }

  const driverNodes = drivers.map((d, i) => {
    const totalDrivers = drivers.length
    const spacing = (height - 60) / (totalDrivers + 1)
    return {
      x: 100,
      y: 30 + spacing * (i + 1),
      driver: d,
    }
  })

  return (
    <TooltipProvider>
      <div className={cn("relative overflow-x-auto", className)}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" className="fill-muted-foreground" />
            </marker>
          </defs>

          {/* Lines from drivers to intermediate */}
          {driverNodes.map((dn, i) => (
            <line
              key={`line-d-${i}`}
              x1={dn.x + 70}
              y1={dn.y}
              x2={intermediateNode.x - 55}
              y2={intermediateNode.y}
              className="stroke-muted-foreground"
              strokeWidth={1.5}
              markerEnd="url(#arrowhead)"
              strokeDasharray="4,3"
            />
          ))}

          {/* Line from intermediate to output */}
          <line
            x1={intermediateNode.x + 55}
            y1={intermediateNode.y}
            x2={outputNode.x - 50}
            y2={outputNode.y}
            className="stroke-muted-foreground"
            strokeWidth={2}
            markerEnd="url(#arrowhead)"
          />

          {/* Driver nodes */}
          {driverNodes.map((dn, i) => (
            <Tooltip key={`driver-${i}`}>
              <TooltipTrigger asChild>
                <g className="cursor-pointer">
                  <rect
                    x={dn.x - 70}
                    y={dn.y - 18}
                    width={140}
                    height={36}
                    rx={6}
                    className={cn(
                      "fill-card stroke-border",
                      dn.driver.impactPercent >= 10
                        ? "stroke-red-400"
                        : dn.driver.impactPercent >= 5
                          ? "stroke-amber-400"
                          : "stroke-border"
                    )}
                    strokeWidth={1.5}
                  />
                  <text
                    x={dn.x}
                    y={dn.y - 2}
                    textAnchor="middle"
                    className="fill-current text-foreground"
                    style={{ fontSize: 11 }}
                  >
                    {dn.driver.name}
                  </text>
                  <text
                    x={dn.x}
                    y={dn.y + 12}
                    textAnchor="middle"
                    className={cn(
                      "fill-current font-semibold",
                      dn.driver.impactPercent >= 10 ? "text-red-500" : "text-amber-500"
                    )}
                    style={{ fontSize: 11 }}
                  >
                    {dn.driver.impactPercent > 0 ? "+" : ""}{dn.driver.impactPercent}%
                  </text>
                </g>
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p className="font-semibold text-sm mb-1">{dn.driver.name}</p>
                <p className="text-xs text-muted-foreground">{dn.driver.evidence}</p>
              </TooltipContent>
            </Tooltip>
          ))}

          {/* Intermediate node */}
          <rect
            x={intermediateNode.x - 55}
            y={intermediateNode.y - 22}
            width={110}
            height={44}
            rx={8}
            className="fill-amber-500/20 stroke-amber-500"
            strokeWidth={1.5}
          />
          <text
            x={intermediateNode.x}
            y={intermediateNode.y - 4}
            textAnchor="middle"
            className="fill-current text-foreground"
            style={{ fontSize: 11 }}
          >
            Micro impurity
          </text>
          <text
            x={intermediateNode.x}
            y={intermediateNode.y + 10}
            textAnchor="middle"
            className="fill-current text-foreground"
            style={{ fontSize: 11 }}
          >
            increase
          </text>

          {/* Output node */}
          <rect
            x={outputNode.x - 50}
            y={outputNode.y - 22}
            width={100}
            height={44}
            rx={8}
            className="fill-red-500/20 stroke-red-500"
            strokeWidth={1.5}
          />
          <text
            x={outputNode.x}
            y={outputNode.y - 4}
            textAnchor="middle"
            className="fill-current text-foreground"
            style={{ fontSize: 11 }}
          >
            Predicted
          </text>
          <text
            x={outputNode.x}
            y={outputNode.y + 10}
            textAnchor="middle"
            className="fill-current text-foreground"
            style={{ fontSize: 11 }}
          >
            defect
          </text>
        </svg>
      </div>
    </TooltipProvider>
  )
}
