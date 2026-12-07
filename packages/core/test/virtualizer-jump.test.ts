// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createVirtualizer } from "../src/index"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

// A 720px scroller whose scroll position can be set, as jsdom has no layout.
function scroller(contentHeight: () => number) {
  const el = document.createElement("div")
  let top = 0
  Object.defineProperties(el, {
    clientHeight: { get: () => 720 },
    clientWidth: { get: () => 300 },
    scrollHeight: { get: () => Math.max(720, contentHeight()) },
    scrollTop: {
      get: () => top,
      set: (value: number) => {
        top = Math.max(0, Math.min(value, contentHeight() - 720))
      },
    },
  })
  // A smooth scroll only notes where it's headed, and the test moves it.
  el.scrollTo = ((options: ScrollToOptions) => {
    if (options.behavior === "smooth") {
      el.dataset.smoothTo = String(options.top)
    } else {
      el.scrollTop = options.top ?? top
    }
  }) as typeof el.scrollTo
  document.body.append(el)
  return el
}

// Rows estimated at 64px that measure 100px, each rendered as it shows.
function setup() {
  const rows = createVirtualizer({ count: () => 1000, estimate: () => 64 })
  const el = scroller(() => rows.size())
  cleanups.push(rows.connect(el))
  const rendered = new Map<number, HTMLElement>()
  const render = () => {
    let next = rows.items().find(({ index }) => !rendered.has(index))
    while (next) {
      const row = document.createElement("div")
      row.getBoundingClientRect = () => ({ height: 100, width: 300 }) as DOMRect
      rendered.set(next.index, row)
      cleanups.push(rows.measure(next.index, row))
      next = rows.items().find(({ index }) => !rendered.has(index))
    }
  }
  const scrollTo = (top: number) => {
    el.scrollTop = top
    el.dispatchEvent(new Event("scroll"))
    render()
  }
  render()
  return { rows, el, render, scrollTo }
}

// Renders the rows not rendered yet, by key, each 100px.
function renderRows(
  rows: ReturnType<typeof createVirtualizer>,
  rendered: Set<string>
) {
  let next = rows.items().find(({ key }) => !rendered.has(key))
  while (next) {
    const row = document.createElement("div")
    row.getBoundingClientRect = () => ({ height: 100, width: 300 }) as DOMRect
    rendered.add(next.key)
    cleanups.push(rows.measure(next.index, row))
    next = rows.items().find(({ key }) => !rendered.has(key))
  }
}

const scrollTo = (el: HTMLElement, top: number) => {
  el.scrollTop = top
  el.dispatchEvent(new Event("scroll"))
}

const topOf = (rows: ReturnType<typeof createVirtualizer>, index: number) =>
  rows.items().find((item) => item.index === index)!.start

test("rows measured after a jump leave the scroller where the jump put it", () => {
  const { el, scrollTo } = setup()
  scrollTo(2500)
  expect(el.scrollTop).toBe(2500)
})

test("rows measured above the fold while scrolling back up keep the rows in view still", () => {
  const { rows, el, scrollTo } = setup()
  scrollTo(2500)
  const shown = rows.items().find((item) => item.start >= el.scrollTop)!
  const before = shown.start - el.scrollTop
  scrollTo(el.scrollTop - 200)
  expect(el.scrollTop).toBeGreaterThan(2300)
  expect(topOf(rows, shown.index) - el.scrollTop).toBe(before + 200)
})

test("scrollToIndex keeps its row at the top as the rows above it measure", () => {
  const { rows, el, render } = setup()
  rows.scrollToIndex(500, { align: "start" })
  render()
  expect(topOf(rows, 500)).toBe(el.scrollTop)
})

test("a measured row above the fold that resizes after a jump moves the scroller, and the rows measured after it don't", () => {
  const rows = createVirtualizer({ count: () => 1000, estimate: () => 64 })
  const el = scroller(() => rows.size())
  cleanups.push(rows.connect(el))
  el.scrollTop = 2500
  el.dispatchEvent(new Event("scroll"))
  const above = rows.items()[0].index
  let height = 100
  const row = document.createElement("div")
  row.getBoundingClientRect = () => ({ height, width: 300 }) as DOMRect
  cleanups.push(rows.measure(above, row))
  expect(el.scrollTop).toBe(2500)
  height = 150
  cleanups.push(rows.measure(above, row))
  expect(el.scrollTop).toBe(2550)
  const measured = new Set([above])
  let next = rows.items().find(({ index }) => !measured.has(index))
  while (next) {
    const other = document.createElement("div")
    other.getBoundingClientRect = () => ({ height: 100, width: 300 }) as DOMRect
    measured.add(next.index)
    cleanups.push(rows.measure(next.index, other))
    next = rows.items().find(({ index }) => !measured.has(index))
  }
  expect(el.scrollTop).toBe(2550)
})

test("rows measured at a position restored before connect leave the scroller there", () => {
  const rows = createVirtualizer({ count: () => 1000, estimate: () => 64 })
  const el = scroller(() => rows.size())
  el.scrollTop = 2500
  cleanups.push(rows.connect(el))
  renderRows(rows, new Set())
  expect(el.scrollTop).toBe(2500)
})

test("rows a filter puts in view are new, so a scroll among them still lands where it was put", () => {
  let keys = Array.from({ length: 1000 }, (_, index) => `a${index}`)
  const rows = createVirtualizer({
    count: () => keys.length,
    estimate: () => 64,
    key: (index) => keys[index],
  })
  const el = scroller(() => rows.size())
  cleanups.push(rows.connect(el))
  const rendered = new Set<string>()
  scrollTo(el, 2500)
  renderRows(rows, rendered)
  keys = keys.map((key) => key.replace("a", "b"))
  rows.refresh()
  scrollTo(el, 2400)
  renderRows(rows, rendered)
  expect(el.scrollTop).toBe(2400)
})

test("a smooth scrollToIndex keeps its row at the top through a large step on the way", () => {
  const rows = createVirtualizer({ count: () => 1000, estimate: () => 64 })
  const el = scroller(() => rows.size())
  cleanups.push(rows.connect(el))
  const rendered = new Set<string>()
  renderRows(rows, rendered)
  rows.scrollToIndex(500, { align: "start", behavior: "smooth" })
  const target = Number(el.dataset.smoothTo)
  scrollTo(el, target / 2)
  scrollTo(el, target)
  renderRows(rows, rendered)
  expect(topOf(rows, 500)).toBe(el.scrollTop)
})

test("a scrollToIndex that can't go past the end leaves a later jump a jump", () => {
  const rows = createVirtualizer({ count: () => 1000, estimate: () => 64 })
  const el = scroller(() => rows.size())
  cleanups.push(rows.connect(el))
  const rendered = new Set<string>()
  while (el.scrollTop < rows.size() - 720) {
    scrollTo(el, rows.size() - 720)
    renderRows(rows, rendered)
  }
  const bottom = el.scrollTop
  rows.scrollToIndex(999, { align: "start" })
  expect(el.scrollTop).toBe(bottom)
  scrollTo(el, 2500)
  renderRows(rows, rendered)
  expect(el.scrollTop).toBe(2500)
})
