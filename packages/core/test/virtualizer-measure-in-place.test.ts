// @vitest-environment jsdom
// WebKit ends a smooth scroll, like the one Home or End starts, on any write
// to scrollTop, even one of the value it already has.
import { afterEach, expect, test } from "vitest"
import { createVirtualizer } from "../src/index"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

function scroller(contentHeight: () => number) {
  const el = document.createElement("div")
  let top = 0
  const writes: number[] = []
  Object.defineProperties(el, {
    clientHeight: { get: () => 200 },
    scrollHeight: { get: () => Math.max(200, contentHeight()) },
    scrollTop: {
      get: () => top,
      set: (value: number) => {
        writes.push(value)
        top = Math.max(0, Math.min(value, contentHeight() - 200))
      },
    },
  })
  document.body.append(el)
  return { el, writes }
}

function measureAbove(height: number) {
  const rows = createVirtualizer({
    count: () => 1000,
    estimate: () => 37,
    overscan: 4,
  })
  const { el, writes } = scroller(() => rows.size())
  cleanups.push(rows.connect(el))
  el.scrollTop = 3700
  el.dispatchEvent(new Event("scroll"))
  // A row in view measured, so the next scroll counts as moving, not landing.
  const inView = rows.items().find((item) => item.start >= 3700)!
  const seen = document.createElement("div")
  seen.getBoundingClientRect = () => ({ height: 37, width: 100 }) as DOMRect
  cleanups.push(rows.measure(inView.index, seen))
  el.scrollTop = 3701
  el.dispatchEvent(new Event("scroll"))
  writes.length = 0
  const above = rows.items().find((item) => item.start + item.size <= 3701)!
  const row = document.createElement("div")
  row.getBoundingClientRect = () => ({ height, width: 100 }) as DOMRect
  cleanups.push(rows.measure(above.index, row))
  return { el, writes }
}

test("a row above the view measured at its estimate leaves the scroller alone", () => {
  const { el, writes } = measureAbove(37)
  expect(writes).toEqual([])
  expect(el.scrollTop).toBe(3701)
})

test("a row above the view that measures taller keeps what's in view still", () => {
  const { el, writes } = measureAbove(50)
  expect(writes).toEqual([3714])
  expect(el.scrollTop).toBe(3714)
})
