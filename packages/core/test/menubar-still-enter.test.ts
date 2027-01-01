// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { menu } from "../src/components/menu/menu"
import { menubar } from "../src/components/menubar/menubar"
import { bind } from "../src/foundation/kernel/part"
import { click, hover } from "../src/testing/input"
import { kept } from "./kept"

afterEach(() => {
  document.body.replaceChildren()
})

const pointer = (clientX: number, clientY: number) =>
  new PointerEvent("pointerenter", { pointerType: "mouse", clientX, clientY })

function setup() {
  const bar = kept(menubar({ id: "m" }))
  const opened: string[] = []
  for (const key of ["edit", "view"]) {
    bar.api.internal.join(key, document.createElement("button"), {
      isOpen: () => false,
      disabled: () => false,
      open: () => opened.push(key),
      close: () => true,
    })
  }
  return { bar, opened }
}

test("a trigger put back under a resting pointer doesn't open its menu", () => {
  const { bar, opened } = setup()
  bar.api.internal.enter("view", pointer(40, 10))
  bar.api.internal.hoverMove("view", pointer(40, 10))
  bar.api.internal.openChanged("edit", true)
  bar.api.internal.enter("view", pointer(40, 10))
  expect(opened).toEqual([])
  bar.api.internal.enter("view", pointer(41, 10))
  expect(opened).toEqual(["view"])
})

test("coming back to the same point after leaving the trigger opens its menu", () => {
  const { bar, opened } = setup()
  bar.api.internal.enter("view", pointer(40, 10))
  bar.api.internal.openChanged("edit", true)
  bar.api.internal.leave("view", pointer(40, 60), undefined)
  bar.api.internal.enter("view", pointer(40, 10))
  expect(opened).toEqual(["view"])
})

test("pointing at another trigger at the same point switches menus", async () => {
  const bar = menubar({ id: "m" })
  const [file, edit, view] = ["file", "edit", "view"].map((id) => {
    const instance = menu({ id, menubar: () => bar.api })
    const el = document.body.appendChild(document.createElement("button"))
    bind(instance.part("trigger", { id: `${id}-t` }), el)
    return { instance, el }
  })
  await click(file!.el)
  await hover(edit!.el)
  expect(edit!.instance.get().open).toBe(true)
  await hover(view!.el)
  expect(view!.instance.get().open).toBe(true)
})
