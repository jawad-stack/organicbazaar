"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Check, Loader2 } from "lucide-react"

interface NewsletterSignupProps {
  source?: string
  variant?: "default" | "compact"
}

export function NewsletterSignup({ source = "storefront", variant = "default" }: NewsletterSignupProps) {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setLoading(true)
    setError("")
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source }),
      })

      const data = await response.json()
      if (!response.ok) {
        setError(data.error || "Unable to subscribe right now.")
        return
      }

      setSubmitted(true)
      setMessage(data.message || "Shukriya! You are subscribed.")
      setEmail("")
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 w-full">
      <div className={variant === "compact" ? "flex gap-2" : "flex flex-col sm:flex-row gap-3"}>
        <Input
          type="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
          className={variant === "compact" ? "flex-1 text-sm h-10 bg-background" : "flex-1 h-12 bg-background"}
        />
        <Button
          type="submit"
          size={variant === "compact" ? "default" : "lg"}
          disabled={loading}
          className={variant === "compact" ? "h-10 px-4 font-semibold whitespace-nowrap" : "h-12 px-8 font-semibold"}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : submitted ? (
            <>
              <Check className="w-4 h-4 mr-1.5" />
              Subscribed
            </>
          ) : (
            "Subscribe"
          )}
        </Button>
      </div>
      {message && <p className="text-xs font-medium text-primary">{message}</p>}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </form>
  )
}
