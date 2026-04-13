"use client"

import { useState, useMemo } from "react"
import { PageHeader } from "@/components/page-header"
import { ContextPrompt } from "@/components/context-prompt"
import { StatusBadge, RiskBadge } from "@/components/risk-badge"
import { KpiCard } from "@/components/kpi-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, CheckCircle, AlertTriangle, Database, Key, FileSearch, Layers } from "lucide-react"
import { dataSourceHealth, keyMappingIssues } from "@/lib/mock-data"
import { formatPercent, formatDateTime, cn } from "@/lib/utils"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend,
} from "recharts"

const pipelineSteps = [
  { name: "MES", icon: Database },
  { name: "QMS(COA)", icon: FileSearch },
  { name: "Lab", icon: FileSearch },
  { name: "Equipment Logs", icon: Layers },
  { name: "Integration Layer", icon: Key },
  { name: "Feature Store", icon: Database },
  { name: "Risk Model", icon: AlertTriangle },
]

const featuresList = [
  "filter_usage_hours",
  "ambient_temperature",
  "lot_variability_index",
  "chemical_concentration",
  "equipment_mtbf",
  "humidity_variance",
  "operator_experience",
  "material_batch_quality",
  "process_duration",
  "vibration_rms",
]

export default function IntegrationPage() {
  const [sourceFilter, setSourceFilter] = useState("all")
  const [severityFilter, setSeverityFilter] = useState("all")
  const [selectedFeatures, setSelectedFeatures] = useState<Set<string>>(
    new Set(featuresList.slice(0, 6))
  )
  const [targetDef, setTargetDef] = useState("defect_rate")

  const filteredIssues = useMemo(() => {
    let result = [...keyMappingIssues]
    if (sourceFilter !== "all") result = result.filter((i) => i.source === sourceFilter)
    if (severityFilter !== "all") result = result.filter((i) => i.severity === severityFilter)
    return result
  }, [sourceFilter, severityFilter])

  const avgKeyMatch = dataSourceHealth.reduce((a, b) => a + b.keyMatchRate, 0) / dataSourceHealth.length
  const avgMissing = dataSourceHealth.reduce((a, b) => a + b.missingRate, 0) / dataSourceHealth.length

  const toggleFeature = (f: string) => {
    const next = new Set(selectedFeatures)
    if (next.has(f)) next.delete(f)
    else next.add(f)
    setSelectedFeatures(next)
  }

  return (
    <div>
      <PageHeader
        title="Data Integration Agent"
        subtitle="데이터 파이프라인 통합 및 품질 관리"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Data Integration" }]}
      />

      <ContextPrompt
        placeholder="예: Equipment 데이터 소스 상태 확인해줘 / Key Matching 오류 원인 분석해줘 / 최근 동기화 실패한 소스 찾아줘"
        className="mb-4"
      />

      {/* Pipeline Diagram */}
      <Card className="mb-4">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground">Pipeline Overview</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 pt-0">
          <div className="flex items-center gap-1 overflow-x-auto pb-2">
            {pipelineSteps.map((step, i) => {
              const Icon = step.icon
              const ds = dataSourceHealth.find((d) => step.name.startsWith(d.source))
              return (
                <div key={i} className="flex items-center shrink-0">
                  <div className={cn(
                    "flex flex-col items-center justify-center px-3 py-3 rounded-lg border min-w-[100px]",
                    ds?.status === "error" ? "border-red-400 bg-red-500/5" :
                    ds?.status === "warning" ? "border-amber-400 bg-amber-500/5" :
                    "border-border bg-card"
                  )}>
                    <Icon className="h-4 w-4 mb-1 text-muted-foreground" />
                    <span className="text-[10px] font-medium text-foreground text-center">{step.name}</span>
                    {ds && (
                      <StatusBadge status={ds.status} />
                    )}
                    {ds && (
                      <span className="text-[9px] text-muted-foreground mt-0.5">
                        {formatDateTime(ds.lastSync).split(" ")[1]}
                      </span>
                    )}
                  </div>
                  {i < pipelineSteps.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground mx-1 shrink-0" />
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Data Quality KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        <KpiCard title="Key Matching Rate" value={formatPercent(avgKeyMatch)} icon={Key} subtitle="5개 소스 평균" />
        <KpiCard title="Missing Rate" value={formatPercent(avgMissing)} icon={AlertTriangle} subtitle="5개 소스 평균" />
        <KpiCard title="비정형 데이터 처리율" value="87.3%" icon={FileSearch} subtitle="COA 문서 기준" />
        <KpiCard title="Lot 통합률" value="96.2%" icon={Layers} subtitle="MES-QMS 기준" />
        <KpiCard title="Anomaly Flagged" value="3" icon={AlertTriangle} subtitle="최근 7일" />
      </div>

      {/* Data Source Health Bar Chart */}
      <Card className="mb-4">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground">Data Source Health</CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-3 pt-0">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={dataSourceHealth.map((d) => ({
                source: d.source,
                keyMatch: d.keyMatchRate,
                missing: d.missingRate,
              }))}
              margin={{ left: 10, right: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="source" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} unit="%" domain={[0, 100]} />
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
              <Bar dataKey="keyMatch" name="Key Match %" fill="#059669" radius={[4, 4, 0, 0]} barSize={24} />
              <Bar dataKey="missing" name="Missing %" fill="#dc2626" radius={[4, 4, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Key Mapping Issues */}
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-foreground">Key Mapping Issues</CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger className="w-[110px] h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 소스</SelectItem>
                  <SelectItem value="MES">MES</SelectItem>
                  <SelectItem value="QMS">QMS</SelectItem>
                  <SelectItem value="COA">COA</SelectItem>
                  <SelectItem value="Lab">Lab</SelectItem>
                  <SelectItem value="Equipment">Equipment</SelectItem>
                </SelectContent>
              </Select>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-[100px] h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 심각도</SelectItem>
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
                    <TableHead className="text-xs">Source</TableHead>
                    <TableHead className="text-xs">Source Key</TableHead>
                    <TableHead className="text-xs">Mismatch Reason</TableHead>
                    <TableHead className="text-xs">Suggested Fix</TableHead>
                    <TableHead className="text-xs">Severity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredIssues.map((issue) => (
                    <TableRow key={issue.id}>
                      <TableCell className="text-xs font-medium">{issue.source}</TableCell>
                      <TableCell className="text-xs font-mono">{issue.sourceKey}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[160px]">{issue.mismatchReason}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[160px]">{issue.suggestedFix}</TableCell>
                      <TableCell className="text-xs">
                        <RiskBadge level={issue.severity} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Dataset Builder */}
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-foreground">Dataset Builder</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0 space-y-4">
            <div>
              <p className="text-xs text-muted-foreground mb-2">Feature 선택</p>
              <div className="flex flex-wrap gap-1.5">
                {featuresList.map((f) => (
                  <Badge
                    key={f}
                    variant={selectedFeatures.has(f) ? "default" : "outline"}
                    className="cursor-pointer text-[10px]"
                    onClick={() => toggleFeature(f)}
                  >
                    {selectedFeatures.has(f) && <CheckCircle className="h-3 w-3 mr-1" />}
                    {f}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2">Target Definition</p>
              <Select value={targetDef} onValueChange={setTargetDef}>
                <SelectTrigger className="w-full h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="defect_rate">Defect Rate</SelectItem>
                  <SelectItem value="micro_impurity">Micro Impurity</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button size="sm" className="text-xs flex-1" onClick={() => alert("데이터셋 생성 (Mock)")}>
                데이터셋 생성
              </Button>
              <Button variant="outline" size="sm" className="text-xs flex-1" onClick={() => alert("정합성 검증 완료 (Mock)")}>
                정합성 검증
              </Button>
            </div>

            <div className="p-3 bg-muted/50 rounded-md">
              <p className="text-xs text-muted-foreground">
                선택된 Feature: {selectedFeatures.size}개 | Target: {targetDef === "defect_rate" ? "Defect Rate" : "Micro Impurity"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                예상 레코드 수: 2,847 | 기간: 2025-08-17 ~ 2025-11-14
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
