// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { announce } from "../src/foundation/platform/announce"

const region = (priority: "polite" | "assertive") =>
  document.querySelector(
    `[data-ui-sdk-announcer="${priority === "assertive" ? "assertive" : ""}"]`
  )!

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  document.body.replaceChildren()
})

test("the live region empties once its message had time to be read", () => {
  announce("Saved")
  vi.advanceTimersByTime(100)
  expect(region("polite").textContent).toBe("Saved")
  vi.advanceTimersByTime(6900)
  expect(region("polite").textContent).toBe("Saved")
  vi.advanceTimersByTime(100)
  expect(region("polite").textContent).toBe("")
})

test("a newer message stays its own seven seconds", () => {
  announce("Saved", { priority: "assertive" })
  vi.advanceTimersByTime(5000)
  announce("Sent", { priority: "assertive" })
  vi.advanceTimersByTime(100)
  expect(region("assertive").textContent).toBe("Sent")
  vi.advanceTimersByTime(6000)
  expect(region("assertive").textContent).toBe("Sent")
  vi.advanceTimersByTime(1000)
  expect(region("assertive").textContent).toBe("")
})
