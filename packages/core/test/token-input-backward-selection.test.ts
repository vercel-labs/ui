// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { tokenInput } from "../src/components/token-input/token-input"
import { bind } from "../src/foundation/kernel/part"

afterEach(() => document.body.replaceChildren())

const ada = { type: "mention", value: "ada", label: "@ada" }

test("a backward selection that ends inside a token stays backward", () => {
  const instance = tokenInput({
    id: "t",
    defaultValue: ["Hi ", ada, " there"],
  })
  const editor = document.body.appendChild(document.createElement("div"))
  const unbind = bind(instance.part("editor"), editor)
  editor.focus()
  const host = editor.querySelector("[data-slot='token-input-host']")!
  const label = document
    .createTreeWalker(host, NodeFilter.SHOW_TEXT)
    .nextNode()!
  const selection = document.getSelection()!
  selection.setBaseAndExtent(editor, editor.childNodes.length, label, 2)
  document.dispatchEvent(new Event("selectionchange"))
  expect(selection.focusNode).toBe(host.previousSibling)
  expect(selection.anchorNode).toBe(editor.lastChild)
  unbind()
})
