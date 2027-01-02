// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createApp, h, nextTick, shallowRef, type App } from "vue"
import {
  CalendarGrid,
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
  Field,
  FieldError,
  FieldLabel,
} from "../src"

Element.prototype.getAnimations ??= () => []
Element.prototype.scrollIntoView ??= () => {}
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
// jsdom has no top layer, and won't focus inside a popover it thinks is hidden.
document.head.insertAdjacentHTML(
  "beforeend",
  "<style>[popover][data-open] { display: block !important }</style>"
)

const apps: App[] = []
afterEach(() => {
  apps.splice(0).forEach((app) => app.unmount())
  document.body.replaceChildren()
})

const settled = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => setTimeout(() => nextTick(resolve)))
  )

test("a pick without a name clears its field's error, and leaves the text to the locale", async () => {
  const form = document.body.appendChild(document.createElement("form"))
  const locale = shallowRef("en-US")
  const app = createApp(() =>
    h(Field, null, () => [
      h(FieldLabel, null, () => "Due"),
      h(
        DatePicker,
        { required: true, locale: locale.value, defaultMonth: "2026-10" },
        () => [
          h(DatePickerInput),
          h(DatePickerTrigger),
          h(DatePickerContent, null, () => h(CalendarGrid)),
        ]
      ),
      h(FieldError, { match: "valueMissing" }, () => "Required."),
    ])
  )
  apps.push(app)
  app.mount(form)
  await settled()
  form.reportValidity()
  await settled()
  expect(form.querySelector("[data-slot=field-error]")).not.toBeNull()

  form.querySelector<HTMLElement>("[data-slot=date-picker-trigger]")!.click()
  await settled()
  form.querySelector<HTMLElement>("[data-value='2026-10-22']")!.click()
  await settled()
  expect(form.checkValidity()).toBe(true)
  expect(form.querySelector("[data-slot=field-error]")).toBeNull()

  locale.value = "de-DE"
  await settled()
  expect(
    form.querySelector<HTMLInputElement>("[data-slot=date-picker-input]")!.value
  ).toBe("22.10.2026")
})
