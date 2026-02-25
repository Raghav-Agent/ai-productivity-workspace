"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ActivityChartProps {
  className?: string
}

export function ActivityChart({ className }: ActivityChartProps) {
  const data = [
    { day: "Mon", value: 240 },
    { day: "Tue", value: 180 },
    { day: "Wed", value: 320 },
    { day: "Thu", value: 280 },
    { day: "Fri", value: 220 },
    { day: "Sat", value: 120 },
    { day: "Sun", value: 90 },
  ]

  const maxValue = Math.max(...data.map((d) => d.value))

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>AI Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] flex items-end gap-2">
          {data.map((item) => (
            <div key={item.day} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full relative">
                <div
                  className="bg-primary/80 hover:bg-primary rounded-md transition-all"
                  style={{ height: `${(item.value / maxValue) * 100}%` }}
                />
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs font-medium text-muted-foreground opacity-0 hover:opacity-100 transition-opacity">
                  {item.value}
                </div>
              </div>
              <span className="text-xs text-muted-foreground">{item.day}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
