"use client"

import { use, useState } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { RiskBadge, StatusBadge, PriorityBadge } from "@/components/risk-badge"
import { CircularGauge } from "@/components/circular-gauge"
import { RiskGauge } from "@/components/risk-gauge"
import { CausalGraph } from "@/components/causal-graph"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { FlaskConical, Plus, Copy, Thermometer, Filter, Wrench, FlaskRound, ClipboardCheck } from "lucide-react"
import { lots, causalDriversForLot001, actionItems, dataSourceHealth, lot001Timeline } from "@/lib/mock-data"
import { formatPercent, formatDate, formatDateTime } from "@/lib/utils"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts"

export default function LotDetailPage({ params }: { params: Promise<{ lotId: string }> }) {
  const { lotId } = use(params)
  const lot = lots.find((l) => l.lotId === lotId) || lots[0]
  const lotActions = actionItems.filter((a) => a.lotId === lot.lotId)
  const [checkedActions, setCheckedActions] = useState<Set<string>>(new Set())

  const toggleCheck = (id: string) => {
    const next = new Set(checkedActions)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setCheckedActions(next)
  }

  const contributionData = causalDriversForLot001.map((d) => ({
    name: d.name,
    impact: d.impactPercent,
  }))

  const driverRadarData = causalDriversForLot001.map((d) => ({
    name: d.name.replace("High ambient ", "Amb. ").replace(" degradation", "").replace(" concentration", "").replace("Equipment ", "Equip. "),
    impact: d.impactPercent,
    fullMark: 25,
  }))

  const timelineIcons: Record<string, React.ReactNode> = {
    temperature: <Thermometer className="h-3.5 w-3.5 text-red-500" />,
    filter: <Filter className="h-3.5 w-3.5 text-amber-500" />,
    equipment: <Wrench className="h-3.5 w-3.5 text-sky-500" />,
    chemical: <FlaskRound className="h-3.5 w-3.5 text-emerald-500" />,
    inspection: <ClipboardCheck className="h-3.5 w-3.5 text-muted-foreground" />,
  }

  const aiSummary = `LOT ${lot.lotId} (${lot.productName})는 현재 불량률 ${formatPercent(lot.currentDefectRate)}에서 예측 불량률 ${formatPercent(lot.predictedDefectRate)}로 상승이 예상됩니다. 주요 원인은 ${lot.keyDriver}이며, Risk Score ${lot.riskScore}으로 ${lot.riskLevel === "high" ? "긴급 조치가 필요합니다" : "모니터링을 지속합니다"}. 필터 교체 및 냉각 시스템 점검을 통해 불량률을 2.8%까지 감소시킬 수 있을 것으로 예측됩니다.`

  return (
    <div>
      <PageHeader
        title={lot.lotId}
        subtitle={`${lot.productName} | ${lot.line}`}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Lot Monitoring", href: "/lots" },
          { label: lot.lotId },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Link href={`/simulation?lot=${lot.lotId}`}>
              <Button size="sm" className="text-xs gap-1.5">
                <FlaskConical className="h-3.5 w-3.5" /> Pre-Action 시뮬레이션
              </Button>
            </Link>
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Action 생성
            </Button>
          </div>
        }
      />

      {/* Top summary bar */}
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <RiskBadge level={lot.riskLevel} />
        <span className="text-sm text-muted-foreground">
          예측 불량률 <span className="font-semibold text-foreground">{formatPercent(lot.predictedDefectRate)}</span>
        </span>
        <span className="text-sm text-muted-foreground">
          Risk Score <span className="font-semibold text-foreground">{lot.riskScore}</span>
        </span>
        <StatusBadge status={lot.status} />
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="mb-4">
          <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="causal" className="text-xs">Causal Drivers</TabsTrigger>
          <TabsTrigger value="actions" className="text-xs">Actions</TabsTrigger>
          <TabsTrigger value="lineage" className="text-xs">Data Lineage</TabsTrigger>
          <TabsTrigger value="notes" className="text-xs">Notes</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="flex flex-col items-center justify-center py-6">
              <div className="grid grid-cols-2 gap-8 w-full">
                <div className="flex flex-col items-center">
                  <RiskGauge score={lot.riskScore} size={120} />
                </div>
                <div className="flex flex-col items-center">
                  <CircularGauge
                    value={Math.round(lot.predictedDefectRate * 10) / 10}
                    label="예측 불량률"
                    unit="%"
                  />
                </div>
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold text-foreground">Event Timeline</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 pt-0">
                <div className="space-y-3">
                  {lot001Timeline.map((evt, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="mt-0.5">{timelineIcons[evt.type]}</div>
                      <div className="flex-1">
                        <p className="text-xs text-foreground">{evt.description}</p>
                        <p className="text-[10px] text-muted-foreground">{formatDateTime(evt.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Causal Drivers Tab */}
        <TabsContent value="causal">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold text-foreground">Causal Graph</CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-4 pt-0">
                <CausalGraph drivers={causalDriversForLot001} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold text-foreground">Driver Contribution</CardTitle>
              </CardHeader>
              <CardContent className="px-2 pb-4 pt-0">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={contributionData} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis type="number" tick={{ fontSize: 10 }} unit="%" />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={130} />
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
                    <Bar dataKey="impact" radius={[0, 4, 4, 0]}>
                      {contributionData.map((_, i) => (
                        <Cell key={i} fill={i === 0 ? "#dc2626" : i === 1 ? "#f59e0b" : "#3b82f6"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold text-foreground">Impact Radar</CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-4 pt-0">
                <ResponsiveContainer width="100%" height={280}>
                  <RadarChart data={driverRadarData} cx="50%" cy="50%" outerRadius="65%">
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
        </TabsContent>

        {/* Actions Tab */}
        <TabsContent value="actions">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold text-foreground">권고 조치 Checklist</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 pt-0">
                <div className="space-y-3">
                  {causalDriversForLot001.map((d, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <Checkbox
                        checked={checkedActions.has(d.name)}
                        onCheckedChange={() => toggleCheck(d.name)}
                        className="mt-0.5"
                      />
                      <div>
                        <p className="text-xs font-medium text-foreground">{d.recommendedAction}</p>
                        <p className="text-[10px] text-muted-foreground">{d.name} ({d.impactPercent > 0 ? "+" : ""}{d.impactPercent}%)</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold text-foreground">Action Items</CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-2 pt-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">ID</TableHead>
                      <TableHead className="text-xs">Title</TableHead>
                      <TableHead className="text-xs">Priority</TableHead>
                      <TableHead className="text-xs">Owner</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lotActions.length > 0 ? lotActions.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="text-xs font-medium">{a.id}</TableCell>
                        <TableCell className="text-xs">{a.title}</TableCell>
                        <TableCell className="text-xs"><PriorityBadge priority={a.priority} /></TableCell>
                        <TableCell className="text-xs">{a.owner}</TableCell>
                        <TableCell className="text-xs"><StatusBadge status={a.status} /></TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-xs text-center text-muted-foreground py-6">
                          등록된 Action이 없습니다
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Data Lineage Tab */}
        <TabsContent value="lineage">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold text-foreground">Data Source Health</CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-2 pt-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Source</TableHead>
                      <TableHead className="text-xs">Key Match Rate</TableHead>
                      <TableHead className="text-xs">Missing Rate</TableHead>
                      <TableHead className="text-xs">Last Sync</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dataSourceHealth.map((ds) => (
                      <TableRow key={ds.source}>
                        <TableCell className="text-xs font-medium">{ds.source}</TableCell>
                        <TableCell className="text-xs">{formatPercent(ds.keyMatchRate)}</TableCell>
                        <TableCell className="text-xs">{formatPercent(ds.missingRate)}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{formatDateTime(ds.lastSync)}</TableCell>
                        <TableCell className="text-xs"><StatusBadge status={ds.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-semibold text-foreground">Missing Fields</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 pt-0">
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-muted-foreground">Equipment.vibration_rms</span><StatusBadge status="error" /></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">COA.supplier_batch</span><StatusBadge status="warning" /></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Lab.test_result_val (12% null)</span><StatusBadge status="warning" /></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">MES.process_time_ms (단위 변환 필요)</span><StatusBadge status="warning" /></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notes Tab */}
        <TabsContent value="notes">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold text-foreground">AI Summary</CardTitle>
              <Button variant="ghost" size="sm" className="text-xs gap-1.5" onClick={() => navigator.clipboard.writeText(aiSummary)}>
                <Copy className="h-3.5 w-3.5" /> 복사
              </Button>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{aiSummary}</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
