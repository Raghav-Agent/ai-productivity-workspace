import { Header } from "@/components/layout/header"
import { StatsCard } from "@/components/dashboard/stats-card"
import { ActivityChart } from "@/components/dashboard/activity-chart"
import { RecentChats } from "@/components/dashboard/recent-chats"
import { QuickActions } from "@/components/dashboard/quick-actions"

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <Header title="Dashboard" />
      
      <div className="space-y-4">
        <h2 className="text-3xl font-bold tracking-tight">
          Welcome back, Raghav 👋
        </h2>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening with your AI workspace today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Chats"
          value="1,234"
          change="+12% from last week"
          trend="up"
        />
        <StatsCard
          title="Notes Created"
          value="567"
          change="+8% from last week"
          trend="up"
        />
        <StatsCard
          title="Files Uploaded"
          value="89"
          change="+23% from last week"
          trend="up"
        />
        <StatsCard
          title="AI Responses"
          value="12.4K"
          change="-2% from last week"
          trend="down"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <ActivityChart className="col-span-4" />
        <QuickActions className="col-span-3" />
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <RecentChats className="col-span-4" />
        <div className="col-span-3 space-y-4">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h3 className="text-lg font-semibold mb-4">System Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">API Status</span>
                <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-green-600" />
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Database</span>
                <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-green-600" />
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">AI Service</span>
                <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-green-600" />
                  Online
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
