import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SocialButtons } from "@/components/auth/SocialButtons"

jest.mock("next-auth/react", () => ({
  signIn: jest.fn(),
}))

import { signIn } from "next-auth/react"
const mockSignIn = signIn as jest.Mock

describe("SocialButtons", () => {
  beforeEach(() => {
    mockSignIn.mockClear()
  })

  it("renders buttons for all four providers", () => {
    render(<SocialButtons />)
    expect(screen.getByRole("button", { name: /google/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /github/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /kakao/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /naver/i })).toBeInTheDocument()
  })

  it("calls signIn with 'google' when Google button is clicked", async () => {
    render(<SocialButtons />)
    await userEvent.click(screen.getByRole("button", { name: /google/i }))
    expect(mockSignIn).toHaveBeenCalledWith("google", { callbackUrl: "/dashboard" })
  })

  it("calls signIn with 'kakao' when Kakao button is clicked", async () => {
    render(<SocialButtons />)
    await userEvent.click(screen.getByRole("button", { name: /kakao/i }))
    expect(mockSignIn).toHaveBeenCalledWith("kakao", { callbackUrl: "/dashboard" })
  })
})
