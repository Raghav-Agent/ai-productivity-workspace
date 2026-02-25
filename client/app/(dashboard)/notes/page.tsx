"use client"

import { useState } from "react"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  FileText,
  Folder,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface Note {
  id: string
  title: string
  content: string
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

interface Task {
  id: string
  title: string
  completed: boolean
  dueDate?: string
  priority: "low" | "medium" | "high"
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([
    {
      id: "1",
      title: "Project AI Workspace Requirements",
      content: "Build a full-stack AI SaaS with chat, notes, file upload...",
      tags: ["work", "planning"],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "2",
      title: "Meeting with Raghav",
      content: "Discuss product roadmap and feature priorities...",
      tags: ["personal", "meeting"],
      createdAt: new Date(Date.now() - 86400000),
      updatedAt: new Date(Date.now() - 86400000),
    },
  ])

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
      title: "Implement JWT authentication",
      completed: false,
      priority: "high",
    },
    {
      id: "2",
      title: "Set up MongoDB connection",
      completed: true,
      priority: "high",
    },
    {
      id: "3",
      title: "Create streaming chat endpoint",
      completed: false,
      priority: "medium",
    },
    {
      id: "4",
      title: "Add file upload system",
      completed: false,
      priority: "low",
    },
  ])

  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const toggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    )
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <Header title="Notes & Tasks" />
      
      <div className="flex flex-1 gap-4 p-6 pt-16 overflow-hidden">
        {/* Notes Section */}
        <div className="flex flex-col w-1/2 gap-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <Button onClick={() => { setIsEditing(true); setSelectedNote(null); }}>
              <Plus className="h-4 w-4 mr-2" />
              New Note
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2">
            {filteredNotes.map((note) => (
              <Card
                key={note.id}
                className={`cursor-pointer transition-colors ${
                  selectedNote?.id === note.id ? "border-primary" : ""
                }`}
                onClick={() => { setSelectedNote(note); setIsEditing(false); }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-semibold">{note.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {note.content}
                      </p>
                      <div className="flex gap-2 mt-2">
                        {note.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Note Editor / Tasks Section */}
        <div className="flex flex-col w-1/2 gap-4">
          {/* Tasks */}
          <Card>
            <CardContent className="p-4">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Checkbox className="h-4 w-4" />
                Tasks
              </h2>
              <div className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50"
                  >
                    <Checkbox
                      checked={task.completed}
                      onCheckedChange={() => toggleTask(task.id)}
                    />
                    <span className={`flex-1 ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                      {task.title}
                    </span>
                    <Badge
                      variant={
                        task.priority === "high"
                          ? "destructive"
                          : task.priority === "medium"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {task.priority}
                    </Badge>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <Input placeholder="Add new task..." />
                <Button size="sm">Add</Button>
              </div>
            </CardContent>
          </Card>

          {/* Note Editor */}
          <Card className="flex-1">
            <CardContent className="p-4 h-full flex flex-col">
              {isEditing || !selectedNote ? (
                <div className="space-y-4 h-full">
                  <Input
                    placeholder="Note title..."
                    defaultValue={selectedNote?.title || ""}
                    className="text-lg font-semibold"
                  />
                  <Textarea
                    placeholder="Write your note content here..."
                    defaultValue={selectedNote?.content || ""}
                    className="flex-1 min-h-[300px]"
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => { setIsEditing(false); setSelectedNote(null); }}>
                      Cancel
                    </Button>
                    <Button onClick={() => setIsEditing(false)}>
                      Save Note
                    </Button>
                  </div>
                </div>
              ) : selectedNote ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <h2 className="text-2xl font-bold">{selectedNote.title}</h2>
                    <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    {selectedNote.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    {selectedNote.content.split("\n").map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Last updated: {selectedNote.updatedAt.toLocaleDateString()}
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                  <div className="text-center space-y-2">
                    <FileText className="h-12 w-12 mx-auto" />
                    <p>Select a note or create a new one</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
