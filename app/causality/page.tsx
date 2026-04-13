"use client"

import { useState, useMemo } from "react"
import { PageHeader } from "@/components/page-header"
import { ContextPrompt } from "@/components/context-prompt"
import { RiskBadge } from "@/components/risk-badge"
import { CausalGraph } from "@/components/causal-graph"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { lots, causalDriversForLot001 } from "@/lib/mock-data"
import { formatPercent, riskScoreToLevel, simulateDefect } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts"

export default function CausalityPage() {
  const [selectedLotId, setSelectedLotId] = useState("LOT-2025-001")
  const [lotSearch, setLotSearch] = useState("")
  const [scenario, setScenario] = useState<"baseline" | "after">("baseline")
  const [actionReplaceFilter, setActionReplaceFilter] = useState(false)
  const [actionMaintainTemp, setActionMaintainTemp] = useState(false)
  const [actionSegregateLot, setActionSegregateLot] = useState(false)

  const selectedLot = lots.find((l) => l.lotId === selectedLotId) || lots[0]

  const filteredLots = useMemo(() => {
    if (!lotSearch) return lots
    const s = lotSearch.toLowerCase()
    return lots.filter((l) => l.lotId.toLowerCase().includes(s) || l.productName.toLowerCase().includes(s))
  }, [lotSearch])

  const afterPredicted = useMemo(() => {
    let filterUsage = 90
    let ambientTemp = 28
    let lotVar = 7
    let chemDrift = 4
    if (actionReplaceFilter) filterUsage = 20
    if (actionMaintainTemp) ambientTemp = 20
    if (actionSegregateLot) lotVar = 2
    return simulateDefect({
      baselinePredicted: selectedLot.predictedDefectRate,
      filterUsage,
      ambientTemp,
      lotVariability: lotVar,
      chemicalDrift: chemDrift,
    })
  }, [actionReplaceFilter, actionMaintainTemp, actionSegregateLot, selectedLot.predictedDefectRate])

  const afterRiskScore = Math.max(5, Math.round(afterPredicted * 4))
  const afterRiskLevel = riskScoreToLevel(afterRiskScore)

  const handleRecalculate = () => {
    setScenario("after")
  }

  const comparisonData = [
    { name: "Current", value: selectedLot.currentDefectRate, fill: "#3b82f6" },
    { name: "Predicted", value: selectedLot.predictedDefectRate, fill: "#dc2626" },
    { name: "After Action", value: scenario === "after" ? afterPredicted : null, fill: "#059669" },
  ].filter((d) => d.value !== null)

  // Radar for driver impact visualization
  const driverRadarData = causalDriversForLot001.map((d) => ({
    name: d.name.replace("High ambient ", "Ambient ").replace(" degradation", "").replace(" concentration", ""),
    impact: d.impactPercent,
    fullMark: 25,
  }))

  return (
    <div>
      <PageHeader
        title="Quality Causality Agent"
        subtitle="인과관계 분석 및 Pre-Action 시뮬레이션"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Quality Causality" }]}
      />

      <ContextPrompt
        placeholder="예: LOT-2025-001의 주요 원인 분석해줘 / 온도가 Risk에 미치는 영향은? / 이번 주 Critical 이상 원인 분석해줘"
        className="mb-4"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Lot selector */}
        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Lot 선택</CardTitle>
              <Input
                placeholder="Lot ID 검색..."
                value={lotSearch}
                onChange={(e) => setLotSearch(e.target.value)}
                className="h-8 text-xs mt-2"
              />
            </CardHeader>
            <CardContent className="px-2 pb-2 pt-0">
              <ScrollArea className="h-[420px]">
                <div className="space-y-0.5">
                  {filteredLots.map((l) => (
                    <button
                      key={l.lotId}
                      onClick={() => { setSelectedLotId(l.lotId); setScenario("baseline") }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors ${
                        l.lotId === selectedLotId
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <span className="font-medium">{l.lotId}</span>
                      <RiskBadge level={l.riskLevel} />
                    </button>
                  ))}
                </div>
              </ScrollArea>
              <div className="mt-3 px-2 pb-2">
                <Label className="text-xs text-muted-foreground">Scenario</Label>
                <div className="flex gap-2 mt-1">
                  <Button
                    variant={scenario === "baseline" ? "default" : "outline"}
                    size="sm"
                    className="text-xs flex-1"
                    onClick={() => setScenario("baseline")}
                  >
                    Baseline
                  </Button>
                  <Button
                    variant={scenario === "after" ? "default" : "outline"}
                    size="sm"
                    className="text-xs flex-1"
                    onClick={() => setScenario("after")}
                  >
                    After Actions
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center: Causal graph */}
        <div className="lg:col-span-5">
          <Card className="h-full">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">
                Causal Graph - {selectedLot.lotId}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4 pt-0">
              <CausalGraph drivers={causalDriversForLot001} />
            </CardContent>
          </Card>
        </div>

        {/* Right: AI Recommendation */}
        <div className="lg:col-span-4">
          <Card className="h-full">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">AI Recommendation</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground">Predicted Defect</div>
                  <div className="text-lg font-bold text-red-500">
                    {scenario === "after" ? formatPercent(afterPredicted) : formatPercent(selectedLot.predictedDefectRate)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground">Risk Score</div>
                  <div className="text-lg font-bold text-foreground">
                    {scenario === "after" ? afterRiskScore : selectedLot.riskScore}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground">Risk Level</div>
                  <div className="mt-1">
                    <RiskBadge level={scenario === "after" ? afterRiskLevel : selectedLot.riskLevel} />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-foreground">필터 교체</Label>
                  <Switch checked={actionReplaceFilter} onCheckedChange={setActionReplaceFilter} />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-foreground">온도 20°C 유지</Label>
                  <Switch checked={actionMaintainTemp} onCheckedChange={setActionMaintainTemp} />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-foreground">불안정 Lot 격리</Label>
                  <Switch checked={actionSegregateLot} onCheckedChange={setActionSegregateLot} />
                </div>
              </div>

              <Button className="w-full text-xs" size="sm" onClick={handleRecalculate}>
                적용 후 재계산
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom: AS-IS vs TO-BE + Radar */}
      <div className="mt-4 grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-foreground">AS-IS vs TO-BE 비교</CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={comparisonData} margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} unit="%" />
                <Tooltip
                  formatter={(v: number) => [`${typeof v === "number" ? v.toFixed(1) : v}%`, "Defect Rate"]}
                  contentStyle={{
                    fontSize: 11,
                    borderRadius: 8,
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    color: "hsl(var(--foreground))",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="value" name="Defect Rate" radius={[4, 4, 0, 0]}>
                  {comparisonData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-muted-foreground text-center mt-2 italic">
              설비 정지가 아닌 점검 보조 지표로 활용하십시오.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-foreground">Driver Impact Radar</CardTitle>
          </CardHeader>
          <CardContent className="px-0 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={driverRadarData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid className="stroke-border" />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} />
                <PolarRadiusAxis tick={{ fontSize: 8 }} domain={[0, 25]} tickCount={5} />
                <Radar name="Impact %" dataKey="impact" stroke="#dc2626" fill="#dc2626" fillOpacity={0.2} strokeWidth={2} />
                <Tooltip
                  formatter={(v: number) => [`+${v}%`, "Impact"]}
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
      </div>
    </div>
  )
}
