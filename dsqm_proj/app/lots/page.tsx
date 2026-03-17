"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { RiskBadge, StatusBadge } from "@/components/risk-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download } from "lucide-react"
import { lots } from "@/lib/mock-data"
import { formatPercent, formatDate } from "@/lib/utils"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts"

export default function LotsPage() {
  const [search, setSearch] = useState("")
  const [riskFilter, setRiskFilter] = useState("all")
  const [lineFilter, setLineFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const filtered = useMemo(() => {
    let result = [...lots]
    if (search) {
      const s = search.toLowerCase()
      result = result.filter((l) => l.lotId.toLowerCase().includes(s) || l.productName.toLowerCase().includes(s))
    }
    if (riskFilter !== "all") result = result.filter((l) => l.riskLevel === riskFilter)
    if (lineFilter !== "all") result = result.filter((l) => l.line === lineFilter)
    if (statusFilter !== "all") result = result.filter((l) => l.status === statusFilter)
    return result.sort((a, b) => b.riskScore - a.riskScore)
  }, [search, riskFilter, lineFilter, statusFilter])

  const riskDist = [
    { name: "High", value: lots.filter((l) => l.riskLevel === "high").length, color: "#dc2626" },
    { name: "Medium", value: lots.filter((l) => l.riskLevel === "medium").length, color: "#f59e0b" },
    { name: "Low", value: lots.filter((l) => l.riskLevel === "low").length, color: "#059669" },
  ]

  const driverCounts: Record<string, number> = {}
  lots.forEach((l) => {
    driverCounts[l.keyDriver] = (driverCounts[l.keyDriver] || 0) + 1
  })
  const topDrivers = Object.entries(driverCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  const topDriverData = topDrivers.map(([driver, count]) => ({
    name: driver.length > 18 ? driver.slice(0, 18) + "..." : driver,
    count,
  }))

  return (
    <div>
      <PageHeader
        title="Lot Monitoring"
        subtitle="전체 Lot 품질 리스크 모니터링"
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Lot Monitoring" }]}
        actions={
          <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={() => alert("CSV Export (Mock)")}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Main table area */}
        <div className="xl:col-span-3">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  placeholder="Lot ID / Product 검색..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-8 text-xs max-w-[180px]"
                />
                <Select value={riskFilter} onValueChange={setRiskFilter}>
                  <SelectTrigger className="w-[90px] h-8 text-xs">
                    <SelectValue placeholder="Risk" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 Risk</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={lineFilter} onValueChange={setLineFilter}>
                  <SelectTrigger className="w-[90px] h-8 text-xs">
                    <SelectValue placeholder="Line" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 Line</SelectItem>
                    <SelectItem value="Line A">Line A</SelectItem>
                    <SelectItem value="Line B">Line B</SelectItem>
                    <SelectItem value="Line C">Line C</SelectItem>
                    <SelectItem value="Line D">Line D</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[100px] h-8 text-xs">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 Status</SelectItem>
                    <SelectItem value="monitoring">모니터링</SelectItem>
                    <SelectItem value="action_required">조치 필요</SelectItem>
                    <SelectItem value="resolved">해결됨</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-xs text-muted-foreground ml-auto">{filtered.length}건</span>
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
                      <TableHead className="text-xs">Start Date</TableHead>
                      <TableHead className="text-xs">Current Defect</TableHead>
                      <TableHead className="text-xs">Predicted Defect</TableHead>
                      <TableHead className="text-xs">Risk Score</TableHead>
                      <TableHead className="text-xs">Key Driver</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Updated</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((lot) => (
                      <TableRow key={lot.lotId} className="cursor-pointer hover:bg-muted/50">
                        <TableCell className="text-xs font-medium">
                          <Link href={`/lots/${lot.lotId}`} className="text-primary hover:underline">
                            {lot.lotId}
                          </Link>
                        </TableCell>
                        <TableCell className="text-xs">{lot.productName}</TableCell>
                        <TableCell className="text-xs">{lot.line}</TableCell>
                        <TableCell className="text-xs">{formatDate(lot.startDate)}</TableCell>
                        <TableCell className="text-xs">{formatPercent(lot.currentDefectRate)}</TableCell>
                        <TableCell className="text-xs font-medium">{formatPercent(lot.predictedDefectRate)}</TableCell>
                        <TableCell className="text-xs">
                          <div className="flex items-center gap-1.5">
                            <RiskBadge level={lot.riskLevel} />
                            <span>{lot.riskScore}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[140px] truncate">{lot.keyDriver}</TableCell>
                        <TableCell className="text-xs"><StatusBadge status={lot.status} /></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{formatDate(lot.updatedAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right summary */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-1 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-foreground">Risk 분포</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={riskDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={65}
                    dataKey="value"
                    strokeWidth={0}
                    label={({ name, value }) => `${name} ${value}`}
                  >
                    {riskDist.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`${value}건`, ""]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-1">
                {riskDist.map((d) => (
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
              <CardTitle className="text-sm font-semibold text-foreground">Top Drivers</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4 pt-0">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={topDriverData} layout="vertical" margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" tick={{ fontSize: 9 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={110} />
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
                  <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
