import { cn } from './utils'

describe('cn', () => {
  it('merges plain class name strings', () => {
    expect(cn('px-2', 'py-1')).toBe('px-2 py-1')
  })

  it('drops falsy values', () => {
    expect(cn('px-2', false, null, undefined, 0, 'py-1')).toBe('px-2 py-1')
  })

  it('applies conditional classes via objects', () => {
    expect(cn('base', { active: true, disabled: false })).toBe('base active')
  })

  it('resolves conflicting tailwind classes, keeping the last one', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })

  it('supports arrays of class values', () => {
    expect(cn(['px-2', 'py-1'], 'text-sm')).toBe('px-2 py-1 text-sm')
  })

  it('returns an empty string when given nothing', () => {
    expect(cn()).toBe('')
  })
})
