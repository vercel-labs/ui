// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { checkbox } from "../src/components/checkbox/checkbox"
import { radioGroup } from "../src/components/radio/radio"
import { rating } from "../src/components/rating/rating"
import { switchPrimitive } from "../src/components/switch/switch"
import { mount, rerenderOf } from "../src/testing/mount"

afterEach(() => {
  document.body.replaceChildren()
})

const inForm = (markup: string) => `<form>${markup}<button>Save</button></form>`

test.each([
  [
    "a radio group",
    () => {
      const view = mount(
        radioGroup,
        {},
        inForm(
          `<group aria-label="Plan"><root value="pro">Pro</root><input value="pro"></input></group>`
        )
      )
      return { view, control: view.part("root")! }
    },
  ],
  [
    "a rating",
    () => {
      const view = mount(
        rating,
        {},
        inForm(
          `<root aria-label="Quality"><item index="0"><radio value="1"></radio><input value="1"></input></item></root>`
        )
      )
      return { view, control: view.part("radio")! }
    },
  ],
  [
    "a switch",
    () => {
      const view = mount(
        switchPrimitive,
        {},
        inForm(`<root aria-label="Wi-Fi"></root><input></input>`)
      )
      return { view, control: view.part("root")! }
    },
  ],
  [
    "a checkbox",
    () => {
      const view = mount(
        checkbox,
        {},
        inForm(`<root aria-label="Accept"></root><input></input>`)
      )
      return { view, control: view.part("root")! }
    },
  ],
])("Enter on %s disabled while it has focus submits nothing", (_, render) => {
  const { view, control } = render()
  let submits = 0
  view.root.addEventListener("submit", (event) => {
    event.preventDefault()
    submits++
  })
  const enter = () =>
    control.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      })
    )
  control.focus()
  enter()
  expect(submits).toBe(1)
  rerenderOf(view).setOptions({ disabled: true })
  enter()
  expect(submits).toBe(1)
  view.unmount()
})
