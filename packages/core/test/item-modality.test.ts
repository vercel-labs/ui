// @vitest-environment jsdom
// Every list whose items web.css outlines for keyboard use writes
// data-modality, so a pointer resting on an item shows the fill alone.
import { afterEach, expect, test } from "vitest"
import { command } from "../src/components/command/command"
import { listbox } from "../src/components/listbox/listbox-root"
import { menu } from "../src/components/menu/menu"
import { triggerMenu } from "../src/components/trigger-menu/trigger-menu"
import { modalityOf } from "../src/foundation/kernel/modality"
import { bind } from "../src/foundation/kernel/part"
import { mount } from "../src/testing/mount"
import { fakeEditor } from "./fake-editor"

Element.prototype.getAnimations ??= () => []

const cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup())
  document.body.replaceChildren()
})

const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

async function rest(el: Element) {
  for (const x of [10, 20]) {
    el.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerType: "mouse",
        clientX: x,
        clientY: 10,
      })
    )
  }
  await tick()
}

test("a menu opened from the keyboard is keyboard until the pointer moves on it", async () => {
  const view = mount(
    menu,
    {},
    `<div><trigger>Edit</trigger><content><item value="copy">Copy</item><item value="paste">Paste</item></content></div>`
  )
  cleanups.push(view.unmount)
  view.part("trigger")!.focus()
  await view.keys("ArrowDown")
  await view.settle()
  const content = view.part("content")!
  expect(content.getAttribute("data-modality")).toBe("keyboard")
  await rest(view.part("item", "paste")!)
  expect(content.getAttribute("data-modality")).toBe("pointer")
  await view.keys("ArrowDown")
  expect(content.getAttribute("data-modality")).toBe("keyboard")
})

test("a submenu opened by hover starts in pointer modality", () => {
  expect(modalityOf("hover")).toBe("pointer")
  expect(modalityOf("keyboard")).toBe("keyboard")
})

test("a command follows the keyboard in its search field and the pointer on its list", async () => {
  const view = mount(
    command,
    {},
    `<root><input aria-label="Search commands"><list><item value="calendar">Calendar</item><item value="emoji">Emoji</item></list></root>`
  )
  cleanups.push(view.unmount)
  await view.keys("Tab")
  expect(document.activeElement).toBe(view.part("input"))
  expect(view.root.getAttribute("data-modality")).toBe("keyboard")
  await rest(view.part("item", "emoji")!)
  expect(view.root.getAttribute("data-modality")).toBe("pointer")
  await view.keys("ArrowDown")
  expect(view.root.getAttribute("data-modality")).toBe("keyboard")
})

test("a virtual focus listbox is keyboard when tabbed into and pointer when pressed into", async () => {
  const view = mount(
    listbox,
    { virtualFocus: true },
    `<root aria-label="Letter"><item value="a">A</item><item value="b">B</item></root>`
  )
  cleanups.push(view.unmount)
  await view.keys("Tab")
  expect(document.activeElement).toBe(view.root)
  expect(view.root.getAttribute("data-modality")).toBe("keyboard")
  await rest(view.part("item", "b")!)
  expect(view.root.getAttribute("data-modality")).toBe("pointer")
  await view.keys("ArrowDown")
  expect(view.root.getAttribute("data-modality")).toBe("keyboard")
  view.root.blur()
  await view.click(view.part("item", "a")!)
  expect(view.root.getAttribute("data-modality")).toBe("pointer")
})

test("a trigger menu follows keys in its editor and the pointer on its list", async () => {
  const editor = fakeEditor()
  const textarea = document.body.appendChild(document.createElement("textarea"))
  Object.assign(editor, { element: textarea })
  const instance = triggerMenu({
    id: "mentions",
    editor,
    triggers: [{ char: "@" }],
  })
  const content = document.body.appendChild(document.createElement("div"))
  const list = content.appendChild(document.createElement("div"))
  const item = list.appendChild(document.createElement("div"))
  cleanups.push(
    bind(instance.part("content"), content),
    bind(instance.part("list"), list),
    bind(instance.part("item", { value: "ada", label: "Ada" }), item),
    () => instance.destroy()
  )
  await tick()
  editor.type("@")
  await tick()
  expect(content.getAttribute("data-modality")).toBe("keyboard")
  await rest(item)
  expect(content.getAttribute("data-modality")).toBe("pointer")
  textarea.dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })
  )
  expect(content.getAttribute("data-modality")).toBe("keyboard")
})
