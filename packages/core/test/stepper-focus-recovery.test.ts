// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { stepper } from "../src/components/stepper/stepper"
import { bind } from "../src/foundation/kernel/part"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

function signUp() {
  const instance = stepper({ id: "sign-up", defaultValue: "email" })
  const root = document.body.appendChild(document.createElement("div"))
  cleanups.push(bind(instance.part("root"), root), () => instance.destroy())
  const triggers = new Map<string, HTMLButtonElement>()
  for (const value of ["email", "city"]) {
    const item = root.appendChild(document.createElement("div"))
    const button = item.appendChild(document.createElement("button"))
    button.textContent = value
    triggers.set(value, button)
    cleanups.push(
      bind(instance.part("item", { value }), item),
      bind(instance.part("trigger", { value }), button)
    )
  }
  const panel = root.appendChild(document.createElement("div"))
  const field = panel.appendChild(document.createElement("input"))
  const unbind = bind(instance.part("panel", { value: "email" }), panel)
  return {
    instance,
    triggers,
    field,
    leave: () => {
      panel.remove()
      unbind()
    },
  }
}

test("a field whose panel leaves with its step hands focus to the new current step", async () => {
  const { instance, triggers, field, leave } = signUp()
  field.focus()
  instance.api.next()
  leave()
  await tick()
  expect(document.activeElement).toBe(triggers.get("city"))
})

test("a panel that leaves without focus inside leaves focus where it is", async () => {
  const { instance, leave } = signUp()
  const outside = document.body.appendChild(document.createElement("button"))
  outside.focus()
  instance.api.next()
  leave()
  await tick()
  expect(document.activeElement).toBe(outside)
})
