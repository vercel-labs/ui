// @vitest-environment jsdom
import { expect, test } from "vitest"
import { bind } from "../src/foundation/kernel/part"
import { menu } from "./menu-parts"

const press = () =>
  new PointerEvent("pointerdown", {
    pointerId: 1,
    pointerType: "mouse",
    isPrimary: true,
    button: 0,
    bubbles: true,
    cancelable: true,
  })

function view(disable: (trigger: HTMLButtonElement) => void) {
  const instance = menu({ id: "m" })
  const fieldset = document.body.appendChild(document.createElement("fieldset"))
  const trigger = fieldset.appendChild(document.createElement("button"))
  const unbind = bind(instance.part("trigger", {}), trigger)
  disable(trigger)
  const unmount = () => {
    unbind()
    instance.destroy()
    fieldset.remove()
  }
  return { trigger, isOpen: () => instance.get().open, unmount }
}

test("a mouse press opens the menu from an enabled trigger", () => {
  const menu = view(() => {})
  menu.trigger.dispatchEvent(press())
  expect(menu.isOpen()).toBe(true)
  menu.unmount()
})

test("a mouse press on a trigger in a disabled fieldset leaves the menu closed", () => {
  const menu = view((trigger) => {
    trigger.closest("fieldset")!.disabled = true
  })
  menu.trigger.dispatchEvent(press())
  expect(menu.isOpen()).toBe(false)
  menu.unmount()
})

test("a mouse press on a trigger disabled by its own attribute leaves the menu closed", () => {
  const menu = view((trigger) => {
    trigger.disabled = true
  })
  menu.trigger.dispatchEvent(press())
  expect(menu.isOpen()).toBe(false)
  menu.unmount()
})
