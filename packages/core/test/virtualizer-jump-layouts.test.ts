// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createVirtualizer } from "../src/index"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

// A 384px scroller, as jsdom has no layout. Right to left, scrollLeft runs
// from 0 to negative. Rows estimated at 32px measure between 80px and 110px.
function setup({ rtl = false, lanes = 1 }) {
  const rows = createVirtualizer({
    count: () => 600,
    estimate: () => 32,
    horizontal: rtl,
    lanes,
  })
  const el = document.createElement("div")
  el.style.direction = rtl ? "rtl" : "ltr"
  let at = 0
  const [client, scrollSize, position] = rtl
    ? ["clientWidth", "scrollWidth", "scrollLeft"]
    : ["clientHeight", "scrollHeight", "scrollTop"]
  const sign = rtl ? -1 : 1
  Object.defineProperties(el, {
    [client]: { get: () => 384 },
    [scrollSize]: { get: () => Math.max(384, rows.size()) },
    [position]: {
      get: () => at * sign,
      set: (value: number) => {
        at = Math.max(0, Math.min(value * sign, rows.size() - 384))
      },
    },
  })
  el.scrollTo = ((options: ScrollToOptions) => {
    Object.assign(el, { [position]: rtl ? options.left : options.top })
  }) as typeof el.scrollTo
  document.body.append(el)
  cleanups.push(rows.connect(el))
  const rendered = new Set<number>()
  const render = () => {
    let next = rows.items().find(({ index }) => !rendered.has(index))
    while (next) {
      const size = 80 + ((next.index * 7) % 31)
      const row = document.createElement("div")
      row.getBoundingClientRect = () =>
        ({ height: size, width: size }) as DOMRect
      rendered.add(next.index)
      cleanups.push(rows.measure(next.index, row))
      next = rows.items().find(({ index }) => !rendered.has(index))
    }
  }
  render()
  const edgesOf = (index: number) => {
    const item = rows.items().find((row) => row.index === index)
    return item && [item.start - at, item.start + item.size - at]
  }
  return { rows, render, edgesOf }
}

const layouts = [
  { name: "right to left", rtl: true },
  { name: "lanes", lanes: 3 },
  { name: "right to left lanes", rtl: true, lanes: 3 },
]

test.each(layouts)("a jump to the end follows its row: $name", (layout) => {
  const { rows, render, edgesOf } = setup(layout)
  rows.scrollToIndex(599, { align: "end" })
  render()
  expect(edgesOf(599)?.[1]).toBe(384)
})

test.each(layouts)("a jump to the start follows its row: $name", (layout) => {
  const { rows, render, edgesOf } = setup(layout)
  rows.scrollToIndex(300, { align: "start" })
  render()
  expect(edgesOf(300)?.[0]).toBe(0)
})

test.each(layouts)(
  "a jump follows its row when one resizes: $name",
  (layout) => {
    const { rows, render, edgesOf } = setup(layout)
    rows.scrollToIndex(300, { align: "end" })
    render()
    // The row before it in its lane grows, like when its image loads.
    const items = rows.items()
    const { lane } = items.find(({ index }) => index === 300)!
    const before = items
      .filter((item) => item.index < 300 && item.lane === lane)
      .at(-1)!
    const row = document.createElement("div")
    row.getBoundingClientRect = () => ({ height: 200, width: 200 }) as DOMRect
    cleanups.push(rows.measure(before.index, row))
    expect(edgesOf(300)?.[1]).toBe(384)
  }
)
