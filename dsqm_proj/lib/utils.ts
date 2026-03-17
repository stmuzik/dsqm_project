import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Lot, RiskLevel } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

export function formatDate(dateString: string): string {
  const d = new Date(dateString)
  return d.toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" })
}

export function formatDateTime(dateString: string): string {
  const d = new Date(dateString)
  return d.toLocaleString("ko-KR", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  })
}

export function riskLevelToBadgeVariant(level: RiskLevel): "destructive" | "secondary" | "outline" {
  switch (level) {
    case "high": return "destructive"
    case "medium": return "secondary"
    case "low": return "outline"
  }
}

export function riskScoreToLevel(score: number): RiskLevel {
  if (score >= 70) return "high"
  if (score >= 40) return "medium"
  return "low"
}

export function computeGlobalRiskFromLots(lots: Lot[]): RiskLevel {
  if (lots.length === 0) return "low"
  const highCount = lots.filter(l => l.riskLevel === "high").length
  const ratio = highCount / lots.length
  if (ratio >= 0.15) return "high"
  if (ratio >= 0.05) return "medium"
  return "low"
}

export function simulateDefect(params: {
  baselinePredicted: number
  filterUsage: number
  ambientTemp: number
  lotVariability: number
  chemicalDrift: number
}): number {
  const { baselinePredicted, filterUsage, ambientTemp, lotVariability, chemicalDrift } = params
  const filterEffect = (100 - filterUsage) / 100 * 0.35
  const tempEffect = Math.max(0, (25 - ambientTemp)) / 25 * 0.25
  const lotEffect = (10 - lotVariability) / 10 * 0.2
  const chemEffect = (10 - chemicalDrift) / 10 * 0.2
  const reduction = filterEffect + tempEffect + lotEffect + chemEffect
  const result = baselinePredicted * (1 - reduction)
  return Math.max(0.1, Math.round(result * 10) / 10)
}
