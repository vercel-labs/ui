// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { checkbox } from "../src/components/checkbox/checkbox"
import { popover } from "../src/components/popover/popover"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

// Browsers reflect `inert` to the attribute, which a modal sets on the page
// behind it. jsdom doesn't.
Object.defineProperty(HTMLElement.prototype, "inert", {
  configurable: true,
  get(this: HTMLElement) {
    return this.hasAttribute("inert")
  },
  set(this: HTMLElement, value: boolean) {
    this.toggleAttribute("inert", value)
  },
})
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
  vi.useRealTimers()
})

function mount(drawAfter?: number, region?: string) {
  const main = document.body.appendChild(document.createElement("main"))
  const terms = checkbox({ id: "terms" })
  const label = main.appendChild(document.createElement("label"))
  const box = label.appendChild(document.createElement("button"))
  label.append("Accept the terms")
  const section = main.appendChild(document.createElement("section"))
  if (region) {
    section.toggleAttribute(region, true)
  }
  const trigger = section.appendChild(document.createElement("button"))
  trigger.textContent = "Share"
  const content = Object.assign(document.createElement("div"), {
    getAnimations: () => [],
  })
  content.setAttribute("aria-label", "Share settings")
  // Like a framework that draws the content a while after its state opens.
  const share = popover({
    id: "share",
    modal: true,
    onOpenChange: (open) => {
      if (open && drawAfter !== undefined) {
        setTimeout(() => {
          document.body.append(content)
          cleanups.push(bind(share.part("content"), content))
        }, drawAfter)
      }
    },
  })
  cleanups.push(
    bind(terms.part("root"), box),
    bind(share.part("trigger"), trigger),
    () => [terms, share].forEach((instance) => instance.destroy())
  )
  return { terms, share }
}

const steps = [
  { ref: "Share", action: "setOpen", args: [true] },
  { ref: "Accept the terms", action: "setChecked", args: [true] },
]

test("a step after one that opens a modal waits until it's drawn and the page behind it is inert", async () => {
  vi.useFakeTimers()
  const { terms } = mount(300)
  const outcome = createAgent().act({ steps })
  await vi.advanceTimersByTimeAsync(2000)
  expect((await outcome).error?.message).toMatch(/is behind/)
  expect(terms.get().checked).toBe(false)
})

test("a step after one that opens a modal that never draws doesn't run", async () => {
  vi.useFakeTimers()
  const { terms } = mount()
  const outcome = createAgent().act({ steps })
  await vi.advanceTimersByTimeAsync(6000)
  expect((await outcome).error?.message).toMatch(/not on the page yet/)
  expect(terms.get().checked).toBe(false)
})

test("a modal the agent can't see that never draws isn't named", async () => {
  vi.useFakeTimers()
  const { terms, share } = mount(undefined, "data-agent-hidden")
  share.api.setOpen(true)
  const outcome = createAgent().act({ steps: [steps[1]] })
  await vi.advanceTimersByTimeAsync(6000)
  const message = (await outcome).error?.message
  expect(message).toMatch(/^What is open is not on the page yet/)
  expect(message).not.toMatch(/Share|popover|\(c\d+\)/)
  expect(terms.get().checked).toBe(false)
})
