// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { sourceOf } from "../src/foundation/kernel/modality"
import { trustSent } from "../src/foundation/kernel/trusted"

const sent = new WeakSet<Event>()
trustSent(sent)

afterEach(() => document.body.replaceChildren())

const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

function send<T extends Event>(el: Element, event: T) {
  sent.add(event)
  el.dispatchEvent(event)
  return event
}

function link() {
  const el = document.createElement("a")
  el.href = "#next"
  el.textContent = "Next"
  document.body.append(el)
  return el
}

function press(pointerType: "mouse" | "touch") {
  sourceOf()
  send(
    document.body,
    new PointerEvent("pointerdown", {
      bubbles: true,
      pointerType,
      width: 1,
      height: 1,
      pressure: 0.5,
    })
  )
}

test.each(["mouse", "touch"] as const)(
  "Enter on a link is the keyboard when its click has a click count, after a %s press",
  async (pointerType) => {
    press(pointerType)
    await tick()
    const el = link()
    send(el, new KeyboardEvent("keydown", { bubbles: true, key: "Enter" }))
    const click = send(
      el,
      new MouseEvent("click", { bubbles: true, detail: 1 })
    )
    expect(sourceOf(click)).toBe("keyboard")
  }
)

test("a click with a click count and no key behind it takes the last press's kind", async () => {
  press("touch")
  const el = link()
  send(el, new KeyboardEvent("keydown", { bubbles: true, key: "Enter" }))
  await tick()
  const click = send(el, new MouseEvent("click", { bubbles: true, detail: 1 }))
  expect(sourceOf(click)).toBe("touch")
})
