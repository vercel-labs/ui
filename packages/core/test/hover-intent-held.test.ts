import { afterEach, expect, test, vi } from "vitest"
import { createHoverIntent } from "../src/foundation/popups/hover"

afterEach(() => {
  vi.useRealTimers()
})

const leave = { pointerType: "mouse", clientX: 0, clientY: 0 } as PointerEvent

test("a close held by a nested popup goes ahead once that popup goes away", () => {
  vi.useFakeTimers()
  let held = true
  const close = vi.fn()
  const intent = createHoverIntent({
    trigger: () => undefined,
    popup: () => undefined,
    closesOnLeave: () => true,
    closeDelay: () => 100,
    close,
    held: () => held,
  })
  intent.leave(leave)
  vi.advanceTimersByTime(200)
  expect(close).not.toHaveBeenCalled()
  expect(intent.holding()).toBe(true)
  held = false
  intent.release()
  vi.advanceTimersByTime(100)
  expect(close).toHaveBeenCalledWith(leave)
  expect(intent.holding()).toBe(false)
})
