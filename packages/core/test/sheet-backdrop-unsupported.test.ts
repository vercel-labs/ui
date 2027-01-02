// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"

const animated: { el: Element; pseudo?: string }[] = []
let backdropThrows = false
Element.prototype.animate = function (_keyframes, options) {
  const { pseudoElement } = (options ?? {}) as KeyframeAnimationOptions
  if (pseudoElement && backdropThrows) {
    throw new TypeError("'::backdrop' is an unsupported pseudo-element.")
  }
  animated.push({ el: this, pseudo: pseudoElement ?? undefined })
  return {
    onfinish: null,
    startTime: 0,
    currentTime: 0,
    cancel() {},
    pause() {},
  } as never
}

afterEach(() => {
  animated.length = 0
  document.body.replaceChildren()
  vi.unstubAllGlobals()
  vi.resetModules()
})

async function open() {
  vi.stubGlobal("CSS", { supports: () => true })
  const { createSheetEffects } =
    await import("../src/foundation/popups/sheet-effects")
  const host = document.body.appendChild(document.createElement("div"))
  const sheet = host.appendChild(document.createElement("div"))
  const effects = createSheetEffects({
    sheet,
    backdrop: () => undefined,
    dimmed: host,
    outlets: () => [],
    ancestors: () => [],
  })
  effects.apply(0)
  effects.play({
    type: "settle",
    extentAt: (elapsed) => Math.min(1, elapsed / 300),
    startTime: performance.now(),
    duration: 300,
  })
  return { host, sheet }
}

test("a sheet dims the host's ::backdrop as it opens", async () => {
  backdropThrows = false
  const { host, sheet } = await open()
  expect(animated.some(({ el, pseudo }) => el === host && pseudo)).toBe(true)
  expect(animated.some(({ el }) => el === sheet)).toBe(true)
})

test("a sheet still opens where the browser can't animate a ::backdrop", async () => {
  backdropThrows = true
  const { sheet } = await open()
  expect(animated.some(({ pseudo }) => pseudo)).toBe(false)
  expect(animated.some(({ el }) => el === sheet)).toBe(true)
})
