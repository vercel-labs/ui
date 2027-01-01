// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { bind } from "../src/foundation/kernel/part"
import { setPlatform } from "../src/foundation/platform/platform"
import { trustSent } from "../src/foundation/kernel/trusted"
import { menu } from "./menu-parts"

const sent = new WeakSet<Event>()
trustSent(sent)

// As Chromium fires them: the context menu key and Shift+F10 with no button, a right-click with it held.
const contextMenu = (button: number) => {
  const event = new PointerEvent("contextmenu", {
    pointerType: "mouse",
    button,
    buttons: button === 2 ? 2 : 0,
    width: 1,
    height: 1,
    pressure: button === 2 ? 0.5 : 0,
    clientX: 40,
    clientY: 20,
    bubbles: true,
    cancelable: true,
  })
  sent.add(event)
  return event
}

const shiftF10 = () => {
  const event = new KeyboardEvent("keydown", {
    key: "F10",
    shiftKey: true,
    bubbles: true,
    cancelable: true,
  })
  sent.add(event)
  return event
}

afterEach(() => setPlatform("other"))

function openWith(event: Event) {
  const sources: string[] = []
  const instance = menu({
    id: "m",
    onOpenChange: (_open, { source }) => sources.push(source),
  })
  const area = document.body.appendChild(document.createElement("div"))
  area.tabIndex = 0
  const unbind = bind(instance.part("context-trigger", {}), area)
  area.focus()
  area.dispatchEvent(event)
  unbind()
  instance.destroy()
  area.remove()
  return sources
}

test("a context menu opened from the keyboard says the keyboard opened it", () => {
  expect(openWith(contextMenu(-1))).toEqual(["keyboard"])
})

test("a right-click still says the mouse opened it", () => {
  expect(openWith(contextMenu(2))).toEqual(["mouse"])
})

test("Shift+F10 opens the menu from the keyboard on Apple platforms, which fire no context menu event for it", () => {
  setPlatform("apple")
  expect(openWith(shiftF10())).toEqual(["keyboard"])
})

test("Shift+F10 leaves the menu to the context menu event elsewhere", () => {
  expect(openWith(shiftF10())).toEqual([])
})
