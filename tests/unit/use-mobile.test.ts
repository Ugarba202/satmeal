import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { useIsMobile } from "../../src/hooks/use-mobile"

describe("useIsMobile", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("tracks the mobile media query and unsubscribes on unmount", () => {
    let matches = false
    const listeners = new Set<() => void>()
    const mediaQuery = {
      get matches() {
        return matches
      },
      media: "(max-width: 767px)",
      onchange: null,
      addEventListener: vi.fn((_event: string, listener: () => void) => {
        listeners.add(listener)
      }),
      removeEventListener: vi.fn((_event: string, listener: () => void) => {
        listeners.delete(listener)
      }),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    } satisfies MediaQueryList

    vi.spyOn(window, "matchMedia").mockReturnValue(mediaQuery)

    const { result, unmount } = renderHook(() => useIsMobile())
    expect(result.current).toBe(false)

    act(() => {
      matches = true
      listeners.forEach((listener) => listener())
    })
    expect(result.current).toBe(true)

    act(() => {
      matches = false
      listeners.forEach((listener) => listener())
    })
    expect(result.current).toBe(false)

    unmount()
    expect(listeners.size).toBe(0)
  })
})
