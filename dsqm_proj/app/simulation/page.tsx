"use client"

import { useState, useMemo } from "react"
import { PageHeader } from "@/components/page-header"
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
  const [filterUsage, setFilterUsage] = useState(90)
  const [ambientTemp, setAmbientTemp] = useState(28)
  const [lotVariability, setLotVariability] = useState(7)
  const [chemicalDrift, setChemicalDrift] = useState(4)
  const [simulated, setSimulated] = useState(false)
  const [scenarios, setScenarios] = useState(initialScenarios)

  const selectedLot = lots.find((l) => l.lotId === selectedLotId) || lots[0]

  const simulatedDefect = useMemo(() => {
    return simulateDefect({
      baselinePredicted: selectedLot.predictedDefectRate,
      filterUsage,
      ambientTemp,
      lotVariability,
      chemicalDrift,
    })
  }, [selectedLot.predictedDefectRate, filterUsage, ambientTemp, lotVariability, chemicalDrift])

  const simulatedRiskScore = Math.max(5, Math.round(simulatedDefect * 4))
  const riskDelta = simulatedRiskScore - selectedLot.riskScore
  const defectDelta = simulatedDefect - selectedLot.predictedDefectRate

  // Radar data: normalize each parameter to 0-100 scale
  const radarData = [
    { param: "Filter", baseline: 90, simulated: filterUsage, fullMark: 100 },
    { param: "Temp", baseline: ((28 - 15) / 25) * 100, simulated: ((ambientTemp - 15) / 25) * 100, fullMark: 100 },
    { param: "Lot Var", baseline: 70, simulated: lotVariability * 10, fullMark: 100 },
    { param: "Chem Drift", baseline: 40, simulated: chemicalDrift * 10, fullMark: 100 },
    { param: "Risk Score", baseline: selectedLot.riskScore, simulated: simulatedRiskScore, fullMark: 100 },
  ]

  // Area chart: defect rate sensitivity across filter usage
  const areaData = useMemo(() => {
    const points = []
    for (let filterVal = 0; filterVal <= 100; filterVal += 5) {
      const baseline = selectedLot.predictedDefectRate
      const sim = simulateDefect({
        baselinePredicted: baseline,
        filterUsage: filterVal,
        ambientTemp,
        lotVariability,
        chemicalDrift,
      })
      points.push({
        filterUsage: filterVal,
        baseline,
        simulated: sim,
      })
    }
    return points
  }, [selectedLot.predictedDefectRate, ambientTemp, lotVariability, chemicalDrift])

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

  const topActions = [
    { action: "Filter usage 30% 이하 유지", impact: "예측 불량률 최대 35% 감소", priority: "P0" },
    { action: "목표 온도 20°C 유지", impact: "예측 불량률 최대 25% 감소", priority: "P0" },
    { action: "불안정 Lot 격리 (Var < 3)", impact: "예측 불량률 최대 20% 감소", priority: "P1" },
  ]

  const handleSaveScenario = () => {
    const newScenario = {
      id: `SC-${String(scenarios.length + 1).padStart(3, "0")}`,
      name: `시나리오 ${scenarios.length + 1}`,
      lotId: selectedLotId,
      filterUsage,
      ambientTemp,
      lotVariability,
      chemicalDrift,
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Parameters</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0 space-y-5">
              <div>
                <div className="flex justify-between mb-2">
                  <Label className="text-xs text-foreground">Filter Usage (%)</Label>
                  <span className="text-xs font-mono text-foreground">{filterUsage}%</span>
                </div>
                <Slider value={[filterUsage]} onValueChange={([v]) => setFilterUsage(v)} min={0} max={100} step={5} />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <Label className="text-xs text-foreground">Ambient Temp (°C)</Label>
                  <span className="text-xs font-mono text-foreground">{ambientTemp}°C</span>
                </div>
                <Slider value={[ambientTemp]} onValueChange={([v]) => setAmbientTemp(v)} min={15} max={40} step={1} />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <Label className="text-xs text-foreground">Lot Variability (0-10)</Label>
                  <span className="text-xs font-mono text-foreground">{lotVariability}</span>
                </div>
                <Slider value={[lotVariability]} onValueChange={([v]) => setLotVariability(v)} min={0} max={10} step={1} />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <Label className="text-xs text-foreground">Chemical Drift (%)</Label>
                  <span className="text-xs font-mono text-foreground">{chemicalDrift}%</span>
                </div>
                <Slider value={[chemicalDrift]} onValueChange={([v]) => setChemicalDrift(v)} min={0} max={10} step={0.5} />
              </div>
              <Button className="w-full text-xs gap-1.5" onClick={() => setSimulated(true)}>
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
                    contentStyle={{
                      fontSize: 11,
                      borderRadius: 8,
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      color: "hsl(var(--foreground))",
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
              <RiskBadge level={riskScoreToLevel(simulatedRiskScore)} className="mt-1" />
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
              <CardTitle className="text-sm font-semibold text-foreground">Sensitivity Curve (Filter Usage)</CardTitle>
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
                  <XAxis dataKey="filterUsage" tick={{ fontSize: 10 }} unit="%" label={{ value: "Filter Usage %", position: "insideBottom", offset: -4, style: { fontSize: 10 } }} />
                  <YAxis tick={{ fontSize: 10 }} unit="%" />
                  <Tooltip
                    formatter={(v: number) => [`${v.toFixed(1)}%`, ""]}
                    contentStyle={{
                      fontSize: 11,
                      borderRadius: 8,
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <ReferenceLine x={filterUsage} stroke="hsl(var(--foreground))" strokeDasharray="3 3" strokeWidth={1} label={{ value: "Current", position: "top", style: { fontSize: 9, fill: "hsl(var(--muted-foreground))" } }} />
                  <Area type="monotone" dataKey="baseline" name="Baseline" stroke="#3b82f6" fill="url(#baselineGrad)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                  <Area type="monotone" dataKey="simulated" name="Simulated" stroke="#f59e0b" fill="url(#simulatedGrad)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">권고 조치 요약</CardTitle>
            </CardHeader>
            <CardContent className="px-0 pb-2 pt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">조치</TableHead>
                    <TableHead className="text-xs">예상 효과</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topActions.map((a, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-xs font-medium">{a.action}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{a.impact}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
