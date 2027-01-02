// @vitest-environment jsdom
import { expect, test } from "vitest"
import { pressedScrollbar } from "../src/foundation/platform/scrollbar"

function measured(el: HTMLElement) {
  el.style.border = "1px solid"
  el.getBoundingClientRect = () => new DOMRect(0, 0, 332, 36)
  for (const [key, value] of Object.entries({
    clientLeft: 11,
    clientTop: 1,
    clientWidth: 310,
    clientHeight: 34,
  })) {
    Object.defineProperty(el, key, { value })
  }
  return el
}

const press = { clientX: 5, clientY: 18 } as PointerEvent

test("a press in a text input's side padding isn't on a scrollbar", () => {
  expect(
    pressedScrollbar(press, measured(document.createElement("input")))
  ).toBe(false)
})

test("the same press beside another element's content is on its scrollbar", () => {
  expect(pressedScrollbar(press, measured(document.createElement("div")))).toBe(
    true
  )
})
