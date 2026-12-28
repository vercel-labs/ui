// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { slider } from "../src/components/slider/slider"
import { attrs, bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

type Layout = { checkVisibility?: () => boolean }
const prototype = HTMLElement.prototype as Layout

let cleanups: (() => void)[] = []
// jsdom has no layout, so `checkVisibility` here stands in for the browser's:
// an element with `display: contents` has no box of its own.
beforeEach(() => {
  prototype.checkVisibility = function (this: HTMLElement) {
    return this.style.display !== "contents" && !this.closest("[hidden]")
  }
})
afterEach(() => {
  delete prototype.checkVisibility
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

// A slider with `display: contents`: its controls in a wrapper, its value beside them.
function volume(wrapper: { inert: boolean }) {
  const onValueChange = vi.fn()
  const instance = slider({ id: "volume", defaultValue: 20, onValueChange })
  const root = document.body.appendChild(document.createElement("div"))
  root.setAttribute("aria-label", "Volume")
  root.style.display = "contents"
  const value = root.appendChild(document.createElement("output"))
  const controls = root.appendChild(document.createElement("div"))
  controls.inert = wrapper.inert
  controls.toggleAttribute("inert", wrapper.inert)
  const control = controls.appendChild(document.createElement("div"))
  const track = control.appendChild(document.createElement("div"))
  const thumb = track.appendChild(document.createElement("div"))
  const input = thumb.appendChild(document.createElement("input"))
  for (const [el, part] of [
    [root, instance.part("root")],
    [value, instance.part("value")],
    [control, instance.part("control")],
    [track, instance.part("track")],
    [thumb, instance.part("thumb", { index: 0 })],
    [input, instance.part("thumb-input", { index: 0 })],
  ] as const) {
    for (const [name, attr] of Object.entries(attrs(part))) {
      if (attr !== undefined && name !== "style") {
        el.setAttribute(name, String(attr))
      }
    }
    cleanups.push(bind(part, el))
  }
  cleanups.push(() => instance.destroy())
  return { instance, onValueChange }
}

test("an agent can't change a slider with display: contents whose controls are inert beside its value", async () => {
  const { instance, onValueChange } = volume({ inert: true })
  const agent = createAgent()
  expect(agent.snapshot()).toMatchObject([
    { label: "Volume", disabled: true, actions: [] },
  ])
  const outcome = await agent.act({
    steps: [{ ref: "Volume", action: "setValue", args: [80] }],
  })
  expect(outcome.ok).toBe(false)
  expect(onValueChange).not.toHaveBeenCalled()
  expect(instance.get().value).toBe(20)
})

test("an agent changes a slider with display: contents whose controls take input", async () => {
  const { instance } = volume({ inert: false })
  const outcome = await createAgent().act({
    steps: [{ ref: "Volume", action: "setValue", args: [80] }],
  })
  expect(outcome.ok).toBe(true)
  expect(instance.get().value).toBe(80)
})
