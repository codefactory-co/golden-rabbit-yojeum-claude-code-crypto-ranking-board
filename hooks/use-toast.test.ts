import { act, renderHook } from '@testing-library/react'
import { reducer, toast, useToast } from './use-toast'

describe('toast reducer', () => {
  it('ADD_TOAST adds a toast and enforces the toast limit of 1', () => {
    const state = { toasts: [] as any[] }
    const toast1 = { id: '1', open: true }
    const toast2 = { id: '2', open: true }

    let next = reducer(state, { type: 'ADD_TOAST', toast: toast1 } as any)
    expect(next.toasts).toEqual([toast1])

    next = reducer(next, { type: 'ADD_TOAST', toast: toast2 } as any)
    expect(next.toasts).toEqual([toast2])
    expect(next.toasts).toHaveLength(1)
  })

  it('UPDATE_TOAST merges fields into only the matching toast', () => {
    const state = { toasts: [{ id: '1', title: 'old' }, { id: '2', title: 'keep' }] } as any

    const next = reducer(state, { type: 'UPDATE_TOAST', toast: { id: '1', title: 'new' } } as any)

    expect(next.toasts).toEqual([
      { id: '1', title: 'new' },
      { id: '2', title: 'keep' },
    ])
  })

  it('DISMISS_TOAST with an id closes only the matching toast', () => {
    const state = { toasts: [{ id: '1', open: true }, { id: '2', open: true }] } as any

    const next = reducer(state, { type: 'DISMISS_TOAST', toastId: '1' } as any)

    expect(next.toasts).toEqual([
      { id: '1', open: false },
      { id: '2', open: true },
    ])
  })

  it('DISMISS_TOAST without an id closes every toast', () => {
    const state = { toasts: [{ id: '1', open: true }, { id: '2', open: true }] } as any

    const next = reducer(state, { type: 'DISMISS_TOAST' } as any)

    expect(next.toasts.every((t: any) => t.open === false)).toBe(true)
  })

  it('REMOVE_TOAST with an id removes only the matching toast', () => {
    const state = { toasts: [{ id: '1' }, { id: '2' }] } as any

    const next = reducer(state, { type: 'REMOVE_TOAST', toastId: '1' } as any)

    expect(next.toasts).toEqual([{ id: '2' }])
  })

  it('REMOVE_TOAST without an id clears all toasts', () => {
    const state = { toasts: [{ id: '1' }, { id: '2' }] } as any

    const next = reducer(state, { type: 'REMOVE_TOAST' } as any)

    expect(next.toasts).toEqual([])
  })
})

describe('useToast / toast', () => {
  // toast()/useToast() share module-level state (memoryState) by design, so
  // these tests don't assume a pristine empty state up front. TOAST_LIMIT is
  // 1, so every toast() call still deterministically produces a single
  // known toast to assert against.

  it('adds a toast through the toast() helper and exposes it via useToast', () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      toast({ title: 'Hello' })
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].title).toBe('Hello')
    expect(result.current.toasts[0].open).toBe(true)
  })

  it('update() changes the fields of the created toast', () => {
    const { result } = renderHook(() => useToast())
    let created: ReturnType<typeof toast>

    act(() => {
      created = toast({ title: 'Original' })
    })
    act(() => {
      created.update({ id: created.id, title: 'Updated' } as any)
    })

    expect(result.current.toasts[0].title).toBe('Updated')
  })

  it('the dismiss() returned from toast() closes that toast', () => {
    const { result } = renderHook(() => useToast())
    let created: ReturnType<typeof toast>

    act(() => {
      created = toast({ title: 'Bye' })
    })
    act(() => {
      created.dismiss()
    })

    expect(result.current.toasts[0].open).toBe(false)
  })

  it('dismiss(id) from the hook closes a specific toast', () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      toast({ title: 'One' })
    })
    const id = result.current.toasts[0].id

    act(() => {
      result.current.dismiss(id)
    })

    expect(result.current.toasts[0].open).toBe(false)
  })

  it('only keeps the most recently created toast, per TOAST_LIMIT', () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      toast({ title: 'First' })
      toast({ title: 'Second' })
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].title).toBe('Second')
  })

  it('auto-removes a dismissed toast from state once the remove delay elapses', () => {
    jest.useFakeTimers()
    try {
      const { result } = renderHook(() => useToast())
      let created: ReturnType<typeof toast>

      act(() => {
        created = toast({ title: 'Auto-remove me' })
      })
      const id = created!.id

      act(() => {
        result.current.dismiss(id)
      })
      // DISMISS_TOAST only flips `open`; the toast itself is still present
      // until the queued REMOVE_TOAST timer fires.
      expect(result.current.toasts.find((t) => t.id === id)?.open).toBe(false)

      act(() => {
        jest.runAllTimers()
      })

      expect(result.current.toasts.find((t) => t.id === id)).toBeUndefined()
    } finally {
      jest.useRealTimers()
    }
  })

  it("onOpenChange(false) on a toast dismisses it, while onOpenChange(true) is a no-op", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      toast({ title: 'Controlled by Radix' })
    })
    const toastBeforeChange = result.current.toasts[0]

    act(() => {
      toastBeforeChange.onOpenChange?.(true)
    })
    expect(result.current.toasts[0].open).toBe(true)

    act(() => {
      toastBeforeChange.onOpenChange?.(false)
    })
    expect(result.current.toasts[0].open).toBe(false)
  })

  it('stops updating a component after it unmounts', () => {
    const { result, unmount } = renderHook(() => useToast())

    act(() => {
      toast({ title: 'Before unmount' })
    })
    const snapshotBeforeUnmount = result.current.toasts

    unmount()

    act(() => {
      toast({ title: 'After unmount' })
    })

    // The hook stopped listening at unmount, so its last snapshot is frozen
    // even though a new toast was created afterwards.
    expect(result.current.toasts).toBe(snapshotBeforeUnmount)
    expect(result.current.toasts[0].title).toBe('Before unmount')
  })
})
