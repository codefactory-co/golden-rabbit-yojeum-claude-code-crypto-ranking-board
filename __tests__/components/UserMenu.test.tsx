import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { UserMenu } from "@/components/auth/UserMenu"

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
  signOut: jest.fn(),
}))
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }))

import { useSession, signOut } from "next-auth/react"
const mockUseSession = useSession as jest.Mock
const mockSignOut = signOut as jest.Mock

describe("UserMenu", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("shows login button when not authenticated", () => {
    mockUseSession.mockReturnValue({ data: null, status: "unauthenticated" })
    render(<UserMenu />)
    expect(screen.getByRole("link", { name: /로그인/i })).toBeInTheDocument()
  })

  it("shows loading skeleton when session is loading", () => {
    mockUseSession.mockReturnValue({ data: null, status: "loading" })
    const { container } = render(<UserMenu />)
    // Loading state renders a pulse skeleton div instead of any buttons or links
    const loadingSkeletonElement = container.querySelector(".animate-pulse")
    expect(loadingSkeletonElement).toBeInTheDocument()
  })

  it("shows user name when authenticated", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "홍길동", email: "user@example.com", image: null } },
      status: "authenticated",
    })
    render(<UserMenu />)
    expect(screen.getByText("홍길동")).toBeInTheDocument()
  })

  it("shows user initials in avatar fallback when authenticated", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "홍길동", email: "user@example.com", image: null } },
      status: "authenticated",
    })
    render(<UserMenu />)
    // First 2 chars of name uppercased
    expect(screen.getByText("홍길")).toBeInTheDocument()
  })

  it("shows ?? as initials when user has no name", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: null, email: "user@example.com", image: null } },
      status: "authenticated",
    })
    render(<UserMenu />)
    expect(screen.getByText("??")).toBeInTheDocument()
  })

  it("calls signOut with callbackUrl when logout is clicked", async () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "홍길동", email: "user@example.com", image: null } },
      status: "authenticated",
    })
    mockSignOut.mockResolvedValue(undefined)

    render(<UserMenu />)

    // Open the dropdown
    const dropdownTriggerButton = screen.getByRole("button")
    await userEvent.click(dropdownTriggerButton)

    // Click logout item
    const logoutMenuItem = await screen.findByText("로그아웃")
    await userEvent.click(logoutMenuItem)

    expect(mockSignOut).toHaveBeenCalledWith({ callbackUrl: "/" })
  })
})
