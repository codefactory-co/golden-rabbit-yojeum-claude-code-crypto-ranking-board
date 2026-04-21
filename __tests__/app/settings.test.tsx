import React from "react"
import { render, screen } from "@testing-library/react"
import SettingsPage from "@/app/settings/page"

describe("SettingsPage", () => {
  it("renders the settings heading", () => {
    render(<SettingsPage />)
    expect(screen.getByRole("heading", { name: "[SETTINGS]", level: 1 })).toBeInTheDocument()
  })

  it("renders the placeholder message", () => {
    render(<SettingsPage />)
    expect(screen.getByText(/설정 준비 중/)).toBeInTheDocument()
  })
})
