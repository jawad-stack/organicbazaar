import crypto from "crypto"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export const ADMIN_COOKIE_NAME = "ob_admin_session"
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USER || "admin",
    password: process.env.ADMIN_PASS || "password123",
  }
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    `${getAdminCredentials().username}:${getAdminCredentials().password}:organic-bazaar-admin`
  )
}

function signPayload(payload: string): string {
  return crypto.createHmac("sha256", getSigningSecret()).update(payload).digest("base64url")
}

export function createAdminSessionToken(username: string): string {
  const expiresAt = Date.now() + SESSION_TTL_MS
  const payload = Buffer.from(JSON.stringify({ u: username, exp: expiresAt })).toString("base64url")
  const signature = signPayload(payload)
  return `${payload}.${signature}`
}

export function verifyAdminSessionToken(token?: string | null): boolean {
  if (!token || !token.includes(".")) return false
  const [payload, signature] = token.split(".")
  if (!payload || !signature) return false

  const expectedSignature = signPayload(payload)
  const sigBuf = Buffer.from(signature)
  const expectedBuf = Buffer.from(expectedSignature)
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"))
    return typeof parsed.exp === "number" && parsed.exp > Date.now() && parsed.u === getAdminCredentials().username
  } catch {
    return false
  }
}

export async function isAdminAuthenticated(request?: Request): Promise<boolean> {
  if (request) {
    const cookieHeader = request.headers.get("cookie") || ""
    const match = cookieHeader
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${ADMIN_COOKIE_NAME}=`))
    if (match) {
      const value = decodeURIComponent(match.slice(ADMIN_COOKIE_NAME.length + 1))
      if (verifyAdminSessionToken(value)) return true
    }
  }

  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
    return verifyAdminSessionToken(token)
  } catch {
    return false
  }
}

export async function requireAdmin(request?: Request): Promise<NextResponse | null> {
  const authenticated = await isAdminAuthenticated(request)
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized admin access" }, { status: 401 })
  }
  return null
}

export function attachAdminCookie(response: NextResponse, username: string): NextResponse {
  const token = createAdminSessionToken(username)
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  })
  return response
}

export function clearAdminCookie(response: NextResponse): NextResponse {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  })
  return response
}
