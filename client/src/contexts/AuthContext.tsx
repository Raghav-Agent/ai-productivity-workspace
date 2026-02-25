"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { authAPI } from "@/lib/api"

interface User {
  _id: string
  name: string
  email: string
  createdAt: string
  updatedAt: string
  settings: {
    theme: string
    notifications: {
      email: boolean
      push: boolean
    }
  }
  apiKeys: any[]
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for stored token on mount
    const storedToken = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
    const storedUser = typeof window !== "undefined" ? localStorage.getItem("user") : null

    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const data = await authAPI.login({ email, password })
      setToken(data.accessToken)
      setUser(data.user)
      
      if (typeof window !== "undefined") {
        localStorage.setItem("accessToken", data.accessToken)
        localStorage.setItem("refreshToken", data.refreshToken)
        localStorage.setItem("user", JSON.stringify(data.user))
      }
      
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message || "Login failed" }
    }
  }

  const register = async (name: string, email: string, password: string) => {
    try {
      const data = await authAPI.register({ name, email, password })
      setToken(data.accessToken)
      setUser(data.user)
      
      if (typeof window !== "undefined") {
        localStorage.setItem("accessToken", data.accessToken)
        localStorage.setItem("refreshToken", data.refreshToken)
        localStorage.setItem("user", JSON.stringify(data.user))
      }
      
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message || "Registration failed" }
    }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken")
      localStorage.removeItem("refreshToken")
      localStorage.removeItem("user")
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
