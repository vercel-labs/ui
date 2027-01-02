// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createAgent } from "../src/agent"
import { Field, FieldControl, FieldLabel } from "../src/field"
import { TokenInput, TokenInputEditor } from "../src/token-input"
import {
  type TextEditorAdapter,
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuList,
  TriggerMenuStatus,
  textFieldAdapter,
} from "../src/trigger-menu"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
Range.prototype.getBoundingClientRect ??= () => new DOMRect()
Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList

let root: Root | undefined
afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

function Example() {
  const [editor, setEditor] = React.useState<TextEditorAdapter>()
  return (
    <TriggerMenu editor={editor} triggers={[{ char: "@", items: [] }]}>
      <Field>
        <FieldLabel>Notes</FieldLabel>
        <FieldControl
          render={
            <textarea
              ref={(field) => {
                if (field && editor?.element !== field) {
                  setEditor(textFieldAdapter(field))
                }
              }}
            />
          }
        />
      </Field>
      <TriggerMenuStatus />
      <TriggerMenuContent>
        <TriggerMenuList>{() => null}</TriggerMenuList>
      </TriggerMenuContent>
    </TriggerMenu>
  )
}

test("a trigger menu connected through its editor is named by that field", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(<Example />))
  const agent = createAgent()
  expect(agent.snapshot()).toContainEqual(
    expect.objectContaining({ component: "trigger-menu", label: "Notes" })
  )
})

function InTokenInput({ status }: { status: boolean }) {
  return (
    <Field>
      <FieldLabel>Message</FieldLabel>
      <TokenInput>
        <TokenInputEditor />
        <TriggerMenu
          triggers={[{ char: "@", type: "mention", items: ["Ada"] }]}
        >
          {status && <TriggerMenuStatus />}
          <TriggerMenuContent>
            <TriggerMenuList />
          </TriggerMenuContent>
        </TriggerMenu>
      </TokenInput>
    </Field>
  )
}

test.each([false, true])(
  "a trigger menu in a token input is named by its field, with a status: %s",
  async (status) => {
    root = createRoot(document.body.appendChild(document.createElement("div")))
    await React.act(async () => root!.render(<InTokenInput status={status} />))
    const menus = () =>
      createAgent()
        .snapshot()
        .filter((entry) => entry.component === "trigger-menu")
    expect(menus()).toEqual(
      status ? [expect.objectContaining({ label: "Message" })] : []
    )
    const editor = document.querySelector<HTMLElement>("[role='textbox']")!
    await React.act(async () => {
      editor.focus()
      document.getSelection()!.collapse(editor, 0)
      const init = { inputType: "insertText", data: "@", bubbles: true }
      editor.dispatchEvent(
        new InputEvent("beforeinput", { ...init, cancelable: true })
      )
      editor.append("@")
      document.getSelection()!.collapse(editor.firstChild!, 1)
      editor.dispatchEvent(new InputEvent("input", init))
    })
    expect(menus()).toEqual([
      expect.objectContaining({ label: "Message", open: true }),
    ])
  }
)
