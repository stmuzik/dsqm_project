"use client"

import { useState } from "react"
import { PageHeader } from "@/components/page-header"
import { ContextPrompt } from "@/components/context-prompt"
import { StatusBadge } from "@/components/risk-badge"
import { KpiCard } from "@/components/kpi-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Cpu, TrendingUp, AlertTriangle, RefreshCw, Clock } from "lucide-react"
import { modelInfo, featureImportance, trainingHistory, auditLog, generateTrainingTrendData } from "@/lib/mock-data"
import { formatPercent, formatDate, formatDateTime } from "@/lib/utils"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Legend,
} from "recharts"

export default function AdminPage() {
  const [threshold, setThreshold] = useState(modelInfo.thresholdHighRisk)
  const [retrainOpen, setRetrainOpen] = useState(false)

  const fiData = featureImportance.map((f) => ({
    name: f.feature,
    importance: Math.round(f.importance * 100),
  }))

  const trainingTrendData = generateTrainingTrendData()

  return (
    <div>
      <PageHeader
        title="Admin - Model Governance"
        subtitle="모델 관리 및 감사 로그"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Admin" }]}
      />

      <ContextPrompt
        placeholder="예: 모델 정확도 변화 추이 분석해줘 / Drift Score가 높아진 원인은? / 최근 재학습 이력 보여줘"
        className="mb-4"
      />

      {/* Model overview */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
        <KpiCard title="Model" value={modelInfo.modelName} icon={Cpu} className="col-span-2 lg:col-span-1" />
        <KpiCard title="Last Trained" value={formatDate(modelInfo.lastTrainedAt)} icon={Clock} />
        <KpiCard title="Accuracy" value={formatPercent(modelInfo.accuracy)} icon={TrendingUp} />
        <KpiCard title="Drift Score" value={modelInfo.driftScore.toFixed(2)} icon={AlertTriangle}
          subtitle={modelInfo.driftScore > 0.2 ? "임계치 초과" : "정상 범위"} />
        <Card className="gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              High Risk Threshold
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <div className="flex items-center gap-3">
              <Slider
                value={[threshold]}
                onValueChange={([v]) => setThreshold(v)}
                min={40}
                max={90}
                step={5}
                className="flex-1"
              />
              <span className="text-lg font-bold text-foreground min-w-[32px] text-right">{threshold}</span>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">
              {'riskScore >= '}{threshold} → High Risk
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
        {/* Feature Importance */}
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-foreground">Feature Importance (Top 10)</CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={fiData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" tick={{ fontSize: 10 }} unit="%" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={140} />
                <Tooltip
                  formatter={(v: number) => [`${v}%`, "Importance"]}
                  contentStyle={{
                    fontSize: 11,
                    borderRadius: 8,
                    backgroundColor: "#ffffff",
                    borderColor: "#e5e7eb",
                    color: "#111827",
                  }}
                />
                <Bar dataKey="importance" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Training Accuracy Trend */}
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-foreground">Training Accuracy Trend (10분 단위)</CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trainingTrendData}>
                <defs>
                  <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="driftGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#dc2626" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 9 }}
                  interval={Math.floor(trainingTrendData.length / 12)}
                />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null
                    const data = payload[0].payload
                    return (
                      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
                        <div className="text-xs font-semibold text-gray-900 mb-1">{data.date} {data.time}</div>
                        <div className="text-xs text-gray-600">
                          <div>Accuracy: <span className="font-medium text-emerald-600">{data.accuracy}%</span></div>
                          <div>Drift: <span className="font-medium text-red-600">{data.drift}%</span></div>
                        </div>
                      </div>
                    )
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Area type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#059669" fill="url(#accGrad)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="drift" name="Drift %" stroke="#dc2626" fill="url(#driftGrad)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-1 gap-4 mb-4">
        <Card>
          <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold text-foreground">Training History</CardTitle>
            <Dialog open={retrainOpen} onOpenChange={setRetrainOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="text-xs gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5" /> Retrain
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="text-foreground">모델 재학습 확인</DialogTitle>
                  <DialogDescription>
                    HF-999 Defect Risk Model을 최신 데이터로 재학습하시겠습니까?
                    현재 Accuracy: {formatPercent(modelInfo.accuracy)}, Drift: {modelInfo.driftScore.toFixed(2)}
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setRetrainOpen(false)} className="text-xs">취소</Button>
                  <Button onClick={() => { setRetrainOpen(false); alert("재학습 시작 (Mock)") }} className="text-xs">재학습 시작</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent className="px-0 pb-2 pt-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Date</TableHead>
                  <TableHead className="text-xs">Accuracy</TableHead>
                  <TableHead className="text-xs">Drift</TableHead>
                  <TableHead className="text-xs">Triggered By</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trainingHistory.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="text-xs">{formatDate(t.date)}</TableCell>
                    <TableCell className="text-xs font-medium">{formatPercent(t.accuracy)}</TableCell>
                    <TableCell className="text-xs">{t.driftScore.toFixed(2)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{t.triggeredBy}</TableCell>
                    <TableCell className="text-xs">
                      <StatusBadge status={t.status === "completed" ? "done" : t.status === "failed" ? "error" : "in_progress"} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Audit Log */}
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground">Audit Log</CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-2 pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Timestamp</TableHead>
                <TableHead className="text-xs">User</TableHead>
                <TableHead className="text-xs">Action</TableHead>
                <TableHead className="text-xs">Detail</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLog.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="text-xs text-muted-foreground">{formatDateTime(entry.timestamp)}</TableCell>
                  <TableCell className="text-xs font-medium">{entry.user}</TableCell>
                  <TableCell className="text-xs">{entry.action}</TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[300px]">{entry.detail}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
