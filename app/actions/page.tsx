"use client"

import { useState, useMemo } from "react"
import { PageHeader } from "@/components/page-header"
import { ContextPrompt } from "@/components/context-prompt"
import { StatusBadge, PriorityBadge } from "@/components/risk-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { UserPlus, CheckCircle, AlertTriangle } from "lucide-react"
import { actionItems } from "@/lib/mock-data"
import { formatDate, cn } from "@/lib/utils"
import type { ActionItem, ActionStatus } from "@/lib/types"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts"

export default function ActionsPage() {
  const [tab, setTab] = useState<ActionStatus | "all">("all")
  const [selectedAction, setSelectedAction] = useState<ActionItem | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const filtered = useMemo(() => {
    if (tab === "all") return actionItems
    return actionItems.filter((a) => a.status === tab)
  }, [tab])

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedIds(next)
  }

  const priorityDist = [
    { name: "P0", value: actionItems.filter((a) => a.priority === "P0").length, color: "#dc2626" },
    { name: "P1", value: actionItems.filter((a) => a.priority === "P1").length, color: "#f59e0b" },
    { name: "P2", value: actionItems.filter((a) => a.priority === "P2").length, color: "#3b82f6" },
  ]

  const statusCounts = {
    open: actionItems.filter((a) => a.status === "open").length,
    in_progress: actionItems.filter((a) => a.status === "in_progress").length,
    done: actionItems.filter((a) => a.status === "done").length,
    escalated: actionItems.filter((a) => a.status === "escalated").length,
  }

  const statusChartData = [
    { name: "Open", count: statusCounts.open, fill: "#3b82f6" },
    { name: "In Progress", count: statusCounts.in_progress, fill: "#f59e0b" },
    { name: "Done", count: statusCounts.done, fill: "#059669" },
    { name: "Escalated", count: statusCounts.escalated, fill: "#dc2626" },
  ]

  const overdueSLA = actionItems.filter((a) => a.status !== "done" && new Date(a.dueDate) < new Date("2025-11-15")).length

  return (
    <div>
      <PageHeader
        title="Action Center"
        subtitle="품질 조치 관리 및 추적"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Action Center" }]}
      />

      <ContextPrompt
        placeholder="예: 오늘 마감인 조치 목록 보여줘 / P0 우선순위 미완료 건 찾아줘 / 박상호 담당 Action 현황 확인해줘"
        className="mb-4"
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Main table */}
        <div className="xl:col-span-3">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <Tabs value={tab} onValueChange={(v) => setTab(v as ActionStatus | "all")}>
                <div className="flex items-center justify-between">
                  <TabsList>
                    <TabsTrigger value="all" className="text-xs">전체 ({actionItems.length})</TabsTrigger>
                    <TabsTrigger value="open" className="text-xs">Open ({statusCounts.open})</TabsTrigger>
                    <TabsTrigger value="in_progress" className="text-xs">진행 중 ({statusCounts.in_progress})</TabsTrigger>
                    <TabsTrigger value="done" className="text-xs">완료 ({statusCounts.done})</TabsTrigger>
                    <TabsTrigger value="escalated" className="text-xs">에스컬레이션 ({statusCounts.escalated})</TabsTrigger>
                  </TabsList>

                  {selectedIds.size > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{selectedIds.size}건 선택</span>
                      <Button variant="outline" size="sm" className="text-xs gap-1" onClick={() => alert("담당자 배정 (Mock)")}>
                        <UserPlus className="h-3 w-3" /> 배정
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs gap-1" onClick={() => alert("완료 처리 (Mock)")}>
                        <CheckCircle className="h-3 w-3" /> 완료
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs gap-1" onClick={() => alert("에스컬레이션 (Mock)")}>
                        <AlertTriangle className="h-3 w-3" /> 에스컬레이션
                      </Button>
                    </div>
                  )}
                </div>
              </Tabs>
            </CardHeader>
            <CardContent className="px-0 pb-2 pt-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[32px]"></TableHead>
                      <TableHead className="text-xs">Action ID</TableHead>
                      <TableHead className="text-xs">Lot ID</TableHead>
                      <TableHead className="text-xs">Title</TableHead>
                      <TableHead className="text-xs">Priority</TableHead>
                      <TableHead className="text-xs">Owner</TableHead>
                      <TableHead className="text-xs">Due Date</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((action) => (
                      <TableRow
                        key={action.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => setSelectedAction(action)}
                      >
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={selectedIds.has(action.id)}
                            onCheckedChange={() => toggleSelect(action.id)}
                          />
                        </TableCell>
                        <TableCell className="text-xs font-medium">{action.id}</TableCell>
                        <TableCell className="text-xs text-primary">{action.lotId}</TableCell>
                        <TableCell className="text-xs">{action.title}</TableCell>
                        <TableCell className="text-xs"><PriorityBadge priority={action.priority} /></TableCell>
                        <TableCell className="text-xs">{action.owner}</TableCell>
                        <TableCell className={cn("text-xs", new Date(action.dueDate) < new Date("2025-11-15") && action.status !== "done" ? "text-red-500 font-medium" : "text-muted-foreground")}>
                          {formatDate(action.dueDate)}
                        </TableCell>
                        <TableCell className="text-xs"><StatusBadge status={action.status} /></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{formatDate(action.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">SLA Summary</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">SLA 초과 건수</span>
                  <span className="font-bold text-red-500">{overdueSLA}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">평균 처리 시간</span>
                  <span className="font-medium text-foreground">2.3일</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">완료율</span>
                  <span className="font-medium text-foreground">
                    {Math.round((statusCounts.done / actionItems.length) * 100)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Priority 분포</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie
                    data={priorityDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    dataKey="value"
                    strokeWidth={0}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {priorityDist.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`${value}건`, ""]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-1">
                {priorityDist.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-muted-foreground">{d.name} {d.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Status 분포</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-3 pt-0">
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={statusChartData} margin={{ left: 0, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 9 }} allowDecimals={false} />
                  <Tooltip
                    formatter={(v: number) => [`${v}건`, ""]}
                    contentStyle={{
                      fontSize: 11,
                      borderRadius: 8,
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={24}>
                    {statusChartData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Side drawer for action detail */}
      <Sheet open={!!selectedAction} onOpenChange={(open) => !open && setSelectedAction(null)}>
        <SheetContent className="overflow-y-auto">
          {selectedAction && (
            <>
              <SheetHeader>
                <SheetTitle className="text-foreground">{selectedAction.id} - {selectedAction.title}</SheetTitle>
                <SheetDescription>
                  Lot: {selectedAction.lotId} | 생성일: {formatDate(selectedAction.createdAt)}
                </SheetDescription>
              </SheetHeader>
              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-3">
                  <PriorityBadge priority={selectedAction.priority} />
                  <StatusBadge status={selectedAction.status} />
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">담당자: </span>
                    <span className="text-foreground font-medium">{selectedAction.owner}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">마감일: </span>
                    <span className={cn("font-medium", new Date(selectedAction.dueDate) < new Date("2025-11-15") && selectedAction.status !== "done" ? "text-red-500" : "text-foreground")}>
                      {formatDate(selectedAction.dueDate)}
                    </span>
                  </div>
                </div>

                {selectedAction.description && (
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-1">상세 내용</p>
                    <p className="text-sm text-muted-foreground">{selectedAction.description}</p>
                  </div>
                )}

                {selectedAction.relatedDrivers && selectedAction.relatedDrivers.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-1">관련 Causal Drivers</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedAction.relatedDrivers.map((d) => (
                        <Badge key={d} variant="secondary" className="text-[10px]">{d}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <Button size="sm" className="text-xs flex-1" onClick={() => alert("상태 변경 (Mock)")}>
                    상태 변경
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs flex-1" onClick={() => setSelectedAction(null)}>
                    닫기
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
