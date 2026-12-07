// @vitest-environment jsdom
// WebKit keeps drawing an animation from the first start time it's given, so
// an open waiting for its first frame is paused, never timed ahead.
import { afterEach, describe, expect, test } from "vitest"
import { sheetPhysics } from "../src/foundation/motion/physics"
import type {
  SheetDriver,
  SheetDriverOptions,
} from "../src/foundation/popups/sheet-driver"
import { createPointerDriver } from "../src/foundation/popups/sheet-pointer"
import { createScrollSnapDriver } from "../src/foundation/popups/sheet-scroll-snap"

const startTimes: { value: number | null; writtenAt: number }[] = []
let pauses = 0
Element.prototype.animate = function () {
  let startTime: number | null = null
  return {
    onfinish: null,
    cancel() {},
    pause: () => pauses++,
    get startTime() {
      return startTime
    },
    set startTime(value: number | null) {
      startTimes.push({ value, writtenAt: performance.now() })
      startTime = value
    },
  } as never
}
globalThis.IntersectionObserver = class {
  observe() {}
  disconnect() {}
} as never
const frames: FrameRequestCallback[] = []
window.requestAnimationFrame = (callback) => frames.push(callback)

function runFrame() {
  const time = performance.now()
  for (const callback of frames.splice(0)) {
    callback(time)
  }
  return time
}

let driver: SheetDriver | undefined
afterEach(() => {
  driver?.destroy()
  document.body.replaceChildren()
  startTimes.length = 0
  frames.length = 0
  pauses = 0
})

function open(create: (options: SheetDriverOptions) => SheetDriver) {
  const host = document.createElement("div")
  const sheet = host.appendChild(document.createElement("div"))
  document.body.append(host)
  const none = () => {}
  driver = create({
    sheet,
    host,
    side: () => "bottom",
    config: () => ({
      snapPoints: [{ id: "full", extent: 400 }],
      dimension: 1000,
      dismissible: true,
      expandOnScroll: true,
      physics: sheetPhysics.ios,
    }),
    size: () => 400,
    closedExtent: () => -120,
    reducedMotion: () => false,
    owns: () => true,
    canMouseDrag: () => true,
    onSnap: none,
    onRest: none,
    onDismiss: none,
    onDismissAttempt: none,
    onDragChange: none,
    isInteractive: () => false,
    onFrame: none,
    onMotion: none,
    onMotionStart: none,
  })
  driver.open("full", true)
}

describe.each([
  ["pointer", createPointerDriver],
  ["scroll-snap", createScrollSnapDriver],
])("an animated open with the %s driver", (_name, create) => {
  test("waits paused at its start, with no start time ahead", () => {
    open(create)
    expect(pauses).toBe(1)
    expect(startTimes).toEqual([])
  })

  test("starts at the time of the sheet's first drawn frame", () => {
    open(create)
    runFrame()
    const frameTime = runFrame()
    expect(startTimes.map(({ value }) => value)).toEqual([frameTime])
    expect(
      startTimes.every(
        ({ value, writtenAt }) => value !== null && value <= writtenAt
      )
    ).toBe(true)
  })
})
