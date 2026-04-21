import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { LoginForm } from "@/components/auth/LoginForm"

jest.mock("next-auth/react", () => ({ signIn: jest.fn() }))
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }))
jest.mock("@/components/auth/SocialButtons", () => ({
  SocialButtons: () => <div data-testid="social-buttons" />,
}))

import { signIn } from "next-auth/react"
const mockSignIn = signIn as jest.Mock

describe("LoginForm", () => {
  beforeEach(() => mockSignIn.mockClear())

  it("renders email, password fields and submit button", () => {
    render(<LoginForm />)
    expect(screen.getByLabelText(/이메일/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/비밀번호/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /로그인/i })).toBeInTheDocument()
  })

  it("shows validation error when email is empty", async () => {
    render(<LoginForm />)
    await userEvent.click(screen.getByRole("button", { name: /로그인/i }))
    expect(await screen.findByText(/유효한 이메일/i)).toBeInTheDocument()
  })

  it("calls signIn with credentials on valid submit", async () => {
    mockSignIn.mockResolvedValueOnce({ error: null })
    render(<LoginForm />)
    await userEvent.type(screen.getByLabelText(/이메일/i), "user@example.com")
    await userEvent.type(screen.getByLabelText(/비밀번호/i), "password123")
    await userEvent.click(screen.getByRole("button", { name: /로그인/i }))
    await waitFor(() =>
      expect(mockSignIn).toHaveBeenCalledWith("credentials", {
        email: "user@example.com",
        password: "password123",
        redirect: false,
      })
    )
  })

  it("shows error message when credentials are invalid", async () => {
    mockSignIn.mockResolvedValueOnce({ error: "CredentialsSignin" })
    render(<LoginForm />)
    await userEvent.type(screen.getByLabelText(/이메일/i), "user@example.com")
    await userEvent.type(screen.getByLabelText(/비밀번호/i), "wrongpassword")
    await userEvent.click(screen.getByRole("button", { name: /로그인/i }))
    expect(await screen.findByText(/이메일 또는 비밀번호/i)).toBeInTheDocument()
  })
})
