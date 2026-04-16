import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { RegisterForm } from "@/components/auth/RegisterForm"

jest.mock("next-auth/react", () => ({ signIn: jest.fn() }))
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }))
jest.mock("@/components/auth/SocialButtons", () => ({
  SocialButtons: () => <div data-testid="social-buttons" />,
}))

global.fetch = jest.fn()

describe("RegisterForm", () => {
  beforeEach(() => (fetch as jest.Mock).mockClear())

  it("renders all required fields", () => {
    render(<RegisterForm />)
    expect(screen.getByLabelText(/이름/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/이메일/i)).toBeInTheDocument()
    expect(screen.getByLabelText("비밀번호")).toBeInTheDocument()
    expect(screen.getByLabelText(/비밀번호 확인/i)).toBeInTheDocument()
  })

  it("shows error when passwords do not match", async () => {
    render(<RegisterForm />)
    await userEvent.type(screen.getByLabelText(/이름/i), "홍길동")
    await userEvent.type(screen.getByLabelText(/이메일/i), "user@example.com")
    await userEvent.type(screen.getByLabelText("비밀번호"), "Password1")
    await userEvent.type(screen.getByLabelText(/비밀번호 확인/i), "Password2")
    await userEvent.click(screen.getByRole("button", { name: /회원가입/i }))
    expect(await screen.findByText(/비밀번호가 일치하지 않습니다/i)).toBeInTheDocument()
  })

  it("calls POST /api/auth/register on valid submit", async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) })
    render(<RegisterForm />)
    await userEvent.type(screen.getByLabelText(/이름/i), "홍길동")
    await userEvent.type(screen.getByLabelText(/이메일/i), "user@example.com")
    await userEvent.type(screen.getByLabelText("비밀번호"), "Password1")
    await userEvent.type(screen.getByLabelText(/비밀번호 확인/i), "Password1")
    await userEvent.click(screen.getByRole("button", { name: /회원가입/i }))
    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith("/api/auth/register", expect.objectContaining({ method: "POST" }))
    )
  })

  it("shows server error message when registration API returns an error", async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "이미 사용 중인 이메일입니다" }),
    })
    render(<RegisterForm />)
    await userEvent.type(screen.getByLabelText(/이름/i), "홍길동")
    await userEvent.type(screen.getByLabelText(/이메일/i), "existing@example.com")
    await userEvent.type(screen.getByLabelText("비밀번호"), "Password1")
    await userEvent.type(screen.getByLabelText(/비밀번호 확인/i), "Password1")
    await userEvent.click(screen.getByRole("button", { name: /회원가입/i }))
    expect(await screen.findByText("이미 사용 중인 이메일입니다")).toBeInTheDocument()
  })

  it("shows fallback server error when API returns no error message", async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    })
    render(<RegisterForm />)
    await userEvent.type(screen.getByLabelText(/이름/i), "홍길동")
    await userEvent.type(screen.getByLabelText(/이메일/i), "user@example.com")
    await userEvent.type(screen.getByLabelText("비밀번호"), "Password1")
    await userEvent.type(screen.getByLabelText(/비밀번호 확인/i), "Password1")
    await userEvent.click(screen.getByRole("button", { name: /회원가입/i }))
    expect(await screen.findByText("회원가입에 실패했습니다")).toBeInTheDocument()
  })
})
