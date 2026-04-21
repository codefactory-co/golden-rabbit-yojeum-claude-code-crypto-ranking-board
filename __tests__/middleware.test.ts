/**
 * Tests for middleware.ts — route protection and redirect logic.
 *
 * The middleware wraps NextAuth's auth() callback. We mock next-auth so we can
 * test the inner handler logic directly without a real auth server.
 */

import { NextResponse } from "next/server"

// Capture the inner handler that auth() wraps so we can call it directly
let capturedMiddlewareHandler: ((req: unknown) => unknown) | null = null

jest.mock("next-auth", () => ({
  __esModule: true,
  default: jest.fn((_config: unknown) => ({
    auth: jest.fn((handler: (req: unknown) => unknown) => {
      capturedMiddlewareHandler = handler
      return handler
    }),
  })),
}))

jest.mock("@/auth.config", () => ({
  authConfig: { providers: [], pages: { signIn: "/login" } },
}))

jest.mock("next/server", () => ({
  NextResponse: {
    rewrite: jest.fn((url: URL) => ({ type: "rewrite", url })),
    redirect: jest.fn((url: URL) => ({ type: "redirect", url })),
    next: jest.fn(() => ({ type: "next" })),
  },
}))

// Import after mocking so the mock is applied
import "@/middleware"

function buildMockRequest({
  pathname,
  baseUrl = "http://localhost",
  userSession = null as { user?: { name?: string; role?: string } } | null,
}: {
  pathname: string
  baseUrl?: string
  userSession?: { user?: { name?: string; role?: string } } | null
}) {
  return {
    nextUrl: new URL(pathname, baseUrl),
    url: `${baseUrl}${pathname}`,
    auth: userSession,
  }
}

describe("middleware route protection", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe("unauthenticated user", () => {
    it("redirects to /login when accessing a protected route", () => {
      const mockRequest = buildMockRequest({
        pathname: "/dashboard",
        userSession: null,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.redirect).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: "/login" })
      )
    })

    it("allows access to / (public route)", () => {
      const mockRequest = buildMockRequest({
        pathname: "/",
        userSession: null,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.redirect).not.toHaveBeenCalled()
      expect(NextResponse.next).toHaveBeenCalled()
    })

    it("allows access to /login (public route)", () => {
      const mockRequest = buildMockRequest({
        pathname: "/login",
        userSession: null,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.redirect).not.toHaveBeenCalled()
    })

    it("allows access to /register (public route)", () => {
      const mockRequest = buildMockRequest({
        pathname: "/register",
        userSession: null,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.redirect).not.toHaveBeenCalled()
    })
  })

  describe("authenticated non-admin user", () => {
    const authenticatedUser = { user: { name: "홍길동", role: "USER" } }

    it("redirects to /dashboard when accessing /login while logged in", () => {
      const mockRequest = buildMockRequest({
        pathname: "/login",
        userSession: authenticatedUser,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.redirect).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: "/dashboard" })
      )
    })

    it("redirects to /dashboard when accessing /register while logged in", () => {
      const mockRequest = buildMockRequest({
        pathname: "/register",
        userSession: authenticatedUser,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.redirect).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: "/dashboard" })
      )
    })

    it("allows access to /dashboard for authenticated user", () => {
      const mockRequest = buildMockRequest({
        pathname: "/dashboard",
        userSession: authenticatedUser,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.redirect).not.toHaveBeenCalled()
      expect(NextResponse.next).toHaveBeenCalled()
    })

    it("rewrites to /403 when non-admin accesses /admin route", () => {
      const mockRequest = buildMockRequest({
        pathname: "/admin",
        userSession: authenticatedUser,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.rewrite).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: "/403" })
      )
    })

    it("rewrites to /403 when non-admin accesses /admin/users", () => {
      const mockRequest = buildMockRequest({
        pathname: "/admin/users",
        userSession: authenticatedUser,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.rewrite).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: "/403" })
      )
    })
  })

  describe("authenticated admin user", () => {
    const adminUser = { user: { name: "관리자", role: "ADMIN" } }

    it("allows admin to access /admin route", () => {
      const mockRequest = buildMockRequest({
        pathname: "/admin",
        userSession: adminUser,
      })

      capturedMiddlewareHandler!(mockRequest)

      expect(NextResponse.rewrite).not.toHaveBeenCalled()
      expect(NextResponse.next).toHaveBeenCalled()
    })
  })
})

describe("middleware config matcher", () => {
  it("exports a config object with a matcher array", async () => {
    const middlewareModule = await import("@/middleware")
    expect(middlewareModule.config).toBeDefined()
    expect(middlewareModule.config.matcher).toBeInstanceOf(Array)
    expect(middlewareModule.config.matcher.length).toBeGreaterThan(0)
  })
})
