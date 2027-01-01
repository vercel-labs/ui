// @vitest-environment jsdom
import * as React from "react"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import {
  CalendarGrid,
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "../src/date-picker"
import { Field, FieldError, FieldLabel } from "../src/field"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []
Element.prototype.scrollIntoView ??= () => {}
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
// jsdom has no top layer, and won't focus inside a popover it thinks is hidden.
document.head.insertAdjacentHTML(
  "beforeend",
  "<style>[popover][data-open] { display: block !important }</style>"
)

let root: Root | undefined
afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const settle = () =>
  act(
    () =>
      new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)))
  )

async function press(el: Element, key: string) {
  await act(async () => {
    el.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
    )
  })
  await settle()
}

test("picking a day or clearing fires input and change on the form", async () => {
  const form = document.body.appendChild(document.createElement("form"))
  const heard: string[] = []
  for (const type of ["input", "change"]) {
    form.addEventListener(type, (event) => {
      heard.push(`${type} ${(event.target as HTMLInputElement).name}`)
    })
  }
  root = createRoot(form)
  await act(async () =>
    root!.render(
      <DatePicker name="due" locale="en-US" defaultValue="2026-10-16">
        <DatePickerInput aria-label="Due date" />
        <DatePickerTrigger />
        <DatePickerClear>Clear</DatePickerClear>
        <DatePickerContent>
          <CalendarGrid />
        </DatePickerContent>
      </DatePicker>
    )
  )
  await settle()
  const trigger = form.querySelector<HTMLElement>(
    "[data-slot=date-picker-trigger]"
  )!
  trigger.focus()
  await act(async () => {
    trigger.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      })
    )
    trigger.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }))
  })
  await settle()
  expect(document.activeElement?.getAttribute("data-value")).toBe("2026-10-16")
  await press(document.activeElement!, "ArrowRight")
  await press(document.activeElement!, "Enter")
  expect(new FormData(form).get("due")).toBe("2026-10-17")
  expect(heard).toEqual(["input due", "change due"])

  heard.length = 0
  await act(async () =>
    form.querySelector<HTMLElement>("[data-slot=date-picker-clear]")!.click()
  )
  await settle()
  expect(new FormData(form).get("due")).toBe("")
  expect(heard).toEqual(["input due", "change due"])
})

test("a pick without a name fires its events from the text input, and clears a field's error", async () => {
  const form = document.body.appendChild(document.createElement("form"))
  const heard: string[] = []
  for (const type of ["input", "change"]) {
    form.addEventListener(type, (event) => {
      heard.push(`${type} ${(event.target as HTMLElement).dataset.slot}`)
    })
  }
  root = createRoot(form)
  await act(async () =>
    root!.render(
      <Field>
        <FieldLabel>Due</FieldLabel>
        <DatePicker required locale="en-US" defaultMonth="2026-10">
          <DatePickerInput />
          <DatePickerTrigger />
          <DatePickerContent>
            <CalendarGrid />
          </DatePickerContent>
        </DatePicker>
        <FieldError match="valueMissing">Required.</FieldError>
      </Field>
    )
  )
  await settle()
  await act(async () => void form.reportValidity())
  await settle()
  expect(form.querySelector("[data-slot=field-error]")).not.toBeNull()

  const trigger = form.querySelector<HTMLElement>(
    "[data-slot=date-picker-trigger]"
  )!
  trigger.focus()
  await act(async () => trigger.click())
  await settle()
  await act(async () =>
    form.querySelector<HTMLElement>("[data-value='2026-10-22']")!.click()
  )
  await settle()
  expect(form.checkValidity()).toBe(true)
  expect(heard).toEqual(["input date-picker-input", "change date-picker-input"])
  expect(form.querySelector("[data-slot=field-error]")).toBeNull()
})

test("a range preset without names clears a field's error", async () => {
  const form = document.body.appendChild(document.createElement("form"))
  root = createRoot(form)
  await act(async () =>
    root!.render(
      <Field>
        <FieldLabel>Stay</FieldLabel>
        <DatePicker mode="range" required locale="en-US">
          <DatePickerInput aria-label="Start" />
          <DatePickerInput end aria-label="End" />
          <DatePickerPreset value={["2026-10-16", "2026-10-18"]}>
            Weekend
          </DatePickerPreset>
        </DatePicker>
        <FieldError match="valueMissing">Required.</FieldError>
      </Field>
    )
  )
  await settle()
  await act(async () => void form.reportValidity())
  await settle()
  expect(form.querySelector("[data-slot=field-error]")).not.toBeNull()

  await act(async () =>
    form.querySelector<HTMLElement>("[data-slot=date-picker-preset]")!.click()
  )
  await settle()
  expect(form.checkValidity()).toBe(true)
  expect(form.querySelector("[data-slot=field-error]")).toBeNull()
})
