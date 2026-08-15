import { render, screen } from '@testing-library/react'
import { ProfileLogoutSection } from './profile-logout-section'

describe('ProfileLogoutSection', () => {
  it('renders the section title', () => {
    render(<ProfileLogoutSection />)
    expect(
      screen.getByText('로그아웃', { selector: 'div' })
    ).toBeInTheDocument()
  })

  it('renders the logout guidance text', () => {
    render(<ProfileLogoutSection />)
    expect(
      screen.getByText('현재 기기에서 로그아웃합니다.')
    ).toBeInTheDocument()
  })

  it('renders a logout button', () => {
    render(<ProfileLogoutSection />)
    const button = screen.getByRole('button', { name: /로그아웃/ })
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('type', 'button')
  })

  it('applies the destructive variant styling to the logout button', () => {
    render(<ProfileLogoutSection />)
    const button = screen.getByRole('button', { name: /로그아웃/ })
    expect(button).toHaveClass('bg-destructive')
    expect(button).toHaveClass('text-destructive-foreground')
  })
})
