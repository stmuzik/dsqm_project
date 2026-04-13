"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, Sun, Moon, User, Factory, LayoutDashboard, GitBranch, Database, FlaskConical, ClipboardList, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { RiskBadge } from "@/components/risk-badge"
import { useTheme } from "next-themes"
import { lots } from "@/lib/mock-data"
import { computeGlobalRiskFromLots, cn } from "@/lib/utils"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/lots", label: "Lot Monitoring", icon: Factory },
  { href: "/causality", label: "Quality Causality", icon: GitBranch },
  { href: "/integration", label: "Data Integration", icon: Database },
  { href: "/simulation", label: "Simulation", icon: FlaskConical },
  { href: "/actions", label: "Action Center", icon: ClipboardList },
  { href: "/admin", label: "Admin", icon: Settings },
]

export function AppHeader() {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const globalRisk = computeGlobalRiskFromLots(lots)
  const alertCount = lots.filter((l) => l.riskLevel === "high").length

  return (
    <header className="border-b border-border bg-card shrink-0">
      {/* Top row: Logo + Controls */}
      <div className="h-14 flex items-center justify-between px-4 gap-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Factory className="h-5 w-5 text-primary" />
            <span className="font-bold text-sm text-foreground tracking-tight">DSQM System</span>
          </Link>

          <div className="hidden lg:flex items-center gap-3 ml-4">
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
        </div>


      </div>

      {/* Bottom row: Navigation Tabs */}
      <nav className="flex items-center gap-1 px-4 overflow-x-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 whitespace-nowrap",
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
