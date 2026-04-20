import React from "react"
import { render, screen } from "@testing-library/react"
import LandingPage from "@/app/page"

describe("LandingPage", () => {
  it("renders the brand heading", () => {
    render(<LandingPage />)
    expect(screen.getByRole("heading", { name: "CRYPTO RANKING", level: 1 })).toBeInTheDocument()
  })

  it("renders a login link pointing to /login", () => {
    render(<LandingPage />)
    const loginLink = screen.getByRole("link", { name: /로그인/i })
    expect(loginLink).toHaveAttribute("href", "/login")
  })

  it("renders a register link pointing to /register", () => {
    render(<LandingPage />)
    const registerLink = screen.getByRole("link", { name: /회원가입/i })
    expect(registerLink).toHaveAttribute("href", "/register")
  })

  it("renders the service description", () => {
    render(<LandingPage />)
    expect(
      screen.getByText(/실시간 상위 20개 암호화폐/)
    ).toBeInTheDocument()
  })
})
