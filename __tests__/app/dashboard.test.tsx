/**
 * Tests for app/(protected)/dashboard/page.tsx — the server-side dashboard route.
 *
 * We mock auth() and redirect() so no real NextAuth or navigation calls occur,
 * and mock CryptoRankingBoard to isolate dashboard-level logic.
 */
import React from "react"
import { render, screen } from "@testing-library/react"

// Mock auth before importing the module
jest.mock("@/auth", () => ({
  auth: jest.fn(),
}))

jest.mock("next/navigation", () => ({
  redirect: jest.fn(),
}))

jest.mock("@/crypto-ranking-board", () => ({
  __esModule: true,
  default: () => React.createElement("div", { "data-testid": "crypto-board" }, "Crypto Board"),
}))

import DashboardPage from "@/app/(protected)/dashboard/page"
import { auth } from "@/auth"
import { redirect } from "next/navigation"

const mockAuth = auth as jest.MockedFunction<typeof auth>
const mockRedirect = redirect as jest.MockedFunction<typeof redirect>

describe("DashboardPage", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("redirects to /login when user is not authenticated", async () => {
    mockAuth.mockResolvedValue(null as never)

    // redirect() in Next.js throws internally to stop rendering, so we simulate that
    mockRedirect.mockImplementation(() => {
      throw new Error("NEXT_REDIRECT")
    })

    await expect(DashboardPage()).rejects.toThrow("NEXT_REDIRECT")

    expect(mockRedirect).toHaveBeenCalledWith("/login")
  })

  it("renders CryptoRankingBoard when user is authenticated", async () => {
    const authenticatedSession = {
      user: { id: "user-123", name: "홍길동", email: "hong@example.com" },
      expires: "2099-01-01",
    }
    mockAuth.mockResolvedValue(authenticatedSession as never)

    const dashboardElement = await DashboardPage()
    render(dashboardElement as React.ReactElement)

    expect(screen.getByTestId("crypto-board")).toBeInTheDocument()
    expect(mockRedirect).not.toHaveBeenCalled()
  })
})
