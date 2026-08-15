import { render, screen } from '@testing-library/react'
import { ProfilePage } from './profile-page'

describe('ProfilePage', () => {
  it('renders the page title', () => {
    render(<ProfilePage />)
    expect(screen.getByText('내 프로필')).toBeInTheDocument()
  })

  it('renders a back-to-ranking link pointing at the home route', () => {
    render(<ProfilePage />)
    const link = screen.getByRole('link', { name: /순위로 돌아가기/ })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/')
  })

  it('displays the mock user email in the header', () => {
    render(<ProfilePage />)
    expect(screen.getByText('minjun.kim@example.com')).toBeInTheDocument()
  })

  it('displays the mock user bio text', () => {
    render(<ProfilePage />)
    expect(
      screen.getByText(
        '암호화폐와 블록체인 기술에 관심이 많은 개발자입니다. 시장 동향을 분석하고 투자 전략을 연구합니다.'
      )
    ).toBeInTheDocument()
  })

  it('renders the profile image section with the mock user name as avatar fallback', () => {
    render(<ProfilePage />)
    expect(screen.getByText('프로필 이미지')).toBeInTheDocument()
    // AvatarFallback renders the first character of the mock user's name.
    expect(screen.getByText('김')).toBeInTheDocument()
  })

  it('renders the bio section', () => {
    render(<ProfilePage />)
    expect(screen.getByText('소개')).toBeInTheDocument()
  })

  it('renders the password section', () => {
    render(<ProfilePage />)
    // "비밀번호 변경" appears twice: the card title and the button label.
    expect(screen.getAllByText('비밀번호 변경').length).toBe(2)
  })

  it('renders the logout section', () => {
    render(<ProfilePage />)
    // "로그아웃" appears twice: the card title and the button label.
    expect(screen.getAllByText('로그아웃').length).toBe(2)
  })

  it('renders all four sections simultaneously (mount smoke test)', () => {
    render(<ProfilePage />)
    expect(screen.getByText('프로필 이미지')).toBeInTheDocument()
    expect(screen.getByText('소개')).toBeInTheDocument()
    expect(screen.getAllByText('비밀번호 변경').length).toBeGreaterThan(0)
    expect(screen.getAllByText('로그아웃').length).toBeGreaterThan(0)
  })

  it('lays the sections out in a responsive two-column grid', () => {
    const { container } = render(<ProfilePage />)
    const grid = container.querySelector('.grid')
    expect(grid).toBeInTheDocument()
    expect(grid).toHaveClass('grid-cols-1')
    expect(grid).toHaveClass('md:grid-cols-2')
  })
})
