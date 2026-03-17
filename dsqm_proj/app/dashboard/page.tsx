"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { KpiCard } from "@/components/kpi-card"
import { RiskBadge, StatusBadge } from "@/components/risk-badge"
import { InsightPanel } from "@/components/insight-panel"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertTriangle, BarChart3, Database, Cpu, TrendingUp } from "lucide-react"
import { lots, riskTrend, modelInfo, dataSourceHealth } from "@/lib/mock-data"
import { formatPercent } from "@/lib/utils"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, Cell,
} from "recharts"

export default function DashboardPage() {
  const [search, setSearch] = useState("")
  const [riskFilter, setRiskFilter] = useState<string>("all")
  const [sortField, setSortField] = useState<"riskScore" | "predictedDefectRate">("riskScore")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")

  const highRiskLots = lots.filter((l) => l.riskLevel === "high")
  const avgDefectRate = lots.reduce((a, b) => a + b.currentDefectRate, 0) / lots.length
  const avgRiskScore = Math.round(lots.reduce((a, b) => a + b.riskScore, 0) / lots.length)
  const dataIntegrationRate =
    dataSourceHealth.reduce((a, b) => a + b.keyMatchRate, 0) / dataSourceHealth.length

  // Risk distribution for bar chart
  const riskDistribution = [
    { name: "High", count: lots.filter((l) => l.riskLevel === "high").length, fill: "#dc2626" },
    { name: "Medium", count: lots.filter((l) => l.riskLevel === "medium").length, fill: "#f59e0b" },
    { name: "Low", count: lots.filter((l) => l.riskLevel === "low").length, fill: "#059669" },
  ]

  const filteredLots = useMemo(() => {
    let result = [...lots]
    if (search) {
      const s = search.toLowerCase()
      result = result.filter(
        (l) =>
          l.lotId.toLowerCase().includes(s) ||
          l.productName.toLowerCase().includes(s) ||
          l.keyDriver.toLowerCase().includes(s)
      )
    }
    if (riskFilter !== "all") {
      result = result.filter((l) => l.riskLevel === riskFilter)
    }
    result.sort((a, b) => {
      const av = a[sortField]
      const bv = b[sortField]
      return sortDir === "desc" ? bv - av : av - bv
    })
    return result.slice(0, 15)
  }, [search, riskFilter, sortField, sortDir])

  const unhealthySources = dataSourceHealth.filter((d) => d.status !== "healthy")

  const toggleSort = (field: "riskScore" | "predictedDefectRate") => {
    if (sortField === field) {
      setSortDir(sortDir === "desc" ? "asc" : "desc")
    } else {
      setSortField(field)
      setSortDir("desc")
    }
  }

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="품질 리스크 종합 현황판"
        breadcrumbs={[{ label: "Dashboard" }]}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        <KpiCard
          title="평균 불량률"
          value={formatPercent(avgDefectRate)}
          icon={BarChart3}
          trend={{ value: 1.2, label: "vs 지난주" }}
          subtitle="vs 지난주"
        />
        <KpiCard
          title="High Risk Lots"
          value={highRiskLots.length}
          icon={AlertTriangle}
          subtitle={`전체 ${lots.length}건 중`}
        />
        <KpiCard
          title="평균 Risk Score"
          value={avgRiskScore}
          icon={TrendingUp}
          trend={{ value: 3.5, label: "vs 지난주" }}
          subtitle="vs 지난주"
        />
        <KpiCard
          title="Data Integration Rate"
          value={formatPercent(dataIntegrationRate)}
          icon={Database}
          subtitle="5개 소스 평균"
        />
        <KpiCard
          title="Model Accuracy"
          value={formatPercent(modelInfo.accuracy)}
          icon={Cpu}
          subtitle={`Drift: ${modelInfo.driftScore}`}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Left 2 columns */}
        <div className="xl:col-span-2 space-y-4">
          {/* Risk Trend Chart */}
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Risk Trend (90일)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-3 pt-0">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={riskTrend}>
                  <defs>
                    <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="defectGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(v: string) => v.slice(5)}
                    className="text-muted-foreground"
                  />
                  <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area
                    type="monotone"
                    dataKey="avgRiskScore"
                    name="Avg Risk Score"
                    stroke="hsl(var(--chart-1))"
                    fill="url(#riskGrad)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgPredictedDefect"
                    name="Predicted Defect %"
                    stroke="hsl(var(--chart-2))"
                    fill="url(#defectGrad)"
                    strokeWidth={2}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* High Risk Lots Table */}
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">High Risk Lots</CardTitle>
              <div className="flex items-center gap-2 mt-2">
                <Input
                  placeholder="Lot ID, Product, Driver 검색..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-8 text-xs max-w-[220px]"
                />
                <Select value={riskFilter} onValueChange={setRiskFilter}>
                  <SelectTrigger className="w-[100px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-2 pt-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Lot ID</TableHead>
                      <TableHead className="text-xs">Product</TableHead>
                      <TableHead className="text-xs">Line</TableHead>
                      <TableHead
                        className="text-xs cursor-pointer select-none"
                        onClick={() => toggleSort("riskScore")}
                      >
                        Risk Score {sortField === "riskScore" ? (sortDir === "desc" ? "↓" : "↑") : ""}
                      </TableHead>
                      <TableHead
                        className="text-xs cursor-pointer select-none"
                        onClick={() => toggleSort("predictedDefectRate")}
                      >
                        Predicted Defect {sortField === "predictedDefectRate" ? (sortDir === "desc" ? "↓" : "↑") : ""}
                      </TableHead>
                      <TableHead className="text-xs">Key Driver</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLots.map((lot) => (
                      <TableRow key={lot.lotId} className="cursor-pointer hover:bg-muted/50">
                        <TableCell className="text-xs font-medium">
                          <Link href={`/lots/${lot.lotId}`} className="text-primary hover:underline">
                            {lot.lotId}
                          </Link>
                        </TableCell>
                        <TableCell className="text-xs">{lot.productName}</TableCell>
                        <TableCell className="text-xs">{lot.line}</TableCell>
                        <TableCell className="text-xs">
                          <RiskBadge level={lot.riskLevel} />
                          <span className="ml-1.5">{lot.riskScore}</span>
                        </TableCell>
                        <TableCell className="text-xs">{formatPercent(lot.predictedDefectRate)}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{lot.keyDriver}</TableCell>
                        <TableCell className="text-xs">
                          <StatusBadge status={lot.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          <InsightPanel
            title="오늘의 인사이트"
            insights={[
              "LOT-2025-001의 예측 불량률이 22%로 급상승. 필터 교체 미실시가 주요 원인.",
              "Line A의 평균 Risk Score가 지난주 대비 15% 상승. 온도 관리 강화 필요.",
              "Equipment 데이터 소스의 키 매칭률이 78.3%로 하락. 스키마 업데이트 필요.",
            ]}
            focusArea="권고 집중 영역: LOT-2025-001 필터 교체 및 냉각 시스템 점검"
          />

          {/* Risk Distribution chart */}
          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Risk 분포</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-3 pt-0">
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={riskDistribution} margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                  <Tooltip
                    formatter={(v: number) => [`${v}건`, "Lots"]}
                    contentStyle={{
                      fontSize: 11,
                      borderRadius: 8,
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Bar dataKey="count" name="Lots" radius={[4, 4, 0, 0]} barSize={36}>
                    {riskDistribution.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent 24h alerts */}
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                최근 24시간 Risk 상승 Lot
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              <div className="space-y-2">
                {highRiskLots.slice(0, 5).map((lot) => (
                  <div key={lot.lotId} className="flex items-center justify-between text-xs">
                    <Link href={`/lots/${lot.lotId}`} className="text-primary hover:underline font-medium">
                      {lot.lotId}
                    </Link>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">{formatPercent(lot.predictedDefectRate)}</span>
                      <RiskBadge level="high" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Data sync alerts */}
          {unhealthySources.length > 0 && (
            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                  <Database className="h-4 w-4 text-amber-500" />
                  데이터 동기화 이상
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 pt-0">
                <div className="space-y-2">
                  {unhealthySources.map((ds) => (
                    <div key={ds.source} className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">{ds.source}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">매칭률 {formatPercent(ds.keyMatchRate)}</span>
                        <StatusBadge status={ds.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
