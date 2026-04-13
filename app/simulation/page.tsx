"use client"

import { useState, useMemo, useEffect } from "react"
import { PageHeader } from "@/components/page-header"
import { ContextPrompt } from "@/components/context-prompt"
import { RiskBadge } from "@/components/risk-badge"
import { RiskGauge } from "@/components/risk-gauge"
import { KpiCard } from "@/components/kpi-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Save, Play, ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"
import { lots, savedScenarios as initialScenarios } from "@/lib/mock-data"
import { formatPercent, riskScoreToLevel, simulateDefect, formatDate, cn } from "@/lib/utils"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, Cell, ReferenceLine,
} from "recharts"

export default function SimulationPage() {
  const [selectedLotId, setSelectedLotId] = useState("LOT-2025-001")
  // Current slider values (for real-time preview in Radar Chart)
  const [filterUsage, setFilterUsage] = useState(90)
  const [ambientTemp, setAmbientTemp] = useState(28)
  const [lotVariability, setLotVariability] = useState(7)
  const [chemicalDrift, setChemicalDrift] = useState(4)
  const [humidity, setHumidity] = useState(55)
  const [equipmentMtbf, setEquipmentMtbf] = useState(85)
  
  // Simulated params (updated only when "Run Simulation" is clicked)
  const [simulatedParams, setSimulatedParams] = useState({
    filterUsage: 90,
    ambientTemp: 28,
    lotVariability: 7,
    chemicalDrift: 4,
    humidity: 55,
    equipmentMtbf: 85,
  })
  const [simulated, setSimulated] = useState(false)
  const [scenarios, setScenarios] = useState(initialScenarios)

  const selectedLot = lots.find((l) => l.lotId === selectedLotId) || lots[0]

  // Sync parameter sliders with selected LOT's parameters when LOT changes
  useEffect(() => {
    const lot = lots.find((l) => l.lotId === selectedLotId)
    if (lot?.parameters) {
      const params = lot.parameters
      setFilterUsage(params.filterUsage)
      setAmbientTemp(params.ambientTemp)
      setLotVariability(params.lotVariability)
      setChemicalDrift(params.chemicalDrift)
      setHumidity(params.humidity)
      setEquipmentMtbf(params.equipmentMtbf)
      // Also reset simulated params to baseline
      setSimulatedParams({
        filterUsage: params.filterUsage,
        ambientTemp: params.ambientTemp,
        lotVariability: params.lotVariability,
        chemicalDrift: params.chemicalDrift,
        humidity: params.humidity,
        equipmentMtbf: params.equipmentMtbf,
      })
      setSimulated(false) // Reset simulation state when LOT changes
    }
  }, [selectedLotId])

  // Calculate simulated defect based on simulatedParams (only updates on Run Simulation)
  const simulatedDefect = useMemo(() => {
    return simulateDefect({
      baselinePredicted: selectedLot.predictedDefectRate,
      filterUsage: simulatedParams.filterUsage,
      ambientTemp: simulatedParams.ambientTemp,
      lotVariability: simulatedParams.lotVariability,
      chemicalDrift: simulatedParams.chemicalDrift,
      humidity: simulatedParams.humidity,
      equipmentMtbf: simulatedParams.equipmentMtbf,
      lotBaselineParams: selectedLot.parameters,
    })
  }, [selectedLot.predictedDefectRate, simulatedParams, selectedLot.parameters])

  const simulatedRiskScore = Math.max(5, Math.round(simulatedDefect * 4))
  const riskDelta = simulatedRiskScore - selectedLot.riskScore
  const defectDelta = simulatedDefect - selectedLot.predictedDefectRate

  // Get baseline parameters from selected LOT
  const baselineParams = selectedLot.parameters || {
    filterUsage: 90,
    ambientTemp: 28,
    lotVariability: 7,
    chemicalDrift: 4,
    humidity: 55,
    equipmentMtbf: 85,
  }

  // Radar data: normalize each parameter to 0-100 scale
  // Higher value in chart = better condition (closer to optimal)
  // Optimal values: Filter 20%, Temp 23°C, Lot Var 2, Chem Drift 0%, Humidity 45%, MTBF 100%
  const radarData = [
    { 
      param: "Filter Health", 
      baseline: 100 - baselineParams.filterUsage,
      simulated: 100 - filterUsage,
      baselineRaw: `${baselineParams.filterUsage}%`,
      simulatedRaw: `${filterUsage}%`,
      fullMark: 100 
    },
    { 
      param: "Temp Control", 
      baseline: Math.max(0, 100 - Math.abs(baselineParams.ambientTemp - 23) * 10),
      simulated: Math.max(0, 100 - Math.abs(ambientTemp - 23) * 10),
      baselineRaw: `${baselineParams.ambientTemp}°C`,
      simulatedRaw: `${ambientTemp}°C`,
      fullMark: 100 
    },
    { 
      param: "Lot Stability", 
      baseline: 100 - baselineParams.lotVariability * 10,
      simulated: 100 - lotVariability * 10,
      baselineRaw: `${baselineParams.lotVariability}`,
      simulatedRaw: `${lotVariability}`,
      fullMark: 100 
    },
    { 
      param: "Chem Stability", 
      baseline: 100 - baselineParams.chemicalDrift * 10,
      simulated: 100 - chemicalDrift * 10,
      baselineRaw: `${baselineParams.chemicalDrift}%`,
      simulatedRaw: `${chemicalDrift}%`,
      fullMark: 100 
    },
    { 
      param: "Humidity", 
      baseline: Math.max(0, 100 - Math.abs(baselineParams.humidity - 45) * 3),
      simulated: Math.max(0, 100 - Math.abs(humidity - 45) * 3),
      baselineRaw: `${baselineParams.humidity}%`,
      simulatedRaw: `${humidity}%`,
      fullMark: 100 
    },
    { 
      param: "Equip MTBF", 
      baseline: baselineParams.equipmentMtbf,
      simulated: equipmentMtbf,
      baselineRaw: `${baselineParams.equipmentMtbf}%`,
      simulatedRaw: `${equipmentMtbf}%`,
      fullMark: 100 
    },
  ]

  // Sensitivity curve parameter selection
  const [sensitivityParam, setSensitivityParam] = useState<string>("filterUsage")
  
  const sensitivityOptions = [
    { value: "filterUsage", label: "Filter Usage", min: 0, max: 100, step: 5, unit: "%" },
    { value: "ambientTemp", label: "Ambient Temp", min: 15, max: 40, step: 1, unit: "°C" },
    { value: "lotVariability", label: "Lot Variability", min: 0, max: 10, step: 1, unit: "" },
    { value: "chemicalDrift", label: "Chemical Drift", min: 0, max: 10, step: 0.5, unit: "%" },
    { value: "humidity", label: "Humidity", min: 30, max: 80, step: 1, unit: "%" },
    { value: "equipmentMtbf", label: "Equipment MTBF", min: 50, max: 100, step: 1, unit: "%" },
  ]
  
  const selectedSensitivityOption = sensitivityOptions.find(o => o.value === sensitivityParam) || sensitivityOptions[0]

  // Area chart: defect rate sensitivity across selected parameter (uses simulatedParams)
  const areaData = useMemo(() => {
    const points = []
    const opt = selectedSensitivityOption
    const sp = simulatedParams
    for (let val = opt.min; val <= opt.max; val += opt.step) {
      const baseline = selectedLot.predictedDefectRate
      const sim = simulateDefect({
        baselinePredicted: baseline,
        filterUsage: sensitivityParam === "filterUsage" ? val : sp.filterUsage,
        ambientTemp: sensitivityParam === "ambientTemp" ? val : sp.ambientTemp,
        lotVariability: sensitivityParam === "lotVariability" ? val : sp.lotVariability,
        chemicalDrift: sensitivityParam === "chemicalDrift" ? val : sp.chemicalDrift,
        humidity: sensitivityParam === "humidity" ? val : sp.humidity,
        equipmentMtbf: sensitivityParam === "equipmentMtbf" ? val : sp.equipmentMtbf,
        lotBaselineParams: selectedLot.parameters,
      })
      points.push({
        paramValue: val,
        paramLabel: `${val}${opt.unit}`,
        baseline,
        simulated: sim,
      })
    }
    return points
  }, [selectedLot.predictedDefectRate, selectedLot.parameters, sensitivityParam, selectedSensitivityOption, simulatedParams])

  // Bar chart comparing baseline vs simulated for each factor contribution
  const impactData = [
    {
      name: "Baseline",
      value: selectedLot.predictedDefectRate,
      fill: "#3b82f6",
    },
    {
      name: "Simulated",
      value: simulatedDefect,
      fill: simulatedDefect < selectedLot.predictedDefectRate ? "#059669" : "#dc2626",
    },
  ]

  // Recommended target values for each parameter - targeting LOW risk level
  // Optimal values: Filter 20%, Temp 23°C, Lot Var 2, Chem Drift 0%, Humidity 45%, MTBF 100%
  const recommendedTargets = useMemo(() => {
    const bp = baselineParams
    // Target optimal values to achieve LOW risk
    return {
      filterUsage: bp.filterUsage > 25 ? 20 : null,        // Optimal: 20%
      ambientTemp: Math.abs(bp.ambientTemp - 23) > 2 ? 23 : null,  // Optimal: 23°C
      lotVariability: bp.lotVariability > 3 ? 2 : null,    // Optimal: 2
      chemicalDrift: bp.chemicalDrift > 1 ? 0 : null,      // Optimal: 0%
      humidity: Math.abs(bp.humidity - 45) > 5 ? 45 : null, // Optimal: 45%
      equipmentMtbf: bp.equipmentMtbf < 95 ? 100 : null,   // Optimal: 100%
    }
  }, [baselineParams])

  // Calculate expected Risk Score if all recommendations are implemented
  // Uses optimal target values for recommended params, keeps baseline for others
  const expectedOptimalDefect = useMemo(() => {
    const rt = recommendedTargets
    const bp = baselineParams
    // Apply ALL optimal values for maximum improvement calculation
    return simulateDefect({
      baselinePredicted: selectedLot.predictedDefectRate,
      filterUsage: rt.filterUsage ?? bp.filterUsage,
      ambientTemp: rt.ambientTemp ?? bp.ambientTemp,
      lotVariability: rt.lotVariability ?? bp.lotVariability,
      chemicalDrift: rt.chemicalDrift ?? bp.chemicalDrift,
      humidity: rt.humidity ?? bp.humidity,
      equipmentMtbf: rt.equipmentMtbf ?? bp.equipmentMtbf,
      lotBaselineParams: selectedLot.parameters,
    })
  }, [selectedLot.predictedDefectRate, recommendedTargets, baselineParams, selectedLot.parameters])

  const expectedOptimalRiskScore = Math.max(5, Math.round(expectedOptimalDefect * 4))
  const expectedOptimalLevel = riskScoreToLevel(expectedOptimalRiskScore)
  
  // Check if simulated params match recommended targets
  const allRecommendationsApplied = useMemo(() => {
    const rt = recommendedTargets
    const sp = simulatedParams
    return (
      (rt.filterUsage === null || sp.filterUsage <= rt.filterUsage) &&
      (rt.ambientTemp === null || Math.abs(sp.ambientTemp - rt.ambientTemp) <= 1) &&
      (rt.lotVariability === null || sp.lotVariability <= rt.lotVariability) &&
      (rt.chemicalDrift === null || sp.chemicalDrift <= rt.chemicalDrift) &&
      (rt.humidity === null || Math.abs(sp.humidity - rt.humidity) <= 2) &&
      (rt.equipmentMtbf === null || sp.equipmentMtbf >= rt.equipmentMtbf)
    )
  }, [recommendedTargets, simulatedParams])

  // Generate dynamic recommendations based on selected LOT's baseline parameters
  const topActions = useMemo(() => {
    const actions: { action: string; impact: string; priority: string; targetScore: number }[] = []
    const bp = baselineParams
    const rt = recommendedTargets
    
    // Helper to calculate risk score for specific parameter change
    const calcRiskScore = (params: Partial<typeof bp>) => {
      const defect = simulateDefect({
        baselinePredicted: selectedLot.predictedDefectRate,
        filterUsage: params.filterUsage ?? bp.filterUsage,
        ambientTemp: params.ambientTemp ?? bp.ambientTemp,
        lotVariability: params.lotVariability ?? bp.lotVariability,
        chemicalDrift: params.chemicalDrift ?? bp.chemicalDrift,
        humidity: params.humidity ?? bp.humidity,
        equipmentMtbf: params.equipmentMtbf ?? bp.equipmentMtbf,
        lotBaselineParams: selectedLot.parameters,
      })
      return Math.max(5, Math.round(defect * 4))
    }
    
    // Filter Usage recommendation (optimal: 20%)
    if (rt.filterUsage !== null) {
      const targetScore = calcRiskScore({ filterUsage: rt.filterUsage })
      actions.push({
        action: `Filter usage ${rt.filterUsage}% 이하로 감소`,
        impact: `Risk Score ${selectedLot.riskScore} → ${targetScore}`,
        priority: bp.filterUsage > 70 ? "P0" : "P1",
        targetScore
      })
    }
    
    // Temperature recommendation (optimal: 23°C)
    if (rt.ambientTemp !== null) {
      const targetScore = calcRiskScore({ ambientTemp: rt.ambientTemp })
      actions.push({
        action: bp.ambientTemp > 23 
          ? `온도 ${rt.ambientTemp}°C로 냉각` 
          : `온도 ${rt.ambientTemp}°C로 가열`,
        impact: `Risk Score ${selectedLot.riskScore} → ${targetScore}`,
        priority: Math.abs(bp.ambientTemp - 23) > 7 ? "P0" : "P1",
        targetScore
      })
    }
    
    // Lot Variability recommendation (optimal: 2)
    if (rt.lotVariability !== null) {
      const targetScore = calcRiskScore({ lotVariability: rt.lotVariability })
      actions.push({
        action: `Lot 변동성 ${rt.lotVariability} 이하로 안정화`,
        impact: `Risk Score ${selectedLot.riskScore} → ${targetScore}`,
        priority: bp.lotVariability > 7 ? "P0" : "P1",
        targetScore
      })
    }
    
    // Chemical Drift recommendation (optimal: 0%)
    if (rt.chemicalDrift !== null) {
      const targetScore = calcRiskScore({ chemicalDrift: rt.chemicalDrift })
      actions.push({
        action: `Chemical Drift ${rt.chemicalDrift}% 이하로 조정`,
        impact: `Risk Score ${selectedLot.riskScore} → ${targetScore}`,
        priority: bp.chemicalDrift > 6 ? "P0" : "P1",
        targetScore
      })
    }
    
    // Humidity recommendation (optimal: 45%)
    if (rt.humidity !== null) {
      const targetScore = calcRiskScore({ humidity: rt.humidity })
      actions.push({
        action: bp.humidity > 45 
          ? `습도 ${rt.humidity}%로 감소` 
          : `습도 ${rt.humidity}%로 증가`,
        impact: `Risk Score ${selectedLot.riskScore} → ${targetScore}`,
        priority: Math.abs(bp.humidity - 45) > 20 ? "P0" : "P1",
        targetScore
      })
    }
    
    // Equipment MTBF recommendation (optimal: 100%)
    if (rt.equipmentMtbf !== null) {
      const targetScore = calcRiskScore({ equipmentMtbf: rt.equipmentMtbf })
      actions.push({
        action: `장비 MTBF ${rt.equipmentMtbf}% 이상으로 개선`,
        impact: `Risk Score ${selectedLot.riskScore} → ${targetScore}`,
        priority: bp.equipmentMtbf < 75 ? "P0" : "P1",
        targetScore
      })
    }
    
    // Sort by priority (P0 first) then by impact (largest score reduction)
    return actions.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority.localeCompare(b.priority)
      return a.targetScore - b.targetScore
    })
  }, [baselineParams, recommendedTargets, selectedLot.predictedDefectRate, selectedLot.riskScore])

  // Separate P0 (required) and P1 (optional) actions
  const requiredActions = topActions.filter(a => a.priority === "P0")
  const optionalActions = topActions.filter(a => a.priority === "P1")

  const handleSaveScenario = () => {
    const newScenario = {
      id: `SC-${String(scenarios.length + 1).padStart(3, "0")}`,
      name: `시나리오 ${scenarios.length + 1}`,
      lotId: selectedLotId,
      filterUsage: simulatedParams.filterUsage,
      ambientTemp: simulatedParams.ambientTemp,
      lotVariability: simulatedParams.lotVariability,
      chemicalDrift: simulatedParams.chemicalDrift,
      humidity: simulatedParams.humidity,
      equipmentMtbf: simulatedParams.equipmentMtbf,
      simulatedDefect,
      createdAt: new Date().toISOString().split("T")[0],
    }
    setScenarios([newScenario, ...scenarios])
  }

  return (
    <div>
      <PageHeader
        title="What-if Simulation"
        subtitle="공정 파라미터 변동에 따른 불량률 예측 시뮬레이션"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Simulation" }]}
      />

      <ContextPrompt
        placeholder="예: 필터 사용률 50%로 낮추면 불량률 어떻게 변해? / 온도 20°C 유지 시 Risk Score 예측해줘 / 최적 파라미터 조합 추천해줘"
        className="mb-4"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Controls */}
        <div className="lg:col-span-3 space-y-4">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Baseline Lot</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              <Select value={selectedLotId} onValueChange={(v) => { setSelectedLotId(v); setSimulated(false) }}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {lots.slice(0, 15).map((l) => (
                    <SelectItem key={l.lotId} value={l.lotId} className="text-xs">
                      {l.lotId} ({l.productName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="mt-3 p-2.5 rounded-md bg-muted/50 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Predicted Defect</span>
                  <span className="font-semibold text-foreground">{formatPercent(selectedLot.predictedDefectRate)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Risk Score</span>
                  <span className="font-semibold text-foreground">{selectedLot.riskScore}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Risk Level</span>
                  <RiskBadge level={selectedLot.riskLevel} />
                </div>
              </div>
              {/* Baseline Parameters Summary */}
              <div className="mt-2 p-2 rounded-md bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                <p className="text-[10px] font-medium text-blue-700 dark:text-blue-400 mb-1.5">Baseline Parameters</p>
                <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px]">
                  <span className="text-muted-foreground">Filter:</span>
                  <span className="font-mono text-foreground">{baselineParams.filterUsage}%</span>
                  <span className="text-muted-foreground">Temp:</span>
                  <span className="font-mono text-foreground">{baselineParams.ambientTemp}°C</span>
                  <span className="text-muted-foreground">Lot Var:</span>
                  <span className="font-mono text-foreground">{baselineParams.lotVariability}</span>
                  <span className="text-muted-foreground">Chem Drift:</span>
                  <span className="font-mono text-foreground">{baselineParams.chemicalDrift}%</span>
                  <span className="text-muted-foreground">Humidity:</span>
                  <span className="font-mono text-foreground">{baselineParams.humidity}%</span>
                  <span className="text-muted-foreground">MTBF:</span>
                  <span className="font-mono text-foreground">{baselineParams.equipmentMtbf}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Parameters</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">Adjust parameters to simulate defect rate changes</p>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0 space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <Label className="text-xs text-foreground">Filter Usage</Label>
                  <span className="text-xs font-mono text-foreground">{filterUsage}%</span>
                </div>
                <div className="relative">
                  <Slider value={[filterUsage]} onValueChange={([v]) => setFilterUsage(v)} min={0} max={100} step={5} />
                  {recommendedTargets.filterUsage !== null && (
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-emerald-500 rounded-full pointer-events-none"
                      style={{ left: `${recommendedTargets.filterUsage}%` }}
                      title={`권고: ${recommendedTargets.filterUsage}%`}
                    />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {recommendedTargets.filterUsage !== null 
                    ? <span>권고: <span className="text-emerald-600 font-medium">{recommendedTargets.filterUsage}%</span> 이하</span>
                    : "적정 수준 유지 중"}
                </p>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <Label className="text-xs text-foreground">Ambient Temp</Label>
                  <span className="text-xs font-mono text-foreground">{ambientTemp}°C</span>
                </div>
                <div className="relative">
                  <Slider value={[ambientTemp]} onValueChange={([v]) => setAmbientTemp(v)} min={15} max={40} step={1} />
                  {recommendedTargets.ambientTemp !== null && (
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-emerald-500 rounded-full pointer-events-none"
                      style={{ left: `${((recommendedTargets.ambientTemp - 15) / 25) * 100}%` }}
                      title={`권고: ${recommendedTargets.ambientTemp}°C`}
                    />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {recommendedTargets.ambientTemp !== null 
                    ? <span>권고: <span className="text-emerald-600 font-medium">{recommendedTargets.ambientTemp}°C</span></span>
                    : "적정 수준 유지 중"}
                </p>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <Label className="text-xs text-foreground">Lot Variability</Label>
                  <span className="text-xs font-mono text-foreground">{lotVariability}</span>
                </div>
                <div className="relative">
                  <Slider value={[lotVariability]} onValueChange={([v]) => setLotVariability(v)} min={0} max={10} step={1} />
                  {recommendedTargets.lotVariability !== null && (
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-emerald-500 rounded-full pointer-events-none"
                      style={{ left: `${recommendedTargets.lotVariability * 10}%` }}
                      title={`권고: ${recommendedTargets.lotVariability}`}
                    />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {recommendedTargets.lotVariability !== null 
                    ? <span>권고: <span className="text-emerald-600 font-medium">{recommendedTargets.lotVariability}</span> 이하</span>
                    : "적정 수준 유지 중"}
                </p>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <Label className="text-xs text-foreground">Chemical Drift</Label>
                  <span className="text-xs font-mono text-foreground">{chemicalDrift}%</span>
                </div>
                <div className="relative">
                  <Slider value={[chemicalDrift]} onValueChange={([v]) => setChemicalDrift(v)} min={0} max={10} step={0.5} />
                  {recommendedTargets.chemicalDrift !== null && (
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-emerald-500 rounded-full pointer-events-none"
                      style={{ left: `${recommendedTargets.chemicalDrift * 10}%` }}
                      title={`권고: ${recommendedTargets.chemicalDrift}%`}
                    />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {recommendedTargets.chemicalDrift !== null 
                    ? <span>권고: <span className="text-emerald-600 font-medium">{recommendedTargets.chemicalDrift}%</span> 이하</span>
                    : "적정 수준 유지 중"}
                </p>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <Label className="text-xs text-foreground">Humidity</Label>
                  <span className="text-xs font-mono text-foreground">{humidity}%</span>
                </div>
                <div className="relative">
                  <Slider value={[humidity]} onValueChange={([v]) => setHumidity(v)} min={30} max={80} step={1} />
                  {recommendedTargets.humidity !== null && (
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-emerald-500 rounded-full pointer-events-none"
                      style={{ left: `${((recommendedTargets.humidity - 30) / 50) * 100}%` }}
                      title={`권고: ${recommendedTargets.humidity}%`}
                    />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {recommendedTargets.humidity !== null 
                    ? <span>권고: <span className="text-emerald-600 font-medium">{recommendedTargets.humidity}%</span></span>
                    : "적정 수준 유지 중"}
                </p>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <Label className="text-xs text-foreground">Equipment MTBF</Label>
                  <span className="text-xs font-mono text-foreground">{equipmentMtbf}%</span>
                </div>
                <div className="relative">
                  <Slider value={[equipmentMtbf]} onValueChange={([v]) => setEquipmentMtbf(v)} min={50} max={100} step={1} />
                  {recommendedTargets.equipmentMtbf !== null && (
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-emerald-500 rounded-full pointer-events-none"
                      style={{ left: `${((recommendedTargets.equipmentMtbf - 50) / 50) * 100}%` }}
                      title={`권고: ${recommendedTargets.equipmentMtbf}%`}
                    />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {recommendedTargets.equipmentMtbf !== null 
                    ? <span>권고: <span className="text-emerald-600 font-medium">{recommendedTargets.equipmentMtbf}%</span> 이상</span>
                    : "적정 수준 유지 중"}
                </p>
              </div>
              <Button 
                className="w-full text-xs gap-1.5" 
                onClick={() => {
                  setSimulatedParams({
                    filterUsage,
                    ambientTemp,
                    lotVariability,
                    chemicalDrift,
                    humidity,
                    equipmentMtbf,
                  })
                  setSimulated(true)
                }}
              >
                <Play className="h-3.5 w-3.5" /> Run Simulation
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Center: Results */}
        <div className="lg:col-span-5 space-y-4">
          {/* KPI strip */}
          <div className="grid grid-cols-3 gap-3">
            <KpiCard
              title="Baseline"
              value={formatPercent(selectedLot.predictedDefectRate)}
              subtitle="현재 예측 불량률"
            />
            <KpiCard
              title="Simulated"
              value={formatPercent(simulatedDefect)}
              subtitle={simulated ? "시뮬레이션 결과" : "실시간 계산"}
              className={cn(simulatedDefect < selectedLot.predictedDefectRate ? "border-emerald-500/30" : "border-red-500/30")}
            />
            <KpiCard
              title="Delta"
              value={
                <span className={cn("flex items-center gap-1", riskDelta < 0 ? "text-emerald-500" : riskDelta > 0 ? "text-red-500" : "text-muted-foreground")}>
                  {riskDelta < 0 ? <ArrowDownRight className="h-4 w-4" /> : riskDelta > 0 ? <ArrowUpRight className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                  {riskDelta >= 0 ? "+" : ""}{riskDelta}
                </span>
              }
              subtitle={`Score: ${selectedLot.riskScore} → ${simulatedRiskScore}`}
              className={cn(riskDelta < 0 ? "border-emerald-500/30" : "border-red-500/30")}
            />
          </div>

          {/* Radar: Multi-parameter comparison */}
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Parameter Comparison (Radar)</CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-2 pt-0">
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                  <PolarGrid className="stroke-border" />
                  <PolarAngleAxis dataKey="param" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                  <PolarRadiusAxis tick={{ fontSize: 8 }} domain={[0, 100]} tickCount={5} className="text-muted-foreground" />
                  <Radar name="Baseline" dataKey="baseline" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={2} />
                  <Radar name="Simulated" dataKey="simulated" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} strokeWidth={2} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null
                      const data = payload[0]?.payload
                      if (!data) return null
                      return (
                        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-xs">
                          <div className="font-semibold text-gray-900 mb-2">{data.param}</div>
                          <div className="space-y-1">
                            <div className="flex justify-between gap-4">
                              <span className="text-blue-600">Baseline:</span>
                              <span className="font-mono text-gray-900">{data.baselineRaw}</span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-amber-600">Simulated:</span>
                              <span className="font-mono text-gray-900">{data.simulatedRaw}</span>
                            </div>
                          </div>
                        </div>
                      )
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Gauge + Baseline vs Simulated bar */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="flex flex-col items-center py-4">
              <RiskGauge score={simulatedRiskScore} size={160} />
            </Card>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4">
                <CardTitle className="text-xs font-semibold text-foreground">Defect Rate</CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-2 pt-0">
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={impactData} margin={{ left: 0, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} unit="%" />
                    <Tooltip
                      formatter={(v: number) => [`${v.toFixed(1)}%`, "Defect Rate"]}
                      contentStyle={{
                        fontSize: 11,
                        borderRadius: 8,
                        backgroundColor: "hsl(var(--card))",
                        borderColor: "hsl(var(--border))",
                        color: "hsl(var(--foreground))",
                      }}
                    />
                    <Bar dataKey="value" name="Defect Rate" radius={[4, 4, 0, 0]} barSize={40}>
                      {impactData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right: Sensitivity curve & actions */}
        <div className="lg:col-span-4 space-y-4">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-foreground">Sensitivity Curve</CardTitle>
                <Select value={sensitivityParam} onValueChange={setSensitivityParam}>
                  <SelectTrigger className="h-7 w-[140px] text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sensitivityOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="text-xs">
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="px-2 pb-3 pt-0">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={areaData}>
                  <defs>
                    <linearGradient id="baselineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="simulatedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis 
                    dataKey="paramValue" 
                    tick={{ fontSize: 10 }} 
                    tickFormatter={(v) => `${v}${selectedSensitivityOption.unit}`}
                    label={{ value: selectedSensitivityOption.label, position: "insideBottom", offset: -4, style: { fontSize: 10 } }} 
                  />
                  <YAxis tick={{ fontSize: 10 }} unit="%" />
                  <Tooltip
                    formatter={(v: number) => [`${v.toFixed(1)}%`, ""]}
                    labelFormatter={(v) => `${selectedSensitivityOption.label}: ${v}${selectedSensitivityOption.unit}`}
                    contentStyle={{
                      fontSize: 11,
                      borderRadius: 8,
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <ReferenceLine 
                    x={sensitivityParam === "filterUsage" ? simulatedParams.filterUsage : 
                       sensitivityParam === "ambientTemp" ? simulatedParams.ambientTemp :
                       sensitivityParam === "lotVariability" ? simulatedParams.lotVariability :
                       sensitivityParam === "chemicalDrift" ? simulatedParams.chemicalDrift :
                       sensitivityParam === "humidity" ? simulatedParams.humidity : simulatedParams.equipmentMtbf} 
                    stroke="hsl(var(--foreground))" 
                    strokeDasharray="3 3" 
                    strokeWidth={1} 
                    label={{ value: "Simulated", position: "top", style: { fontSize: 9, fill: "hsl(var(--muted-foreground))" } }} 
                  />
                  <Area type="monotone" dataKey="baseline" name="Baseline" stroke="#3b82f6" fill="url(#baselineGrad)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                  <Area type="monotone" dataKey="simulated" name="Simulated" stroke="#f59e0b" fill="url(#simulatedGrad)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-foreground">권고 조치 요약</CardTitle>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400 font-medium">
                  목표: LOW
                </span>
              </div>
              {topActions.length > 0 && (
                <div className="mt-2 space-y-2">
                  <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-md border border-emerald-200 dark:border-emerald-800">
                    <p className="text-xs text-emerald-700 dark:text-emerald-400">
                      모든 권고 이행 시: <span className="font-semibold">Risk Score {selectedLot.riskScore} → {expectedOptimalRiskScore}</span>
                      <RiskBadge level={expectedOptimalLevel} className="ml-2" />
                    </p>
                  </div>
                  <div className={cn(
                    "p-2 rounded-md border",
                    allRecommendationsApplied 
                      ? "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800" 
                      : "bg-muted/50 border-border"
                  )}>
                    <p className="text-xs text-muted-foreground">
                      현재 시뮬레이션: <span className="font-semibold text-foreground">Risk Score {simulatedRiskScore}</span>
                      <RiskBadge level={riskScoreToLevel(simulatedRiskScore)} className="ml-2" />
                      {allRecommendationsApplied && (
                        <span className="ml-2 text-blue-600 dark:text-blue-400 font-medium">- 권고 충족</span>
                      )}
                    </p>
                  </div>
                </div>
              )}
            </CardHeader>
            <CardContent className="px-0 pb-2 pt-0">
              {topActions.length > 0 ? (
                <div className="space-y-3">
                  {/* Required Actions (P0) */}
                  {requiredActions.length > 0 && (
                    <div>
                      <div className="px-4 py-1.5 bg-red-50 dark:bg-red-950/30 border-y border-red-200 dark:border-red-800">
                        <span className="text-[10px] font-semibold text-red-700 dark:text-red-400">필수 조치 (P0)</span>
                      </div>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs">조치</TableHead>
                            <TableHead className="text-xs">예상 효과</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {requiredActions.map((a, i) => (
                            <TableRow key={i}>
                              <TableCell className="text-xs font-medium">{a.action}</TableCell>
                              <TableCell className="text-xs">
                                <span className={cn(
                                  "font-medium",
                                  a.targetScore < selectedLot.riskScore ? "text-emerald-600" : "text-muted-foreground"
                                )}>
                                  {a.impact}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                  
                  {/* Optional Actions (P1) */}
                  {optionalActions.length > 0 && (
                    <div>
                      <div className="px-4 py-1.5 bg-amber-50 dark:bg-amber-950/30 border-y border-amber-200 dark:border-amber-800">
                        <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400">선택 조치 (P1)</span>
                      </div>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs">조치</TableHead>
                            <TableHead className="text-xs">예상 효과</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {optionalActions.map((a, i) => (
                            <TableRow key={i}>
                              <TableCell className="text-xs font-medium text-muted-foreground">{a.action}</TableCell>
                              <TableCell className="text-xs">
                                <span className={cn(
                                  "font-medium",
                                  a.targetScore < selectedLot.riskScore ? "text-emerald-600" : "text-muted-foreground"
                                )}>
                                  {a.impact}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              ) : (
                <div className="px-4 py-6 text-center">
                  <p className="text-xs text-muted-foreground">모든 파라미터가 적정 수준입니다.</p>
                  <p className="text-xs text-emerald-600 mt-1">추가 조치가 필요하지 않습니다.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom: Saved Scenarios */}
      <Card className="mt-4">
        <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground">Saved Scenarios</CardTitle>
          <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={handleSaveScenario}>
            <Save className="h-3.5 w-3.5" /> Save Scenario
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-2 pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">ID</TableHead>
                <TableHead className="text-xs">Name</TableHead>
                <TableHead className="text-xs">Lot</TableHead>
                <TableHead className="text-xs">Filter %</TableHead>
                <TableHead className="text-xs">Temp °C</TableHead>
                <TableHead className="text-xs">Variability</TableHead>
                <TableHead className="text-xs">Chem Drift</TableHead>
                <TableHead className="text-xs">Humidity</TableHead>
                <TableHead className="text-xs">MTBF</TableHead>
                <TableHead className="text-xs">Simulated Defect</TableHead>
                <TableHead className="text-xs">Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scenarios.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="text-xs font-medium">{s.id}</TableCell>
                  <TableCell className="text-xs">{s.name}</TableCell>
                  <TableCell className="text-xs">{s.lotId}</TableCell>
                  <TableCell className="text-xs">{s.filterUsage}%</TableCell>
                  <TableCell className="text-xs">{s.ambientTemp}°C</TableCell>
                  <TableCell className="text-xs">{s.lotVariability}</TableCell>
                  <TableCell className="text-xs">{s.chemicalDrift}%</TableCell>
                  <TableCell className="text-xs">{s.humidity}%</TableCell>
                  <TableCell className="text-xs">{s.equipmentMtbf}%</TableCell>
                  <TableCell className="text-xs font-medium">{formatPercent(s.simulatedDefect)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatDate(s.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
