// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { numberInput } from "../src/components/number-input/number-input"
import { mount } from "../src/testing/mount"

afterEach(() => document.body.replaceChildren())

function mountAmount(defaultValue: number, locale = "en") {
  const view = mount(
    numberInput,
    { defaultValue, locale },
    `<root><group><control aria-label="Amount"></control></group></root>`
  )
  return { view, control: view.part("control") as HTMLInputElement }
}

async function focus(control: HTMLInputElement) {
  control.focus()
  await Promise.resolve()
}

test("a focused field shows its value without group separators", async () => {
  const { view, control } = mountAmount(1234567.5)
  expect(control.value).toBe("1,234,567.5")
  await focus(control)
  expect(control.value).toBe("1234567.5")
  control.blur()
  expect(control.value).toBe("1,234,567.5")
  view.unmount()
})

test("a focused field keeps the locale's decimal separator", async () => {
  const { view, control } = mountAmount(1234.5, "de")
  await focus(control)
  expect(control.value).toBe("1234,5")
  control.blur()
  expect(control.value).toBe("1.234,5")
  view.unmount()
})

test("the caret stays at the same digit when the separators go", async () => {
  const { view, control } = mountAmount(1234567)
  control.setSelectionRange(5, 5)
  await focus(control)
  expect(control.value.slice(0, control.selectionStart!)).toBe("1234")
  view.unmount()
})

test("a selection made before focus lands still covers the value", async () => {
  const { view, control } = mountAmount(1234567)
  control.select()
  await focus(control)
  expect(control.value).toBe("1234567")
  expect([control.selectionStart, control.selectionEnd]).toEqual([0, 7])
  view.unmount()
})

test("a digit typed after a grouped value makes a larger number", async () => {
  const { view, control } = mountAmount(1000)
  await focus(control)
  control.setSelectionRange(control.value.length, control.value.length)
  await view.type("0")
  expect(view.state.value).toBe(10000)
  control.blur()
  expect(control.value).toBe("10,000")
  view.unmount()
})

test("a step while focused shows the value without group separators", async () => {
  const { view, control } = mountAmount(1999)
  await focus(control)
  await view.keys("ArrowUp")
  expect(control.value).toBe("2000")
  view.unmount()
})

test("a comma where English doesn't group goes back to the value", async () => {
  const { view, control } = mountAmount(1000)
  await focus(control)
  control.value = "12,5"
  control.dispatchEvent(new InputEvent("input", { bubbles: true }))
  expect(view.state.value).toBe(1000)
  control.blur()
  expect(view.state.value).toBe(1000)
  expect(control.value).toBe("1,000")
  view.unmount()
})
