"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, MessageSquare, FileText, Upload, Settings } from "lucide-react"
import { useRouter } from "next/navigation"

export function QuickActions({ className }: { className?: string }) {
  const router = useRouter()

  const actions = [
    {
      title: "New Chat",
      description: "Start a conversation with AI",
      icon: MessageSquare,
      action: () => router.push("/chat"),
      variant: "default" as const,
    },
    {
      title: "Create Note",
      description: "Write a new note or document",
      icon: FileText,
      action: () => router.push("/notes"),
      variant: "outline" as const,
    },
    {
      title: "Upload File",
      description: "Upload documents, images, etc.",
      icon: Upload,
      action: () => router.push("/files"),
      variant: "outline" as const,
    },
    {
      title: "Settings",
      description: "Configure your workspace",
      icon: Settings,
      action: () => router.push("/settings"),
      variant: "ghost" as const,
    },
  ]

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {actions.map((action) => (
          <Button
            key={action.title}
            variant={action.variant}
            className="w-full justify-start gap-3 h-auto py-3"
            onClick={action.action}
          >
            <action.icon className="h-5 w-5" />
            <div className="flex flex-col items-start text-left">
              <span className="font-medium">{action.title}</span>
              <span className="text-xs text-muted-foreground">
                {action.description}
              </span>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  )
}
