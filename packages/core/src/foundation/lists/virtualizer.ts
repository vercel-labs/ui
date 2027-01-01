// Renders only the rows a scroller shows, measuring each as it renders and
// estimating the rest. Framework-free: an adapter renders `items()`. With
// `findable`, rows it doesn't render stay findable through hidden stand-ins.
import { isRTL } from "../platform/env"
import type { FindableHost, FindableRows, FindableSlot } from "./findable-rows"

let loading: Promise<typeof import("./findable-rows")> | undefined
const load = () => (loading ??= import("./findable-rows"))

/**
 * One row to render: where it starts along the scroller, in pixels, and its
 * size. `found` marks the row find in page matched last, until the next
 * match, until it scrolls away, or until someone presses or types in the list.
 * @experimental
 */
type VirtualItem = {
  index: number
  key: string
  start: number
  size: number
  lane?: number
  found?: true
}

/**
 * Where `scrollToIndex` puts a row. `auto` scrolls only as far as it takes to show it.
 * @experimental
 */
type VirtualAlign = "auto" | "start" | "center" | "end"

/**
 * How `createVirtualizer` reads the list.
 * @experimental
 */
type VirtualizerOptions = {
  /** How many rows the list has. Read on every update, so it can grow, like a list that loads more. */
  count: () => number
  /** The size of a row before it's measured, in pixels. A close guess keeps the scrollbar steady. */
  estimate: (index: number) => number
  /**
   * A stable key for each row, so a measured size follows its row when the
   * list sorts or filters. Defaults to the index.
   */
  key?: (index: number) => string
  /**
   * How many rows to render past each edge, so a fast scroll or Tab doesn't
   * show a gap. @defaultValue 4
   */
  overscan?: number
  /** Whether the list scrolls sideways. @defaultValue false */
  horizontal?: boolean
  /**
   * How many columns the rows fill side by side, or rows when horizontal.
   * Each row goes in the lane that ends first and keeps it by key, like a
   * masonry grid. Not a finite number counts as 1. @defaultValue 1
   */
  lanes?: number
  /** Pixels in the scroller before the first row, like a sticky header. @defaultValue 0 */
  scrollMargin?: number
  /**
   * Rows rendered wherever the scroller is, like the one with focus, so
   * scrolling it away doesn't drop focus to the page.
   */
  keep?: () => readonly number[]
  /**
   * Runs when the rendered rows come within `endThreshold` rows of the last,
   * to load more. Runs once per `count`, so it doesn't ask again before the
   * list grows.
   */
  onEnd?: () => void
  /** How close to the end `onEnd` runs, in rows. @defaultValue 10 */
  endThreshold?: number
  /**
   * The text the browser's find in page should find in a row, like its
   * title, so it finds rows that aren't rendered too. Keep it what the row
   * shows. Return a list of pieces to give each its own `findableText`.
   */
  findable?: (index: number) => string | readonly string[]
}

// A smooth `scrollToIndex` stops aiming at its row once someone scrolls or
// the scroll ends. Capturing lets a row's own key handler start one.
const aimEnds = ["pointerdown", "keydown", "wheel", "scrollend"] as const

// The input that ends an instant `scrollToIndex`. Read on the window, before
// any handler, so a handler that starts a jump keeps it.
const jumpEnds = ["pointerdown", "keydown", "wheel"] as const

// About half a second at 60Hz.
const followFrames = 30

/**
 * Renders a long list by rendering only what's in view. Connect it to the
 * scroller once it mounts, render `items()` absolutely positioned inside a
 * box `size()` tall, and measure each rendered row:
 *
 * ```ts
 * const rows = createVirtualizer({ count: () => data.length, estimate: () => 36 })
 * const disconnect = rows.connect(scroller)
 * rows.subscribe(render)
 * // For each of rows.items(): <div style="position:absolute; top:{start}px" ref={(el) => rows.measure(index, el)}>
 * ```
 *
 * `items()` keeps its identity until something changes, so it works as a
 * snapshot for `useSyncExternalStore` and its kind.
 * @experimental
 */
