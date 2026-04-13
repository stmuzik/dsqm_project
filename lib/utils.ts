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

// Baseline parameter values (default/starting values)
// These represent typical "problematic" conditions that result in the baseline defect rate
export const BASELINE_PARAMS = {
  filterUsage: 90,      // 90% used (old filter)
  ambientTemp: 28,      // 28°C (slightly high, optimal is 23°C)
  lotVariability: 7,    // 7 out of 10 (high variability)
  chemicalDrift: 4,     // 4% drift (moderate drift)
  humidity: 55,         // 55% (slightly off from optimal 45%)
  equipmentMtbf: 85,    // 85% reliability
}

// Optimal parameter values (ideal conditions)
export const OPTIMAL_PARAMS = {
  filterUsage: 20,      // Fresh filter (low usage)
  ambientTemp: 23,      // Optimal temperature
  lotVariability: 2,    // Low variability (consistent)
  chemicalDrift: 0,     // No drift
  humidity: 45,         // Optimal humidity
  equipmentMtbf: 100,   // Perfect reliability
}

// Generate dynamic insights based on actual data
export function generateInsights(
  lots: Lot[],
  dataSourceHealth: { source: string; keyMatchRate: number; status: string }[]
): { insights: string[]; focusArea: string } {
  const insights: string[] = []
  
  // 1. Find highest risk lot
  const highestRiskLot = lots.reduce((max, lot) => 
    lot.riskScore > max.riskScore ? lot : max, lots[0])
  
  if (highestRiskLot && highestRiskLot.riskLevel === "high") {
    insights.push(
      `${highestRiskLot.lotId}의 예측 불량률이 ${highestRiskLot.predictedDefectRate.toFixed(1)}%로 급상승. ${highestRiskLot.keyDriver}이(가) 주요 원인.`
    )
  }
  
  // 2. Calculate line-wise risk scores
  const lineRisks = lots.reduce((acc, lot) => {
    if (!acc[lot.line]) acc[lot.line] = { total: 0, count: 0 }
    acc[lot.line].total += lot.riskScore
    acc[lot.line].count++
    return acc
  }, {} as Record<string, { total: number; count: number }>)
  
  const lineAvgs = Object.entries(lineRisks).map(([line, data]) => ({
    line,
    avgScore: data.total / data.count,
  })).sort((a, b) => b.avgScore - a.avgScore)
  
  if (lineAvgs.length > 0 && lineAvgs[0].avgScore >= 50) {
    insights.push(
      `${lineAvgs[0].line}의 평균 Risk Score가 ${lineAvgs[0].avgScore.toFixed(0)}으로 가장 높음. 집중 모니터링 필요.`
    )
  }
  
  // 3. Check data source health
  const unhealthySources = dataSourceHealth.filter(d => d.status !== "healthy")
  if (unhealthySources.length > 0) {
    const source = unhealthySources[0]
    insights.push(
      `${source.source} 데이터 소스의 키 매칭률이 ${source.keyMatchRate.toFixed(1)}%로 하락. 스키마 업데이트 필요.`
    )
  }
  
  // 4. High risk lot count trend
  const highRiskCount = lots.filter(l => l.riskLevel === "high").length
  const highRiskRatio = (highRiskCount / lots.length) * 100
  if (highRiskRatio >= 15) {
    insights.push(
      `High Risk Lot 비율이 ${highRiskRatio.toFixed(1)}%로 기준치(15%)를 초과. 전반적 공정 점검 권장.`
    )
  }
  
  // 5. Filter usage warning
  const highFilterLots = lots.filter(l => l.parameters.filterUsage > 80)
  if (highFilterLots.length > 0) {
    insights.push(
      `${highFilterLots.length}개 Lot의 필터 사용률이 80% 이상. 필터 교체 일정 확인 필요.`
    )
  }
  
  // 6. Temperature deviation
  const tempDeviationLots = lots.filter(l => Math.abs(l.parameters.ambientTemp - 23) > 5)
  if (tempDeviationLots.length > 0) {
    insights.push(
      `${tempDeviationLots.length}개 Lot에서 온도 편차 감지 (적정 23°C 대비 ±5°C 초과). 냉각 시스템 점검 권장.`
    )
  }
  
  // 7. Equipment MTBF warning
  const lowMtbfLots = lots.filter(l => l.parameters.equipmentMtbf < 80)
  if (lowMtbfLots.length > 0) {
    insights.push(
      `${lowMtbfLots.length}개 Lot의 장비 MTBF가 80% 미만. 예방 정비 일정 검토 필요.`
    )
  }
  
  // 8. Average defect rate trend
  const avgDefectRate = lots.reduce((sum, l) => sum + l.predictedDefectRate, 0) / lots.length
  if (avgDefectRate > 10) {
    insights.push(
      `평균 예측 불량률이 ${avgDefectRate.toFixed(1)}%로 목표치(10%) 초과. 품질 개선 활동 강화 필요.`
    )
  }
  
  // Default insight if none generated
  if (insights.length === 0) {
    insights.push("현재 모든 지표가 정상 범위 내에 있습니다.")
  }
  
  // Focus area: recommend action for highest risk lot
  const focusArea = highestRiskLot && highestRiskLot.riskLevel === "high"
    ? `권고 집중 영역: ${highestRiskLot.lotId} ${highestRiskLot.keyDriver} 점검`
    : "권고 집중 영역: 현재 긴급 조치 필요 없음"
  
  return { insights, focusArea }
}

