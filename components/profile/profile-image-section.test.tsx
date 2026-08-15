import { render, screen } from '@testing-library/react'
import { ProfileImageSection } from './profile-image-section'

describe('ProfileImageSection', () => {
  it('renders the section title', () => {
    render(<ProfileImageSection name="김민준" avatarUrl="/avatar.jpg" />)
    expect(screen.getByText('프로필 이미지')).toBeInTheDocument()
  })

  it('renders the "이미지 변경" button', () => {
    render(<ProfileImageSection name="김민준" avatarUrl="/avatar.jpg" />)
    expect(
      screen.getByRole('button', { name: /이미지 변경/ })
    ).toBeInTheDocument()
  })

  it('shows the avatar fallback (first character of the name) while the image has not finished loading', () => {
    // jsdom never fires a real image load event, so Radix's AvatarImage
    // never mounts and AvatarFallback renders instead - this mirrors real
    // browser behavior before the <img> request resolves.
    render(<ProfileImageSection name="김민준" avatarUrl="/avatar.jpg" />)
    expect(screen.getByText('김')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('renders only the first character of a multi-character name in the fallback', () => {
    render(<ProfileImageSection name="Alice" avatarUrl="/avatar.jpg" />)
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  describe('once the avatar image finishes loading', () => {
    const originalSrcDescriptor = Object.getOwnPropertyDescriptor(
      global.Image.prototype,
      'src'
    )

    beforeEach(() => {
      // Radix's Avatar swaps AvatarFallback for AvatarImage only after the
      // underlying `new Image()` fires `onload`. jsdom never triggers real
      // network loads, so we simulate a successful load synchronously.
      Object.defineProperty(global.Image.prototype, 'src', {
        configurable: true,
        set(this: HTMLImageElement) {
          this.onload?.(new Event('load'))
        },
      })
    })

    afterEach(() => {
      if (originalSrcDescriptor) {
        Object.defineProperty(
          global.Image.prototype,
          'src',
          originalSrcDescriptor
        )
      }
    })

    it('renders the avatar image with the given src and alt text', () => {
      render(<ProfileImageSection name="김민준" avatarUrl="/avatar.jpg" />)
      const img = screen.getByRole('img')
      expect(img).toHaveAttribute('src', '/avatar.jpg')
      expect(img).toHaveAttribute('alt', '김민준')
    })

    it('falls back to the placeholder image when avatarUrl is empty', () => {
      render(<ProfileImageSection name="김민준" avatarUrl="" />)
      const img = screen.getByRole('img')
      expect(img).toHaveAttribute('src', '/placeholder-user.jpg')
      expect(img).toHaveAttribute('alt', '김민준')
    })
  })
})
