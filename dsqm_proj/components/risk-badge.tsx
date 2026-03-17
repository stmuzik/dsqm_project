"use client"

import { Badge } from "@/components/ui/badge"
import type { RiskLevel } from "@/lib/types"
import { cn } from "@/lib/utils"

const config: Record<RiskLevel, { label: string; className: string }> = {
  high: { label: "High", className: "bg-red-600 text-red-50 hover:bg-red-700 border-red-600" },
  medium: { label: "Medium", className: "bg-amber-500 text-amber-950 hover:bg-amber-600 border-amber-500" },
  low: { label: "Low", className: "bg-emerald-600 text-emerald-50 hover:bg-emerald-700 border-emerald-600" },
}

export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  const c = config[level]
  return (
    <Badge className={cn(c.className, "text-[11px] font-semibold uppercase tracking-wide", className)}>
      {c.label}
    </Badge>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    monitoring: "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-800",
    action_required: "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800",
    resolved: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
    open: "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-800",
    in_progress: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
    done: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
    escalated: "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800",
    healthy: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
    warning: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
    error: "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800",
  }
  const labels: Record<string, string> = {
    monitoring: "모니터링",
    action_required: "조치 필요",
    resolved: "해결됨",
    open: "Open",
    in_progress: "진행 중",
    done: "완료",
    escalated: "에스컬레이션",
    healthy: "정상",
    warning: "경고",
    error: "오류",
  }
  return (
    <Badge variant="outline" className={cn("text-[11px] font-medium", map[status] || "")}>
      {labels[status] || status}
    </Badge>
  )
}

export function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, string> = {
    P0: "bg-red-600 text-red-50 border-red-600",
    P1: "bg-amber-500 text-amber-950 border-amber-500",
    P2: "bg-sky-500 text-sky-50 border-sky-500",
  }
  return (
    <Badge className={cn("text-[11px] font-semibold", map[priority] || "")}>
      {priority}
    </Badge>
  )
}
