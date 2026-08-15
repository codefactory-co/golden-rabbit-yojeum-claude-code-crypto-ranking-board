import { fireEvent, render, screen } from '@testing-library/react'
import { ProfilePasswordSection } from './profile-password-section'

describe('ProfilePasswordSection', () => {
  it('renders the section title', () => {
    render(<ProfilePasswordSection />)
    // The title text also appears inside the button, so scope the match
    // to the non-button element (the CardTitle).
    const matches = screen.getAllByText('비밀번호 변경')
    const title = matches.find((el) => el.tagName !== 'BUTTON')
    expect(title).toBeInTheDocument()
  })

  it('renders the guidance text', () => {
    render(<ProfilePasswordSection />)
    expect(
      screen.getByText('주기적으로 비밀번호를 변경하여 계정을 안전하게 보호하세요.')
    ).toBeInTheDocument()
  })

  it('renders a "비밀번호 변경" button', () => {
    render(<ProfilePasswordSection />)
    const button = screen.getByRole('button', { name: /비밀번호 변경/ })
    expect(button).toBeInTheDocument()
  })

  it('renders the button as an enabled, clickable element', () => {
    render(<ProfilePasswordSection />)
    const button = screen.getByRole('button', { name: /비밀번호 변경/ })
    expect(button).toBeEnabled()
    expect(button).toHaveAttribute('type', 'button')
  })

  it('does not throw when the button is clicked, even though no action is wired up yet', () => {
    render(<ProfilePasswordSection />)
    const button = screen.getByRole('button', { name: /비밀번호 변경/ })
    expect(() => fireEvent.click(button)).not.toThrow()
    // Slot component: clicking currently has no visible side effect.
    expect(button).toBeInTheDocument()
  })

  it('renders without crashing', () => {
    const { container } = render(<ProfilePasswordSection />)
    expect(container).toBeTruthy()
  })
})
