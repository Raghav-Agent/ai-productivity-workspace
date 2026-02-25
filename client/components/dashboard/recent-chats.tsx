"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageSquare, Clock, ChevronRight } from "lucide-react"
import { useRouter } from "next/navigation"

const recentChats = [
  {
    id: "1",
    title: "Q4 Marketing Strategy",
    preview: "What are the best channels for B2B SaaS marketing?",
    time: "2 hours ago",
    messages: 12,
  },
  {
    id: "2",
    title: "Code Review: Authentication",
    preview: "Review my JWT implementation for security vulnerabilities",
    time: "5 hours ago",
    messages: 8,
  },
  {
    id: "3",
    title: "Product Roadmap Planning",
    preview: "Help me prioritize features for the next quarter",
    time: "1 day ago",
    messages: 15,
  },
  {
    id: "4",
    title: "React Performance Tips",
    preview: "How can I optimize my Next.js app for better performance?",
    time: "2 days ago",
    messages: 6,
  },
]

export function RecentChats({ className }: { className?: string }) {
  const router = useRouter()

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Chats</CardTitle>
        <Button variant="ghost" size="sm" onClick={() => router.push("/chat")}>
          View all
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentChats.map((chat) => (
            <div
              key={chat.id}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
              onClick={() => router.push(`/chat?session=${chat.id}`)}
            >
              <div className="mt-1">
                <MessageSquare className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-medium truncate">{chat.title}</h4>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {chat.time}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                  {chat.preview}
                </p>
                <div className="text-xs text-muted-foreground mt-1">
                  {chat.messages} messages
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
