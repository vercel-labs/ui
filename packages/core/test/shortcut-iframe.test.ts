// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { createShortcuts } from "../src/foundation/shortcuts/create-shortcuts"

afterEach(() => document.body.replaceChildren())

const press = (target: Element) => {
  const view = target.ownerDocument.defaultView as Window & typeof globalThis
  target.dispatchEvent(
    new view.KeyboardEvent("keydown", {
      key: "k",
      bubbles: true,
      cancelable: true,
    })
  )
}

test("a shortcut whose element is in an iframe hears the keys pressed there, and not the page's", () => {
  const frame = document.body.appendChild(document.createElement("iframe"))
  const doc = frame.contentDocument!
  const trigger = doc.body.appendChild(doc.createElement("button"))
  const shortcuts = createShortcuts()
  const handler = vi.fn()
  const off = shortcuts.register("k", handler, { layer: trigger })
  press(trigger)
  expect(handler).toHaveBeenCalledOnce()
  press(document.body)
  expect(handler).toHaveBeenCalledOnce()
  off()
  press(trigger)
  expect(handler).toHaveBeenCalledOnce()
  shortcuts.destroy()
})

test("a page shortcut doesn't hear keys pressed in an iframe", () => {
  const frame = document.body.appendChild(document.createElement("iframe"))
  const doc = frame.contentDocument!
  const trigger = doc.body.appendChild(doc.createElement("button"))
  const shortcuts = createShortcuts()
  const page = vi.fn()
  shortcuts.register("k", page)
  shortcuts.register("j", () => {}, { layer: trigger })
  press(trigger)
  expect(page).not.toHaveBeenCalled()
  press(document.body)
  expect(page).toHaveBeenCalledOnce()
  shortcuts.destroy()
})
