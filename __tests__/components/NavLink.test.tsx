import React from "react"
import { render, screen } from "@testing-library/react"

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}))

import { NavLink } from "@/components/layout/NavLink"
import { usePathname } from "next/navigation"

const mockUsePathname = usePathname as jest.MockedFunction<typeof usePathname>

describe("NavLink", () => {
  it("renders a link with the correct href", () => {
    mockUsePathname.mockReturnValue("/dashboard")
    render(<NavLink href="/dashboard">CRYPTO RANKING</NavLink>)
    expect(screen.getByRole("link", { name: "CRYPTO RANKING" })).toHaveAttribute(
      "href",
      "/dashboard"
    )
  })

  it("applies active style when pathname matches href", () => {
    mockUsePathname.mockReturnValue("/dashboard")
    render(<NavLink href="/dashboard">CRYPTO RANKING</NavLink>)
    const link = screen.getByRole("link")
    expect(link.className).toContain("text-primary")
  })

  it("applies inactive style when pathname does not match href", () => {
    mockUsePathname.mockReturnValue("/")
    render(<NavLink href="/dashboard">CRYPTO RANKING</NavLink>)
    const link = screen.getByRole("link")
    expect(link.className).toContain("text-muted-foreground")
  })

  it("applies active style when pathname is a sub-path of href", () => {
    mockUsePathname.mockReturnValue("/dashboard/settings")
    render(<NavLink href="/dashboard">CRYPTO RANKING</NavLink>)
    const link = screen.getByRole("link")
    expect(link.className).toContain("text-primary")
  })
})