function createVirtualizer(options: VirtualizerOptions) {
  const keyOf = (index: number) => options.key?.(index) ?? String(index)
  const sizes = new Map<string, number>()
  const listeners = new Set<() => void>()
  let scroller: HTMLElement | undefined
  let offset = 0
  let viewport = 0
  // Where each row starts, rebuilt when a count or size changes.
  let starts: number[] = []
  // With lanes: each row's lane, kept by key so a measurement never moves a
  // row to another lane; the row before it in its lane; its size; the
  // furthest any row up to it reaches; and the lowest start from it on.
  let lanesOf: number[] | undefined
  let laneByKey = new Map<string, number>()
  let previous: number[] = []
  let sizesAt: number[] = []
  let reach: number[] = []
  let lowest: number[] = []
  // The first row a measurement moved since the lanes were last settled.
  let unsettled = Infinity
  let laidOutLanes = 1
  let dirty = true
  let snapshot: VirtualItem[] = []
  let total = 0
  let endedAt = -1
  // Each measured element and the row it shows now, which changes when the list sorts.
  const measured = new Map<Element, number>()
  let resizes: ResizeObserver | undefined
  // Rows the observer saw resize, recorded in the next frame: recording moves
  // rows and the scroller, which inside its callback WebKit reports as a loop.
  const resized = new Set<HTMLElement>()
  let resizeFrame = 0

  const elements = new Map<number, HTMLElement>()
  const slots = new Map<number, (FindableSlot | undefined)[]>()
  // A row back in `items()` before the framework renders keeps its elements,
  // and gets no new `findableText` call.
  const released = new Map<number, (FindableSlot | undefined)[]>()
  // A framework can give a released row's element to another row.
  const tokenOf = new WeakMap<HTMLElement, number>()
  let tokens = 0
  let foundIndex = -1
  let find: FindableRows | undefined
  // The contiguous rows in view and the overscan, apart from `keep`.
  let windowFrom = -1
  let windowTo = -1
  // After a jump, like a dragged scrollbar or a restored position, no row in
  // view was rendered before, so rows measured for the first time leave the
  // scroller where it was put instead of keeping what's in view still.
  let scrolled = false
  let landed = false
  // Where a smooth `scrollToIndex` is headed. Until it gets there, rows above
  // its row keep moving the scroller, so the row stays aligned.
  let aimed: number | undefined
  // An instant `scrollToIndex` the scroller follows as rows measure, until
  // someone scrolls: `at` is where it left the scroller, `key` its row when the
  // rows sort, `frames` how long it has waited for the box to grow.
  let jump:
    | {
        index: number
        key: string
        align: Exclude<VirtualAlign, "auto">
        at: number
        frames: number
      }
    | undefined
  let jumpFrame = 0

  const margin = () => options.scrollMargin ?? 0
  // Right to left, scrollLeft runs from 0 at the start to negative.
  const scrollLeftSign = () => (isRTL(scroller) ? -1 : 1)
  const sizeOf = (index: number) =>
    sizes.get(keyOf(index)) ?? options.estimate(index)

  const lanes = () => {
    const lanes = options.lanes ?? 1
    return Number.isFinite(lanes) ? Math.max(1, Math.floor(lanes)) : 1
  }

  function layout() {
    if (
      !dirty &&
      starts.length === options.count() &&
      laidOutLanes === lanes()
    ) {
      settle()
      return
    }
    dirty = false
    if (laidOutLanes !== lanes()) {
      laneByKey.clear()
    }
    laidOutLanes = lanes()
    unsettled = Infinity
    const count = options.count()
    starts = new Array(count)
    if (laidOutLanes === 1) {
      lanesOf = undefined
      let at = 0
      for (let i = 0; i < count; i++) {
        starts[i] = at
        at += sizeOf(i)
      }
      total = at
      return
    }
    lanesOf = new Array(count)
    previous = new Array(count)
    sizesAt = new Array(count)
    reach = new Array(count)
    lowest = new Array(count)
    const ends = new Array<number>(laidOutLanes).fill(0)
    const last = new Array<number>(laidOutLanes).fill(-1)
    // Only the rows the list still has keep their lane.
    const kept = new Map<string, number>()
    let furthest = 0
    for (let i = 0; i < count; i++) {
      const key = keyOf(i)
      const lane = laneByKey.get(key) ?? ends.indexOf(Math.min(...ends))
      kept.set(key, lane)
      starts[i] = ends[lane]
      lanesOf[i] = lane
      previous[i] = last[lane]
      last[lane] = i
      sizesAt[i] = sizeOf(i)
      ends[lane] += sizesAt[i]
      furthest = Math.max(furthest, ends[lane])
      reach[i] = furthest
    }
    laneByKey = kept
    total = furthest
    lowestFrom(count - 1)
  }

  // Lays the rows from the first one a measurement moved out again, in their
  // lanes, once for all the measurements since. Reads no keys.
  function settle() {
    if (!lanesOf || unsettled >= starts.length) {
      return
    }
    for (let i = unsettled; i < starts.length; i++) {
      const before = previous[i]
      starts[i] = before === -1 ? 0 : starts[before] + sizesAt[before]
      reach[i] = Math.max(i ? reach[i - 1] : 0, starts[i] + sizesAt[i])
    }
    unsettled = Infinity
    total = reach[starts.length - 1] ?? 0
    lowestFrom(starts.length - 1)
  }

  function lowestFrom(index: number) {
    for (let i = index; i >= 0; i--) {
      lowest[i] = Math.min(starts[i], lowest[i + 1] ?? Infinity)
    }
  }

  // The first row whose end is past `at`, by binary search. With lanes, the
  // first row that any row up to it reaches past `at`.
  function rowAt(at: number) {
    let low = 0
    let high = starts.length - 1
    while (low < high) {
      const middle = (low + high) >> 1
      const end = lanesOf ? reach[middle] : starts[middle] + sizeOf(middle)
      if (end <= at) {
        low = middle + 1
      } else {
        high = middle
      }
    }
    return Math.max(0, low)
  }

  function compute() {
    layout()
    const count = starts.length
    const overscan = options.overscan ?? 4
    const indexes = new Set<number>()
    if (count) {
      const from = rowAt(Math.max(0, offset - margin()))
      let to = from
      const end = offset - margin() + viewport
      // With lanes, the rows go on while any row after starts before the end.
      while (
        to < count - 1 &&
        (lanesOf ? lowest[to + 1] : starts[to] + sizeOf(to)) < end
      ) {
        to++
      }
      if (scrolled && aimed !== undefined) {
        landed = false
        if (Math.abs(offset - aimed) < 1) {
          aimed = undefined
        }
      } else if (scrolled) {
        landed = true
        for (let i = from; i <= to && landed; i++) {
          landed = !sizes.has(keyOf(i))
        }
      }
      windowFrom = Math.max(0, from - overscan)
      windowTo = Math.min(count - 1, to + overscan)
      for (let i = windowFrom; i <= windowTo; i++) {
        indexes.add(i)
      }
      scrolled = false
      for (const index of options.keep?.() ?? []) {
        if (index >= 0 && index < count) {
          indexes.add(index)
        }
      }
      if (
        options.onEnd &&
        to >= count - 1 - (options.endThreshold ?? 10) &&
        endedAt !== count
      ) {
        endedAt = count
        queueMicrotask(() => options.onEnd?.())
      }
    }
    const next = [...indexes]
      .sort((a, b) => a - b)
      .map((index) => ({
        index,
        key: keyOf(index),
        start: starts[index],
        size: sizeOf(index),
        ...(lanesOf && { lane: lanesOf[index] }),
        ...(index === foundIndex && { found: true as const }),
      }))
    const same =
      next.length === snapshot.length &&
      next.every(
        (item, i) =>
          item.key === snapshot[i].key &&
          item.start === snapshot[i].start &&
          item.size === snapshot[i].size &&
          item.index === snapshot[i].index &&
          item.lane === snapshot[i].lane &&
          item.found === snapshot[i].found
      )
    if (same) {
      return false
    }
    snapshot = next
    return true
  }

  function update() {
    if (!compute()) {
      return
    }
    if (
      foundIndex !== -1 &&
      !snapshot.some((item) => item.index === foundIndex)
    ) {
      foundIndex = -1
    }
    releaseSlots()
    find?.sync()
    for (const listener of [...listeners]) {
      listener()
    }
  }

  function setFound(index: number) {
    if (foundIndex === index) {
      return
    }
    foundIndex = index
    if (compute()) {
      for (const listener of [...listeners]) {
        listener()
      }
    }
  }

  const piecesOf = (index: number) => {
    const text = options.findable?.(index) ?? ""
    return typeof text === "string" ? [text] : [...text]
  }

  // Slots hold the stand-ins' own text once they load, and plain text until then.
  function adopt(index: number) {
    if (find) {
      return find.adopt(index)
    }
    const own = slots.get(index)
    if (!own || index >= options.count()) {
      return
    }
    const plain = piecesOf(index)
    own.forEach((slot, part) => {
      if (slot && slot.el.textContent !== plain[part]) {
        slot.el.textContent = plain[part] ?? ""
      }
    })
  }

  // Rows that left `items()` give their text back, also where a framework
  // calls a ref with null instead of running its cleanup.
  function releaseSlots() {
    if (!slots.size && !released.size) {
      return
    }
    const shown = new Set(snapshot.map((item) => item.index))
    for (const [index, own] of released) {
      const live = own.map((slot) =>
        slot?.el.isConnected && tokenOf.get(slot.el) === slot.token
          ? slot
          : undefined
      )
      const hasLive = live.some(Boolean)
      if (hasLive && !shown.has(index)) {
        continue
      }
      released.delete(index)
      if (hasLive && !slots.has(index)) {
        slots.set(index, live)
        adopt(index)
      }
    }
    for (const [index, own] of slots) {
      if (shown.has(index)) {
        continue
      }
      slots.delete(index)
      released.set(index, own)
      own.forEach((slot, part) => slot && find?.restore(index, part, slot.el))
    }
  }

  const host: FindableHost = {
    count: () => options.count(),
    pieces: piecesOf,
    horizontal: () => !!options.horizontal,
    scroller: () => scroller,
    items: () => snapshot,
    range: () => [windowFrom, windowTo],
    elements,
    slots,
    place(index) {
      layout()
      return { start: starts[index] + margin() - offset, size: sizeOf(index) }
    },
    reveal(index) {
      foundIndex = index
      api.scrollToIndex(index, { align: "center", behavior: "instant" })
      // Already there, so the scroll didn't render it as found.
      if (!snapshot.some((item) => item.found)) {
        foundIndex = -1
        setFound(index)
      }
    },
  }

  // With lanes, the rendered row that starts nearest below the top of the view.
  function topRow() {
    const top = offset - margin()
    let found = -1
    for (let i = Math.max(0, windowFrom); i <= windowTo; i++) {
      if (starts[i] >= top && (found === -1 || starts[i] < starts[found])) {
        found = i
      }
    }
    return found
  }

  function record(el: HTMLElement) {
    const index = measured.get(el)
    if (index === undefined) {
      return
    }
    const rect = el.getBoundingClientRect()
    const size = options.horizontal ? rect.width : rect.height
    const key = keyOf(index)
    if (!size || sizes.get(key) === size) {
      return
    }
    layout()
    // A row above the top that changes size would move what's in view, so
    // the scroller moves with it. A measured row across the top grows at its
    // end, below the top, like content opening inside it.
    const start = (starts[index] ?? 0) + margin()
    const measuredBefore = sizes.has(key)
    let above =
      !!scroller &&
      (measuredBefore
        ? start + sizeOf(index) <= offset
        : start < offset && !landed)
    let change = size - sizeOf(index)
    sizes.set(key, size)
    // Only the rows after this one move, so a measurement reads no keys.
    if (lanesOf && index < starts.length) {
      // Only the rows after it in its lane move, so the top row in view
      // measures how far what's in view moved.
      sizesAt[index] = size
      // From the row itself, so its own reach takes its new size.
      unsettled = Math.min(unsettled, index)
      const top = above ? topRow() : -1
      if (top === -1) {
        change = 0
      } else {
        const was = starts[top]
        settle()
        change = starts[top] - was
      }
    } else if (index < starts.length) {
      for (let i = index + 1; i < starts.length; i++) {
        starts[i] += change
      }
      total += change
    }
    // Writing the scroller where it already is would end a smooth scroll.
    above = above && change !== 0
    if (jump) {
      realign()
      follow()
    } else if (above && scroller) {
      if (options.horizontal) {
        scroller.scrollLeft += change * scrollLeftSign()
      } else {
        scroller.scrollTop += change
      }
      read()
      // Its own correction isn't a scroll, so a jump stays a jump.
      scrolled = false
    }
    update()
  }

  // Where the scroller goes to show `index` at `align`, within its range.
  // The rows show below `scrollMargin`, like under a sticky header.
  function targetOf(index: number, align: Exclude<VirtualAlign, "auto">) {
    const start = starts[index] + margin()
    const size = sizeOf(index)
    const to =
      align === "start"
        ? start - margin()
        : align === "end"
          ? start + size - viewport
          : start + size / 2 - (viewport + margin()) / 2
    return Math.max(0, Math.min(to, furthest()))
  }

  // How far the scroller can go now, which lags `size()` until the page
  // renders the box at its new size.
  function furthest() {
    return options.horizontal
      ? scroller!.scrollWidth - scroller!.clientWidth
      : scroller!.scrollHeight - scroller!.clientHeight
  }

  // Whether the row of the jump lies past where the scroller can go yet.
  function beyond() {
    if (!jump || jump.index >= starts.length) {
      return false
    }
    const start = starts[jump.index] + margin()
    const size = sizeOf(jump.index)
    const to =
      jump.align === "start"
        ? start - margin()
        : jump.align === "end"
          ? start + size - viewport
          : start + size / 2 - (viewport + margin()) / 2
    return to - furthest() >= 1
  }

  // Puts the row of the last jump back where it aimed, as rows measure.
  function realign() {
    if (!jump || !scroller) {
      jump = undefined
      return
    }
    // Aim at where the rows are after every measurement so far.
    layout()
    // A scroll the jump didn't make ends it, also before its event comes.
    read()
    if (Math.abs(offset - jump.at) >= 1) {
      jump = undefined
      return
    }
    // The rows sorted or changed: follow the row to its new index.
    if (jump.index >= starts.length || keyOf(jump.index) !== jump.key) {
      const key = jump.key
      const index = starts.findIndex((_, i) => keyOf(i) === key)
      if (index === -1) {
        jump = undefined
        return
      }
      jump.index = index
    }
    const target = targetOf(jump.index, jump.align)
    if (Math.abs(target - offset) >= 1) {
      scroller.scrollTo({
        ...(options.horizontal
          ? { left: target * scrollLeftSign() }
          : { top: target }),
        behavior: "instant",
      })
      read()
      scrolled = false
    }
    jump.at = offset
  }

  // The box the rows sit in grows when the page renders the new `size()`,
  // after a measurement, so the scroller's range lets the row in a frame or a
  // few later. It waits up to `followFrames` frames for it.
  function follow() {
    const view = scroller?.ownerDocument.defaultView
    if (!jump || jumpFrame || !view?.requestAnimationFrame) {
      return
    }
    jumpFrame = view.requestAnimationFrame(() => {
      jumpFrame = 0
      layout()
      realign()
      update()
      if (jump && beyond() && ++jump.frames < followFrames) {
        follow()
      }
    })
  }

  function read() {
    if (!scroller) {
      return
    }
    const next = options.horizontal
      ? scroller.scrollLeft * scrollLeftSign()
      : scroller.scrollTop
    scrolled ||= next !== offset
    offset = next
    viewport = options.horizontal ? scroller.clientWidth : scroller.clientHeight
  }

  const api = {
    /** The rows to render now, in order. Same array until something changes. */
    items() {
      compute()
      return snapshot
    },
    /** The height, or width when horizontal, of every row together, for the box the rows sit in. With lanes, of the longest lane. */
    size() {
      layout()
      return total
    },
    /** Calls `listener` whenever `items()` changes, until the returned function runs. */
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    /**
     * Reads the scroller on every scroll and resize, until the returned
     * function runs. With `findable`, also adds the layers that keep rows
     * that aren't rendered findable.
     */
    connect(
      el: HTMLElement,
      connectOptions: {
        /** Keeps rows that aren't rendered findable, through layers at the start and end of `el`. Needs the `findable` option. */
        findable?: boolean
      } = {}
    ) {
      scroller = el
      let connected = true
      if (connectOptions.findable && options.findable) {
        void load().then(({ attachFindable }) => {
          if (!connected || find) {
            return
          }
          find = attachFindable(host, el)
          for (const index of slots.keys()) {
            adopt(index)
          }
        })
      }
      // Pressing or typing in the list ends the found row.
      const done = () => {
        if (foundIndex === -1) {
          return
        }
        find?.release()
        setFound(-1)
      }
      el.addEventListener("pointerdown", done)
      el.addEventListener("keydown", done)
      const endAim = () => (aimed = undefined)
      for (const type of aimEnds) {
        el.addEventListener(type, endAim, { capture: true, passive: true })
      }
      const win = el.ownerDocument.defaultView
      const endJump = (event: Event) => {
        // The path, not the target, which a shadow root retargets to its host.
        if (event.composedPath().includes(el)) {
          jump = undefined
        }
      }
      for (const type of jumpEnds) {
        win?.addEventListener(type, endJump, { capture: true, passive: true })
      }
      const onScroll = () => {
        read()
        if (jump && Math.abs(offset - jump.at) >= 1) {
          jump = undefined
        }
        update()
      }
      el.addEventListener("scroll", onScroll, { passive: true })
      const view = el.ownerDocument.defaultView
      const box = view?.ResizeObserver
        ? new view.ResizeObserver(onScroll)
        : undefined
      box?.observe(el)
      onScroll()
      return () => {
        el.removeEventListener("scroll", onScroll)
        el.removeEventListener("pointerdown", done)
        el.removeEventListener("keydown", done)
        for (const type of aimEnds) {
          el.removeEventListener(type, endAim, { capture: true })
        }
        for (const type of jumpEnds) {
          win?.removeEventListener(type, endJump, { capture: true })
        }
        box?.disconnect()
        connected = false
        find?.detach()
        find = undefined
        if (scroller === el) {
          scroller = undefined
        }
      }
    },
    /**
     * Measures a rendered row, now and whenever it resizes, until the returned
     * function runs. Call it from the row's ref. Fixed-size rows can skip it.
     */
    measure(index: number, el: HTMLElement | null) {
      if (!el) {
        return () => {}
      }
      const first = !measured.has(el)
      // A reused element that shows another row now.
      const before = measured.get(el)
      if (
        before !== undefined &&
        before !== index &&
        elements.get(before) === el
      ) {
        elements.delete(before)
      }
      measured.set(el, index)
      elements.set(index, el)
      if (first) {
        const view = el.ownerDocument.defaultView
        if (!resizes && view?.ResizeObserver) {
          resizes = new view.ResizeObserver((entries) => {
            for (const entry of entries) {
              resized.add(entry.target as HTMLElement)
            }
            resizeFrame ||= view.requestAnimationFrame(() => {
              resizeFrame = 0
              const rows = [...resized]
              resized.clear()
              rows.forEach(record)
            })
          })
        }
        resizes?.observe(el)
      }
      record(el)
      return () => {
        const shown = measured.get(el)
        measured.delete(el)
        if (shown !== undefined && elements.get(shown) === el) {
          elements.delete(shown)
        }
        resizes?.unobserve(el)
      }
    },
    /** Scrolls so a row shows, measuring as it goes. */
    scrollToIndex(
      index: number,
      {
        align = "auto",
        behavior,
      }: { align?: VirtualAlign; behavior?: ScrollBehavior } = {}
    ) {
      layout()
      if (!scroller || index < 0 || index >= starts.length) {
        return
      }
      read()
      // A second call for the row it follows, like a re-render's, keeps it.
      const following = jump?.key === keyOf(index) ? jump : undefined
      jump = undefined
      const start = starts[index] + margin()
      const size = sizeOf(index)
      // `auto` aligns to the edge the row comes in from, or stays.
      const edge =
        align !== "auto"
          ? align
          : start < offset + margin()
            ? "start"
            : start + size > offset + viewport
              ? "end"
              : undefined
      if (!edge) {
        jump = following
        return
      }
      const target = targetOf(index, edge)
      const smooth =
        behavior === "smooth" ||
        (behavior !== "instant" &&
          scroller.ownerDocument.defaultView?.getComputedStyle(scroller)
            .scrollBehavior === "smooth")
      if (target === offset) {
        // Already there, like a second call for the same row: keep following it.
        if (!smooth) {
          jump = {
            index,
            key: keyOf(index),
            align: edge,
            at: offset,
            frames: 0,
          }
          follow()
        }
        return
      }
      scroller.scrollTo({
        ...(options.horizontal
          ? { left: target * scrollLeftSign() }
          : { top: target }),
        behavior,
      })
      read()
      // The row it scrolled to stays where it put it as the rows above measure.
      scrolled = false
      landed = false
      aimed = smooth && Math.abs(offset - target) >= 1 ? target : undefined
      if (!smooth) {
        jump = { index, key: keyOf(index), align: edge, at: offset, frames: 0 }
        follow()
      }
      update()
    },
    /** Reads the list again, like after its rows change without a scroll. Find in page sees the new text. */
    refresh() {
      dirty = true
      read()
      if (jump) {
        layout()
        realign()
      }
      update()
      if (find) {
        find.refresh()
      } else {
        for (const index of slots.keys()) {
          adopt(index)
        }
      }
    },
    /**
     * Renders a piece of a row's `findable` text into `el`, from the row's
     * ref, until the returned function runs. Render `el` empty: it holds the
     * very text find in page searches, so the browser highlights the match in
     * the row itself. `part` picks the piece when `findable` returns several.
     */
    findableText(index: number, el: HTMLElement | null, part = 0) {
      if (!el) {
        return () => {}
      }
      const own = slots.get(index) ?? []
      const token = ++tokens
      own[part] = { el, token }
      tokenOf.set(el, token)
      slots.set(index, own)
      adopt(index)
      return () => {
        // A ref that runs again with the same element in the same render keeps its text.
        queueMicrotask(() => {
          if (released.get(index)?.[part]?.token === token) {
            released.delete(index)
          }
          const list = slots.get(index)
          if (list?.[part]?.token !== token) {
            return
          }
          list[part] = undefined
          if (!list.some(Boolean)) {
            slots.delete(index)
          }
          find?.restore(index, part, el)
        })
      }
    },
    /** Forgets every measured size, like after a change that resizes every row. */
    reset() {
      sizes.clear()
      api.refresh()
    },
  }
  return api
}

/**
 * What `createVirtualizer` returns.
 * @experimental
 */
type Virtualizer = ReturnType<typeof createVirtualizer>

export {
  createVirtualizer,
  type VirtualAlign,
  type VirtualItem,
  type Virtualizer,
  type VirtualizerOptions,
}
