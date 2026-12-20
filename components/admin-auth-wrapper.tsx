"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Lock, LogOut, Package, FileText, Upload, ExternalLink } from "lucide-react"

export function AdminAuthWrapper({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [checking, setChecking] = useState(true)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true
    async function verifySession() {
      try {
        const res = await fetch("/api/admin/verify", { method: "GET" })
        if (active && res.ok) {
          sessionStorage.setItem("adminAuth", "true")
          setIsAuthenticated(true)
        } else if (active) {
          sessionStorage.removeItem("adminAuth")
          setIsAuthenticated(false)
        }
      } catch {
        if (active) setIsAuthenticated(false)
      } finally {
        if (active) setChecking(false)
      }
    }
    verifySession()
    return () => {
      active = false
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const response = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      if (response.ok) {
        sessionStorage.setItem("adminAuth", "true")
        setIsAuthenticated(true)
        setPassword("")
      } else {
        setError("Invalid username or password")
      }
    } catch {
      setError("Authentication failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/verify", { method: "DELETE" })
    } finally {
      sessionStorage.removeItem("adminAuth")
      setIsAuthenticated(false)
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Verifying admin session...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md p-8 border-primary/20 shadow-lg">
          <div className="flex flex-col items-center mb-6">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
              <Lock className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Organic Bazaar Admin</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to manage products, blog posts, and uploads</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                {error}
              </div>
            )}

            <div>
              <Label htmlFor="admin-username">Username</Label>
              <Input
                id="admin-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>

            <div>
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/60 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground mr-2">Admin Panel</span>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/products" className="gap-1.5">
                <Package className="w-4 h-4" />
                Products
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/blog" className="gap-1.5">
                <FileText className="w-4 h-4" />
                Blog
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/upload" className="gap-1.5">
                <Upload className="w-4 h-4" />
                Images
              </Link>
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/" className="gap-1.5">
                <ExternalLink className="w-3.5 h-3.5" />
                Storefront
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout} className="gap-1.5">
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
      {children}
    </div>
  )
}
