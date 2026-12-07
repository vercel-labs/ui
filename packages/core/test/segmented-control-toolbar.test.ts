// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { segmentedControl } from "../src/components/segmented-control/segmented-control"
import { toolbar } from "../src/components/toolbar/toolbar"
import { applyAttrs } from "../src/foundation/kernel/live"
import { attrs, bind, subscribe } from "../src/foundation/kernel/part"
import type { Part } from "../src/foundation/kernel/primitive-types"
import { keys, settle } from "../src/testing/input"

const cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup())
  document.body.replaceChildren()
})

function render(part: Part, el: HTMLElement) {
  const sync = () => applyAttrs(el, attrs(part))
  sync()
  const unsubscribe = subscribe(part, sync)
  const unbind = bind(part, el)
  cleanups.push(() => {
    unbind?.()
    unsubscribe()
  })
  return el
}

function element(tag: string, parent: HTMLElement, text?: string) {
  const el = parent.appendChild(document.createElement(tag))
  el.textContent = text ?? null
  return el
}

async function mountToolbar() {
  const bar = toolbar({ id: "t" })
  const control = segmentedControl({
    id: "s",
    defaultValue: "draw",
    toolbar: () => bar.api.internal.scope,
  })
  cleanups.push(
    () => control.destroy(),
    () => bar.destroy()
  )
  const root = element("div", document.body)
  const group = element("div", root)
  const items = Object.fromEntries(
    ["select", "draw", "erase"].map((value) => [
      value,
      element("button", group, value),
    ])
  )
  const undo = root.insertBefore(document.createElement("button"), group)
  undo.textContent = "Undo"
  const redo = element("button", root, "Redo")
  const after = element("button", document.body, "After")
  render(bar.part("root"), root)
  render(bar.part("button", { id: "undo" }), undo)
  render(control.part("root", {}), group)
  for (const [value, el] of Object.entries(items)) {
    render(control.part("item", { value }), el)
  }
  render(bar.part("button", { id: "redo" }), redo)
  await settle()
  return { control, undo, redo, after, items }
}

test("a segmented control in a toolbar joins its one tab stop", async () => {
  const { undo, after, items } = await mountToolbar()
  const stops = [...document.querySelectorAll('[tabindex="0"]')]
  expect(stops).toEqual([undo])
  undo.focus()
  await keys(document, ["Tab"])
  expect(document.activeElement).toBe(after)
  expect(items.draw.getAttribute("tabindex")).toBe("-1")
})

test("arrows move through its items without checking them, and Space and Enter check", async () => {
  const { control, undo, redo, items } = await mountToolbar()
  undo.focus()
  await keys(document, ["ArrowRight"])
  expect(document.activeElement).toBe(items.select)
  expect(control.api.getValue()).toBe("draw")
  await keys(document, ["Space"])
  expect(control.api.getValue()).toBe("select")
  await keys(document, ["ArrowRight", "ArrowRight"])
  expect(document.activeElement).toBe(items.erase)
  expect(control.api.getValue()).toBe("select")
  await keys(document, ["Enter"])
  expect(control.api.getValue()).toBe("erase")
  await keys(document, ["ArrowRight"])
  expect(document.activeElement).toBe(redo)
  await keys(document, ["ArrowLeft"])
  expect(document.activeElement).toBe(items.erase)
  expect([...document.querySelectorAll('[tabindex="0"]')]).toEqual([
    items.erase,
  ])
})