// Get lots with recent risk increase (comparing current vs historical)
export function getRecentRiskIncreaseLots(lots: Lot[], limit: number = 5): Array<{
  lot: Lot
  previousScore: number
  increase: number
}> {
  // Simulate historical data - in real app this would come from database
  // For now, we'll calculate based on parameters deviation from optimal
  const lotsWithIncrease = lots
    .filter(lot => lot.riskLevel === "high" || lot.riskLevel === "medium")
    .map(lot => {
      // Estimate previous score based on how far parameters are from baseline
      // Worse parameters = more recent deterioration
      const params = lot.parameters
      const deterioration = (
        (params.filterUsage - 50) / 50 * 0.3 +
        (Math.abs(params.ambientTemp - 23) / 15) * 0.2 +
        (params.lotVariability / 10) * 0.2 +
        (params.chemicalDrift / 10) * 0.15 +
        ((100 - params.equipmentMtbf) / 50) * 0.15
      )
      const previousScore = Math.max(10, lot.riskScore - Math.round(deterioration * 30))
      const increase = lot.riskScore - previousScore
      
      return { lot, previousScore, increase }
    })
    .filter(item => item.increase > 0)
    .sort((a, b) => b.increase - a.increase)
    .slice(0, limit)
  
  return lotsWithIncrease
}

export function simulateDefect(params: {
  baselinePredicted: number
  filterUsage: number
  ambientTemp: number
  lotVariability: number
  chemicalDrift: number
  humidity?: number
  equipmentMtbf?: number
  // Optional: pass lot's baseline params for accurate comparison
  lotBaselineParams?: {
    filterUsage: number
    ambientTemp: number
    lotVariability: number
    chemicalDrift: number
    humidity: number
    equipmentMtbf: number
  }
}): number {
  const { baselinePredicted, filterUsage, ambientTemp, lotVariability, chemicalDrift, humidity = 55, equipmentMtbf = 85, lotBaselineParams } = params

  // Use lot's actual baseline params if provided, otherwise use global defaults
  const bp = lotBaselineParams || BASELINE_PARAMS

  // Calculate effect based on DEVIATION from LOT's baseline (not global baseline)
  // Positive effect = improvement (reduces defect), Negative effect = worsening (increases defect)
  
  // Filter Usage: LOWER is better (optimal: 20)
  // Effect = how much we improved from lot's baseline toward optimal
  const filterEffect = (bp.filterUsage - filterUsage) / (bp.filterUsage - OPTIMAL_PARAMS.filterUsage + 1) * 0.25
  
  // Temperature: OPTIMAL is 23°C
  // Effect based on how much closer we are to optimal vs lot's baseline
  const lotTempDeviation = Math.abs(bp.ambientTemp - OPTIMAL_PARAMS.ambientTemp)
  const currentTempDeviation = Math.abs(ambientTemp - OPTIMAL_PARAMS.ambientTemp)
  const tempEffect = lotTempDeviation > 0 
    ? (lotTempDeviation - currentTempDeviation) / lotTempDeviation * 0.20
    : 0
  
  // Lot Variability: LOWER is better (optimal: 2)
  const lotVarRange = bp.lotVariability - OPTIMAL_PARAMS.lotVariability
  const lotEffect = lotVarRange > 0
    ? (bp.lotVariability - lotVariability) / lotVarRange * 0.18
    : 0
  
  // Chemical Drift: LOWER is better (optimal: 0)
  const chemRange = bp.chemicalDrift - OPTIMAL_PARAMS.chemicalDrift
  const chemEffect = chemRange > 0
    ? (bp.chemicalDrift - chemicalDrift) / chemRange * 0.15
    : 0
  
  // Humidity: OPTIMAL is 45%
  const lotHumidityDeviation = Math.abs(bp.humidity - OPTIMAL_PARAMS.humidity)
  const currentHumidityDeviation = Math.abs(humidity - OPTIMAL_PARAMS.humidity)
  const humidityEffect = lotHumidityDeviation > 0
    ? (lotHumidityDeviation - currentHumidityDeviation) / lotHumidityDeviation * 0.12
    : 0
  
  // Equipment MTBF: HIGHER is better (optimal: 100)
  const mtbfRange = OPTIMAL_PARAMS.equipmentMtbf - bp.equipmentMtbf
  const equipEffect = mtbfRange > 0
    ? (equipmentMtbf - bp.equipmentMtbf) / mtbfRange * 0.15
    : 0
  
  // Total effect (positive = improvement, negative = worsening)
  // Clamp each effect to prevent extreme values
  const totalEffect = Math.min(0.85, Math.max(-0.5,
    filterEffect + tempEffect + lotEffect + chemEffect + humidityEffect + equipEffect
  ))
  
  // Apply effect to baseline predicted defect rate
  const result = baselinePredicted * (1 - totalEffect)
  return Math.max(0.1, Math.round(result * 10) / 10)
}
