"use client"

import * as React from "react"
import {
  AudioLines,
  FileText,
  FolderOpen,
  Home,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react"
import { NavMain } from "./nav-main"
import { NavProjects } from "./nav-projects"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Home,
      isActive: true,
    },
    {
      title: "AI Chat",
      url: "/chat",
      icon: MessageSquare,
      isActive: false,
    },
    {
      title: "Notes & Tasks",
      url: "/notes",
      icon: FileText,
      isActive: false,
    },
    {
      title: "Files",
      url: "/files",
      icon: FolderOpen,
      isActive: false,
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings,
      isActive: false,
      items: [
        {
          title: "Profile",
          url: "/settings/profile",
        },
        {
          title: "API Keys",
          url: "/settings/api-keys",
        },
        {
          title: "Preferences",
          url: "/settings/preferences",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Personal",
      url: "/dashboard?project=personal",
      icon: Users,
    },
    {
      name: "Work",
      url: "/dashboard?project=work",
      icon: AudioLines,
    },
  ],
}

export function AppSidebarNav() {
  return (
    <>
      <NavProjects projects={data.projects} />
      <NavMain items={data.navMain} />
    </>
  )
}
