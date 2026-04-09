import { render, screen } from "@testing-library/react"
import { UserMenu } from "@/components/auth/UserMenu"

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
  signOut: jest.fn(),
}))
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }))

import { useSession } from "next-auth/react"
const mockUseSession = useSession as jest.Mock

describe("UserMenu", () => {
  it("shows login button when not authenticated", () => {
    mockUseSession.mockReturnValue({ data: null, status: "unauthenticated" })
    render(<UserMenu />)
    expect(screen.getByRole("link", { name: /로그인/i })).toBeInTheDocument()
  })

  it("shows user name when authenticated", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "홍길동", email: "user@example.com", image: null } },
      status: "authenticated",
    })
    render(<UserMenu />)
    expect(screen.getByText("홍길동")).toBeInTheDocument()
  })
})
