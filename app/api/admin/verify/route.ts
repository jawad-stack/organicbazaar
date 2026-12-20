import { NextResponse } from "next/server"
import {
  attachAdminCookie,
  clearAdminCookie,
  getAdminCredentials,
  isAdminAuthenticated,
} from "@/lib/auth/admin"

export async function GET(request: Request) {
  const authenticated = await isAdminAuthenticated(request)
  if (!authenticated) {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
  return NextResponse.json({ authenticated: true })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 400 })
    }

    const admin = getAdminCredentials()
    if (username === admin.username && password === admin.password) {
      const response = NextResponse.json({ ok: true })
      return attachAdminCookie(response, username)
    }

    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  } catch (error) {
    console.error("Auth verify error", error)
    return NextResponse.json({ error: "Verification failed" }, { status: 500 })
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  return clearAdminCookie(response)
}
