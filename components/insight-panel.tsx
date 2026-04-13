import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Lightbulb } from "lucide-react"
import { cn } from "@/lib/utils"

interface InsightPanelProps {
  title: string
  insights: string[]
  focusArea?: string
  className?: string
}

export function InsightPanel({ title, insights, focusArea, className }: InsightPanelProps) {
  return (
    <Card className={cn("", className)}>
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
          <Lightbulb className="h-4 w-4 text-amber-500" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        <div className="max-h-[120px] overflow-y-auto pr-1 scrollbar-thin">
          <ul className="space-y-2">
            {insights.map((insight, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                {insight}
              </li>
            ))}
          </ul>
        </div>
        {focusArea && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs font-medium text-primary">{focusArea}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
