"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ChevronsUpDown, User, Building2 } from "lucide-react"

const teams = [
  {
    label: "Personal",
    value: "personal",
    avatar: "/avatars/shacial.png",
  },
  {
    label: "Acme Inc.",
    value: "acme",
    avatar: "/avatars/company.png",
  },
]

export function TeamSwitcher() {
  const [activeTeam, setActiveTeam] = React.useState(teams[0])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 px-2 [&>span]:line-clamp-1"
        >
          <Building2 className="h-5 w-5 shrink-0" />
          <span className="truncate font-medium">{activeTeam.label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Switch Workspace</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {teams.map((team) => (
          <DropdownMenuItem
            key={team.value}
            onClick={() => setActiveTeam(team)}
            className="gap-2"
          >
            <Avatar className="h-6 w-6">
              <AvatarImage src={team.avatar} alt={team.label} />
              <AvatarFallback>{team.label[0]}</AvatarFallback>
            </Avatar>
            {team.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
