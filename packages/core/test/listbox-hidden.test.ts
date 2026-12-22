// @vitest-environment jsdom
import { expect, test } from "vitest"
import { listbox } from "../src/components/listbox/listbox-root"
import { bind } from "../src/foundation/kernel/part"

test("arrow keys and typeahead skip options the page hides", async () => {
  const list = listbox({ id: "l" })
  const root = document.body.appendChild(document.createElement("div"))
  const wrapper = document.createElement("div")
  wrapper.hidden = true
  const options = ["Apple", "Banana", "Blueberry", "Date"].map((label) => {
    const el = document.createElement("div")
    el.textContent = label
    return el
  })
  options[1].hidden = true
  wrapper.append(options[2])
  root.append(options[0], options[1], wrapper, options[3])
  const unbinds = [
    bind(list.part("root", {}), root),
    ...options.map((el) =>
      bind(
        list.part("item", { id: el.textContent!, value: el.textContent! }),
        el
      )
    ),
  ]
  await Promise.resolve()
  const press = (key: string) =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true })
    )
  options[0].focus()
  press("ArrowDown")
  expect(list.get().highlighted).toBe("Date")
  press("ArrowUp")
  expect(list.get().highlighted).toBe("Apple")
  press("b")
  expect(list.get().highlighted).toBe("Apple")
  unbinds.forEach((unbind) => unbind?.())
  document.body.replaceChildren()
})
