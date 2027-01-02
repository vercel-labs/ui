// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { combobox } from "../src/components/combobox/combobox"
import { mount } from "../src/testing"

afterEach(() => {
  document.body.replaceChildren()
})

function erase(input: HTMLInputElement) {
  input.value = ""
  input.dispatchEvent(
    new InputEvent("input", {
      bubbles: true,
      inputType: "deleteContentBackward",
    })
  )
}

test("a canceled edit keeps the value and the list closed", async () => {
  const heard: string[] = []
  const view = mount(
    combobox,
    {
      items: ["Paris", "Rome"],
      defaultValue: "Paris",
      onQueryChange: (_query, details) => details.cancel(),
      onValueChange: (value) => heard.push(`value ${String(value)}`),
      onOpenChange: (open) => heard.push(`open ${open}`),
    },
    `<input aria-label="City"></input><content><list></list></content>`
  )
  const input = view.part("input") as HTMLInputElement
  input.focus()
  erase(input)
  expect(input.value).toBe("Paris")
  expect(view.state.value).toBe("Paris")
  expect(view.state.open).toBe(false)
  expect(heard).toEqual([])
  await view.keys("ArrowDown")
  expect(view.api.internal.listbox.entries().map((e) => e.label)).toEqual([
    "Paris",
    "Rome",
  ])
  view.unmount()
})
