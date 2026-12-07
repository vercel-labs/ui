// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { triggerMenu } from "../src/components/trigger-menu/trigger-menu"
import { release } from "../src/foundation/kernel/keep"
import { fakeEditor } from "./fake-editor"
import { kept } from "./kept"

afterEach(() => document.body.replaceChildren())

test("in an iframe, Enter in the editor chooses the highlighted item", () => {
  const frame = document.body.appendChild(document.createElement("iframe"))
  const doc = frame.contentDocument!
  const field = doc.body.appendChild(doc.createElement("textarea"))
  const editor = Object.assign(fakeEditor(), { element: field })
  const onSelect = vi.fn()
  const instance = kept(
    triggerMenu({
      id: "menu",
      triggers: [{ char: "@", items: [{ value: "ada", label: "Ada" }] }],
      editor,
      onSelect,
    })
  )
  editor.type("@")
  expect((instance.get() as { open: boolean }).open).toBe(true)
  const view = doc.defaultView as Window & typeof globalThis
  field.dispatchEvent(
    new view.KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    })
  )
  expect(onSelect).toHaveBeenCalledWith("ada", expect.anything())
  expect(editor.text).toBe("@Ada ")
  release(instance)
})
