"use client"

import { PageHeader } from "@/components/page-header"
import { KpiCard } from "@/components/kpi-card"
import { RiskBadge, StatusBadge } from "@/components/risk-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Database,
  LineChart,
  ShieldAlert,
  Sparkles,
  Wrench,
} from "lucide-react"
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from "recharts"

const riskTrend = [
  { date: "08-19", score: 46, defect: 10.8 },
  { date: "08-25", score: 58, defect: 12.1 },
  { date: "08-31", score: 55, defect: 11.9 },
  { date: "09-06", score: 44, defect: 10.2 },
  { date: "09-12", score: 39, defect: 8.6 },
  { date: "09-18", score: 35, defect: 7.4 },
  { date: "09-24", score: 29, defect: 6.1 },
  { date: "09-30", score: 32, defect: 6.8 },
  { date: "10-06", score: 30, defect: 6.5 },
  { date: "10-12", score: 43, defect: 7.7 },
  { date: "10-18", score: 49, defect: 9.5 },
  { date: "10-24", score: 55, defect: 10.8 },
  { date: "10-30", score: 57, defect: 11.2 },
  { date: "11-05", score: 53, defect: 10.5 },
  { date: "11-14", score: 41, defect: 9.1 },
]

const riskDistribution = [
  { name: "High", count: 6, fill: "#dc2626" },
  { name: "Medium", count: 7, fill: "#f59e0b" },
  { name: "Low", count: 18, fill: "#059669" },
]

const highRiskLots = [
  { lotId: "LOT-2025-019", product: "HF-500", line: "Line D", riskLevel: "high" as const, riskScore: 97, predictedDefect: "25.6%", keyDriver: "Chemical concentration drift", status: "monitoring" },
  { lotId: "LOT-2025-011", product: "HF-800", line: "Line D", riskLevel: "high" as const, riskScore: 93, predictedDefect: "29.2%", keyDriver: "Chemical concentration drift", status: "monitoring" },
  { lotId: "LOT-2025-027", product: "HF-750", line: "Line D", riskLevel: "high" as const, riskScore: 90, predictedDefect: "22.4%", keyDriver: "Chemical concentration drift", status: "monitoring" },
  { lotId: "LOT-2025-001", product: "HF-999", line: "Line A", riskLevel: "high" as const, riskScore: 88, predictedDefect: "22.0%", keyDriver: "Filter degradation", status: "action_required" },
  { lotId: "LOT-2025-018", product: "HF-650", line: "Line C", riskLevel: "high" as const, riskScore: 79, predictedDefect: "16.4%", keyDriver: "Lot variability", status: "action_required" },
]

const sourceHealth = [
  { source: "MES", integration: 98, quality: 96, status: "healthy" },
  { source: "QMS", integration: 95, quality: 93, status: "healthy" },
  { source: "Equipment", integration: 88, quality: 78, status: "warning" },
  { source: "COA", integration: 91, quality: 89, status: "warning" },
  { source: "Lab", integration: 81, quality: 76, status: "error" },
]

const todaysInsights = [
  "LOT-2025-001의 예측 불량률이 22%로 급상승. 필터 교체 미실시가 주요 원인.",
  "Line A의 평균 Risk Score가 지난주 대비 15% 상승. 온도 관리 강화 필요.",
  "Equipment 데이터 소스의 키 매칭률이 78.3%로 하락. 스키마 업데이트 필요.",
]

const recentRiskLots = [
  { lotId: "LOT-2025-001", defect: "22.0%", level: "high" as const },
  { lotId: "LOT-2025-004", defect: "18.0%", level: "high" as const },
  { lotId: "LOT-2025-011", defect: "29.2%", level: "high" as const },
]

export default function DiagnosticPage() {
  return (
    <div>
      <PageHeader
        title="Data Diagnostic"
        subtitle="데이터 진단 및 품질 리스크 대시보드"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Data Diagnostic" }]}
        actions={
          <>
            <Button variant="outline" size="sm" className="text-xs">
              Export Report
            </Button>
            <Button size="sm" className="text-xs">
              권고 조치 보기
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        <KpiCard title="평균 불량률" value="6.0%" icon={BarChart3} trend={{ value: 1.2, label: "vs 지난주" }} subtitle="vs 지난주" />
        <KpiCard title="High Risk Lots" value="6" icon={ShieldAlert} subtitle="전체 30건 중" />
        <KpiCard title="평균 Risk Score" value="41" icon={LineChart} trend={{ value: 3.5, label: "vs 지난주" }} subtitle="vs 지난주" />
        <KpiCard title="Data Integration Rate" value="90.6%" icon={Database} subtitle="5개 소스 평균" />
        <KpiCard title="Model Accuracy" value="94.2%" icon={Activity} subtitle="Drift: 0.12" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold">Risk Trend (90일)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-3 pt-0">
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={riskTrend}>
                  <defs>
                    <linearGradient id="diagRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="diagDefect" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                    }}
                  />
                  <Area type="monotone" dataKey="score" name="Avg Risk Score" stroke="hsl(var(--chart-1))" fill="url(#diagRisk)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="defect" name="Predicted Defect %" stroke="hsl(var(--chart-2))" fill="url(#diagDefect)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <CardTitle className="text-sm font-semibold">High Risk Lots</CardTitle>
                <div className="flex items-center gap-2">
                  <Input placeholder="Lot ID, Product, Driver 검색..." className="h-8 text-xs w-[220px]" />
                  <Select defaultValue="all">
                    <SelectTrigger className="w-[100px] h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">전체</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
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
                      <TableHead className="text-xs">Risk Score</TableHead>
                      <TableHead className="text-xs">Predicted Defect</TableHead>
                      <TableHead className="text-xs">Key Driver</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {highRiskLots.map((lot) => (
                      <TableRow key={lot.lotId} className="hover:bg-muted/40">
                        <TableCell className="text-xs font-medium text-primary">{lot.lotId}</TableCell>
                        <TableCell className="text-xs">{lot.product}</TableCell>
                        <TableCell className="text-xs">{lot.line}</TableCell>
                        <TableCell className="text-xs"><RiskBadge level={lot.riskLevel} className="mr-2" />{lot.riskScore}</TableCell>
                        <TableCell className="text-xs">{lot.predictedDefect}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{lot.keyDriver}</TableCell>
                        <TableCell className="text-xs"><StatusBadge status={lot.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" />
                오늘의 인사이트
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <ul className="space-y-3 text-muted-foreground">
                {todaysInsights.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Separator className="my-4" />
              <button className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1">
                권고 집중 영역: LOT-2025-001 필터 교체 및 냉각 시스템 점검
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold">Risk 분포</CardTitle>
            </CardHeader>
            <CardContent className="pb-3 pt-0">
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={riskDistribution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {riskDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                최근 24시간 Risk 상승 Lot
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {recentRiskLots.map((lot) => (
                <div key={lot.lotId} className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-primary">{lot.lotId}</div>
                    <div className="text-xs text-muted-foreground">Predicted defect {lot.defect}</div>
                  </div>
                  <RiskBadge level={lot.level} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Wrench className="h-4 w-4 text-primary" />
                Data Source 진단
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {sourceHealth.map((item) => (
                <div key={item.source} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium">{item.source}</div>
                      <div className="text-xs text-muted-foreground">Integration {item.integration}% · Quality {item.quality}%</div>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <Progress value={item.integration} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
