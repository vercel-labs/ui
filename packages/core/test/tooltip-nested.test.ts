// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { tooltip } from "../src/components/tooltip/tooltip"
import { mount } from "../src/testing/mount"

const unmounts: (() => void)[] = []
afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount())
  document.body.replaceChildren()
})

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function pointer(el: Element, type: string, relatedTarget: Element | null) {
  el.dispatchEvent(
    new PointerEvent(type, {
      pointerType: "mouse",
      relatedTarget,
      clientX: 1000,
      clientY: 1000,
    })
  )
}

// jsdom doesn't track the pointer, so the test says where it is.
function hovered(el: Element) {
  const matches = el.matches.bind(el)
  el.matches = (selector: string) => selector === ":hover" || matches(selector)
}

function nested() {
  const outer = mount(
    tooltip,
    { delay: 0 },
    `<div><trigger>Cell</trigger><content>A note on the cell</content></div>`
  )
  const inner = mount(
    tooltip,
    { delay: 0 },
    `<div><trigger>Check</trigger><content>Run the check</content></div>`
  )
  unmounts.push(inner.unmount, outer.unmount)
  const cell = outer.part("trigger")!
  const check = inner.part("trigger")!
  cell.append(check)
  return { outer, inner, cell, check }
}

test("a tooltip on a trigger inside another's covers it, and the outer one shows again once the pointer leaves the inner trigger for the outer", async () => {
  const { outer, inner, cell, check } = nested()
  pointer(cell, "pointerenter", null)
  await wait(10)
  expect(outer.state.open).toBe(true)
  pointer(check, "pointerenter", cell)
  await wait(10)
  expect(inner.state.open).toBe(true)
  expect(outer.state.open).toBe(false)
  hovered(cell)
  pointer(check, "pointerleave", cell)
  await wait(10)
  expect(inner.state.open).toBe(false)
  expect(outer.state.open).toBe(true)
})

test("the covered tooltip stays closed when the pointer left both triggers", async () => {
  const { outer, inner, cell, check } = nested()
  pointer(cell, "pointerenter", null)
  await wait(10)
  pointer(check, "pointerenter", cell)
  await wait(10)
  pointer(check, "pointerleave", null)
  pointer(cell, "pointerleave", null)
  await wait(10)
  expect(inner.state.open).toBe(false)
  expect(outer.state.open).toBe(false)
})

test("Escape on the inner tooltip leaves the covered one closed", async () => {
  const { outer, inner, cell, check } = nested()
  pointer(cell, "pointerenter", null)
  await wait(10)
  pointer(check, "pointerenter", cell)
  await wait(10)
  hovered(cell)
  check.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
  )
  await wait(10)
  expect(inner.state.open).toBe(false)
  expect(outer.state.open).toBe(false)
})
