import { render, screen } from '@testing-library/react'
import Page from './page'

describe('Profile Page (route entry)', () => {
  it('renders the profile page title', () => {
    render(<Page />)
    expect(screen.getByText('내 프로필')).toBeInTheDocument()
  })

  it('renders all four profile sections via the ProfilePage component', () => {
    render(<Page />)
    expect(screen.getByText('프로필 이미지')).toBeInTheDocument()
    expect(screen.getByText('소개')).toBeInTheDocument()
    // "비밀번호 변경" / "로그아웃" each appear twice (card title + button label).
    expect(screen.getAllByText('비밀번호 변경').length).toBeGreaterThan(0)
    expect(screen.getAllByText('로그아웃').length).toBeGreaterThan(0)
  })
})
