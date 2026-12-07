// @vitest-environment jsdom
// A part with a button's role and a press, rendered as anything but a button,
// presses on Enter and Space the way a native button does.
import { afterEach, expect, test } from "vitest"
import { attrs, bind } from "../src/foundation/kernel/part"
import { definePrimitive } from "../src/foundation/kernel/primitive"

const pressed: string[] = []

const card = definePrimitive({
  name: "card",
  state: () => ({}),
  api: () => ({}),
  slots: (slot) => ({
    root: slot({
      role: "button",
      focus: "tab-stop",
      press: () => pressed.push("card"),
      attrs: () => ({ tabindex: "0", "aria-label": "Card" }),
    }),
  }),
})

afterEach(() => {
  pressed.length = 0
  document.body.replaceChildren()
})

function render(tag: string, namespace?: string) {
  const el = namespace
    ? document.createElementNS(namespace, tag)
    : document.createElement(tag)
  const part = card({ id: "c" }).part("root")
  for (const [name, value] of Object.entries(attrs(part))) {
    if (value !== undefined) {
      el.setAttribute(name, value)
    }
  }
  document.body.append(el)
  bind(part, el as HTMLElement)
  return el
}

const key = (el: Element, type: "keydown" | "keyup", key: string) => {
  const event = new KeyboardEvent(type, {
    key,
    bubbles: true,
    cancelable: true,
  })
  el.dispatchEvent(event)
  return event
}

test("Enter presses as it goes down, and Space as it comes up", () => {
  const el = render("div")
  key(el, "keydown", "Enter")
  expect(pressed).toEqual(["card"])
  expect(key(el, "keydown", " ").defaultPrevented).toBe(true)
  expect(pressed).toEqual(["card"])
  key(el, "keyup", " ")
  expect(pressed).toEqual(["card", "card"])
})

test("an SVG group presses on Enter and Space too", () => {
  const el = render("g", "http://www.w3.org/2000/svg")
  key(el, "keydown", "Enter")
  key(el, "keydown", " ")
  key(el, "keyup", " ")
  expect(pressed).toEqual(["card", "card"])
})

test("a native button is left to press itself", () => {
  const el = render("button")
  key(el, "keydown", "Enter")
  key(el, "keydown", " ")
  key(el, "keyup", " ")
  expect(pressed).toEqual([])
})

test("a keydown something else handled presses nothing", () => {
  const el = render("div")
  el.addEventListener("keydown", (event) => event.preventDefault(), {
    capture: true,
  })
  key(el, "keydown", "Enter")
  key(el, "keydown", " ")
  key(el, "keyup", " ")
  expect(pressed).toEqual([])
})
