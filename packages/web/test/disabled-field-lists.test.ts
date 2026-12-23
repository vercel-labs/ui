// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, expect, test } from "vitest"
import { defineAutocompleteElements } from "../src/autocomplete"
import { defineComboboxElements } from "../src/combobox"
import { defineFieldElements } from "../src/field"
import { defineSelectElements } from "../src/select"

const wait = () => new Promise((resolve) => setTimeout(resolve, 20))

const formValues = new Map<HTMLElement, unknown>()
const { setFormValue } = ElementInternals.prototype
const owners = new WeakMap<ElementInternals, HTMLElement>()
const { attachInternals } = HTMLElement.prototype

beforeAll(() => {
  Element.prototype.getAnimations ??= () => []
  HTMLElement.prototype.attachInternals = function () {
    const internals = attachInternals.call(this)
    owners.set(internals, this)
    return internals
  }
  ElementInternals.prototype.setFormValue = function (value) {
    formValues.set(owners.get(this)!, value)
  }
  defineFieldElements()
  defineSelectElements()
  defineComboboxElements()
  defineAutocompleteElements()
})

afterAll(() => {
  HTMLElement.prototype.attachInternals = attachInternals
  ElementInternals.prototype.setFormValue = setFormValue
})

afterEach(() => {
  document.body.replaceChildren()
  formValues.clear()
})

const components = {
  select: `
    <ui-select name="fruit" default-value="apple">
      <ui-select-trigger><button><ui-select-value></ui-select-value></button></ui-select-trigger>
      <ui-select-content hidden>
        <ui-select-item value="apple">Apple</ui-select-item>
      </ui-select-content>
    </ui-select>`,
  combobox: `
    <ui-combobox name="fruit" default-value="apple">
      <ui-combobox-input><input /></ui-combobox-input>
      <ui-combobox-clear><button aria-label="Clear">x</button></ui-combobox-clear>
      <ui-combobox-trigger><button aria-label="Show"></button></ui-combobox-trigger>
      <ui-combobox-content hidden>
        <ui-combobox-list>
          <ui-combobox-item value="apple">Apple</ui-combobox-item>
        </ui-combobox-list>
      </ui-combobox-content>
    </ui-combobox>`,
  autocomplete: `
    <ui-autocomplete name="fruit" default-value="Apple">
      <ui-autocomplete-input><input /></ui-autocomplete-input>
      <ui-autocomplete-clear><button aria-label="Clear">x</button></ui-autocomplete-clear>
      <ui-autocomplete-trigger><button aria-label="Show"></button></ui-autocomplete-trigger>
      <ui-autocomplete-content hidden>
        <ui-autocomplete-list>
          <ui-autocomplete-item value="Apple">Apple</ui-autocomplete-item>
        </ui-autocomplete-list>
      </ui-autocomplete-content>
    </ui-autocomplete>`,
}

for (const [name, markup] of Object.entries(components)) {
  test(`a disabled field disables every button of the ${name} inside it`, async () => {
    document.body.innerHTML = `<ui-field disabled><ui-field-label>Fruit</ui-field-label>${markup}</ui-field>`
    await wait()
    const el = document.querySelector<HTMLElement>(`ui-${name}`)!
    const buttons = [...el.querySelectorAll("button")]
    expect(buttons.length).toBeGreaterThan(0)
    expect(buttons.every((button) => button.disabled)).toBe(true)
    const value = formValues.get(el)
    expect(value === null || value === undefined).toBe(true)
  })
}
