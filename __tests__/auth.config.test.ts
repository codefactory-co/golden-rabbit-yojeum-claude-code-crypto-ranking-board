/**
 * Tests for auth.config.ts — the edge-safe NextAuth configuration.
 * We exercise the jwt and session callbacks directly.
 */
import { authConfig } from "@/auth.config"

type JwtCallbackParams = Parameters<
  NonNullable<NonNullable<typeof authConfig.callbacks>["jwt"]>
>[0]

type SessionCallbackParams = Parameters<
  NonNullable<NonNullable<typeof authConfig.callbacks>["session"]>
>[0]

describe("authConfig", () => {
  it("configures signIn page as /login", () => {
    expect(authConfig.pages?.signIn).toBe("/login")
  })

  it("configures error page as /login", () => {
    expect(authConfig.pages?.error).toBe("/login")
  })

  it("has an empty providers array (edge-safe config)", () => {
    expect(authConfig.providers).toEqual([])
  })
})

describe("authConfig.callbacks.jwt", () => {
  const jwtCallback = authConfig.callbacks!.jwt!

  it("adds role to token when user is present", async () => {
    const initialToken = { sub: "user-id-123" }
    const authenticatedUser = { id: "user-id-123", role: "USER" }

    const updatedToken = await jwtCallback({
      token: initialToken,
      user: authenticatedUser,
    } as JwtCallbackParams)

    expect(updatedToken.role).toBe("USER")
  })

  it("adds ADMIN role to token when user has ADMIN role", async () => {
    const initialToken = { sub: "admin-id-456" }
    const adminUser = { id: "admin-id-456", role: "ADMIN" }

    const updatedToken = await jwtCallback({
      token: initialToken,
      user: adminUser,
    } as JwtCallbackParams)

    expect(updatedToken.role).toBe("ADMIN")
  })

  it("returns token unchanged when user is not present (token refresh)", async () => {
    const existingToken = { sub: "user-id-123", role: "USER" }

    const updatedToken = await jwtCallback({
      token: existingToken,
      user: null as never,
    } as JwtCallbackParams)

    expect(updatedToken).toEqual(existingToken)
  })

  it("returns token unchanged when user is undefined", async () => {
    const existingToken = { sub: "user-id-789", role: "USER" }

    const updatedToken = await jwtCallback({
      token: existingToken,
    } as JwtCallbackParams)

    expect(updatedToken).toEqual(existingToken)
  })
})

describe("authConfig.callbacks.session", () => {
  const sessionCallback = authConfig.callbacks!.session!

  it("copies token.sub to session.user.id", async () => {
    const currentSession = {
      user: { id: "", name: "홍길동", email: "hong@example.com" },
      expires: "2099-01-01",
    }
    const jwtToken = { sub: "user-id-123", role: "USER" }

    const updatedSession = await sessionCallback({
      session: currentSession,
      token: jwtToken,
    } as SessionCallbackParams)

    expect(updatedSession.user.id).toBe("user-id-123")
  })

  it("copies token.role to session.user.role", async () => {
    const currentSession = {
      user: { id: "", name: "어드민", email: "admin@example.com" },
      expires: "2099-01-01",
    }
    const jwtToken = { sub: "admin-id-456", role: "ADMIN" }

    const updatedSession = await sessionCallback({
      session: currentSession,
      token: jwtToken,
    } as SessionCallbackParams)

    const sessionWithRole = updatedSession.user as typeof updatedSession.user & {
      role: string
    }
    expect(sessionWithRole.role).toBe("ADMIN")
  })

  it("returns session unchanged when session.user is falsy", async () => {
    const sessionWithoutUser = {
      user: null as never,
      expires: "2099-01-01",
    }
    const jwtToken = { sub: "user-id-123", role: "USER" }

    const updatedSession = await sessionCallback({
      session: sessionWithoutUser,
      token: jwtToken,
    } as SessionCallbackParams)

    expect(updatedSession.user).toBeNull()
  })
})
