// @vitest-environment jsdom
import { expect, test } from "vitest"
import { registerHandle } from "../src/components/resizable/resizable-handles"
import { pushLayer } from "../src/foundation/platform/layers"

test("a popup open inside a panel keeps the presses over a handle", () => {
  const root = document.body.appendChild(document.createElement("div"))
  const panel = root.appendChild(document.createElement("div"))
  const handle = root.appendChild(document.createElement("div"))
  const menu = panel.appendChild(document.createElement("div"))
  handle.getBoundingClientRect = () => new DOMRect(0, 100, 300, 1)
  const starts: string[] = []
  const unregister = registerHandle({
    el: handle,
    root: () => root,
    axis: () => "y",
    cursor: () => "row-resize",
    start: (event) => starts.push((event.target as HTMLElement).id),
    hover: () => {},
  })
  panel.id = "panel"
  menu.id = "menu"
  const pop = pushLayer({
    el: menu,
    contains: (target) => menu.contains(target),
    active: () => true,
    modal: false,
  })
  const press = (target: HTMLElement) =>
    target.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        cancelable: true,
        isPrimary: true,
        pointerType: "mouse",
        clientX: 50,
        clientY: 100,
      })
    )
  press(menu)
  expect(starts).toEqual([])
  press(panel)
  expect(starts).toEqual(["panel"])
  pop()
  unregister()
  root.remove()
})
