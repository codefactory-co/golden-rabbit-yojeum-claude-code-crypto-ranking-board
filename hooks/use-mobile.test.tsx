import { renderHook, act } from '@testing-library/react'
import { useIsMobile } from './use-mobile'

function mockMatchMedia(matches: boolean) {
  const listeners: Array<(event: { matches: boolean }) => void> = []

  const mql = {
    matches,
    media: '',
    addEventListener: jest.fn((_event: string, cb: (event: { matches: boolean }) => void) => {
      listeners.push(cb)
    }),
    removeEventListener: jest.fn((_event: string, cb: (event: { matches: boolean }) => void) => {
      const index = listeners.indexOf(cb)
      if (index > -1) listeners.splice(index, 1)
    }),
  }

  window.matchMedia = jest.fn().mockReturnValue(mql)

  return {
    fireChange: () => listeners.forEach((cb) => cb({ matches })),
  }
}

describe('useIsMobile', () => {
  const originalInnerWidth = window.innerWidth

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: originalInnerWidth,
    })
    jest.restoreAllMocks()
  })

  it('returns true when the viewport is narrower than the breakpoint', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 500 })
    mockMatchMedia(true)

    const { result } = renderHook(() => useIsMobile())

    expect(result.current).toBe(true)
  })

  it('returns false when the viewport is at or above the breakpoint', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1200 })
    mockMatchMedia(false)

    const { result } = renderHook(() => useIsMobile())

    expect(result.current).toBe(false)
  })

  it('updates when the media query change event fires and cleans up on unmount', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1200 })
    const { fireChange } = mockMatchMedia(false)

    const { result, unmount } = renderHook(() => useIsMobile())
    expect(result.current).toBe(false)

    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 400 })
    act(() => {
      fireChange()
    })
    expect(result.current).toBe(true)

    unmount()
  })
})
