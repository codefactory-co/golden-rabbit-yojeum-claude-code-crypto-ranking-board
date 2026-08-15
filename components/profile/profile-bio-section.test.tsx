import { render, screen } from '@testing-library/react'
import { ProfileBioSection } from './profile-bio-section'

describe('ProfileBioSection', () => {
  it('renders the bio text', () => {
    render(<ProfileBioSection bio="안녕하세요, 암호화폐를 좋아하는 개발자입니다." />)
    expect(
      screen.getByText('안녕하세요, 암호화폐를 좋아하는 개발자입니다.')
    ).toBeInTheDocument()
  })

  it('renders the section title', () => {
    render(<ProfileBioSection bio="자기소개" />)
    expect(screen.getByText('소개')).toBeInTheDocument()
  })

  it('renders a "수정" button', () => {
    render(<ProfileBioSection bio="자기소개" />)
    const editButton = screen.getByRole('button', { name: /수정/ })
    expect(editButton).toBeInTheDocument()
  })

  it('renders without crashing when bio is an empty string', () => {
    render(<ProfileBioSection bio="" />)
    expect(screen.getByText('소개')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /수정/ })).toBeInTheDocument()
  })

  it('renders a very long bio text in full', () => {
    const longBio = '가'.repeat(1000)
    render(<ProfileBioSection bio={longBio} />)
    expect(screen.getByText(longBio)).toBeInTheDocument()
  })

  it('renders bio text containing line breaks and special characters', () => {
    const specialBio = 'Line 1\nLine 2 <script>alert("x")</script> & "quotes"'
    render(<ProfileBioSection bio={specialBio} />)
    expect(
      screen.getByText(
        (_, element) => element?.tagName === 'P' && element.textContent === specialBio
      )
    ).toBeInTheDocument()
  })
})
