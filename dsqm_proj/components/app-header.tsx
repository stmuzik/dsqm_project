"use client"

import { Bell, Sun, Moon, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { RiskBadge } from "@/components/risk-badge"
import { useTheme } from "next-themes"
import { lots } from "@/lib/mock-data"
import { computeGlobalRiskFromLots } from "@/lib/utils"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export function AppHeader() {
  const { theme, setTheme } = useTheme()
  const globalRisk = computeGlobalRiskFromLots(lots)
  const alertCount = lots.filter((l) => l.riskLevel === "high").length

  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 gap-4 shrink-0">
      <div className="flex items-center gap-3">
        <Select defaultValue="P1">
          <SelectTrigger className="w-[80px] h-8 text-xs">
            <SelectValue placeholder="Plant" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="P1">P1</SelectItem>
            <SelectItem value="P2">P2</SelectItem>
            <SelectItem value="P3">P3</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-1.5">
          <Input type="date" defaultValue="2025-08-17" className="h-8 text-xs w-[130px]" />
          <span className="text-xs text-muted-foreground">~</span>
          <Input type="date" defaultValue="2025-11-14" className="h-8 text-xs w-[130px]" />
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Global Risk</span>
          <RiskBadge level={globalRisk} />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative h-8 w-8">
              <Bell className="h-4 w-4" />
              {alertCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-500 text-[10px] text-red-50 rounded-full flex items-center justify-center font-bold">
                  {alertCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72 p-3">
            <p className="text-sm font-semibold text-foreground mb-2">알림</p>
            <div className="space-y-2 text-xs text-muted-foreground">
              <p>LOT-2025-001: Risk Score 88 (High) - 즉시 조치 필요</p>
              <p>Equipment 데이터 소스 동기화 오류 감지</p>
              <p>COA 키 매칭률 88.7%로 경고 수준</p>
            </div>
          </PopoverContent>
        </Popover>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 gap-2 text-xs">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Q LEE</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel className="text-xs">Q LEE</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs">프로필 설정</DropdownMenuItem>
            <DropdownMenuItem className="text-xs">로그아웃</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
