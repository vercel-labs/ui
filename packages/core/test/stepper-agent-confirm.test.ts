// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { stepper } from "../src/components/stepper/stepper"
import { attrs, bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

// A stepper on its first step by default, which is marked.
function checkout() {
  const onValueChange = vi.fn()
  const instance = stepper({ id: "checkout", onValueChange })
  const root = document.body.appendChild(document.createElement("div"))
  root.setAttribute("aria-label", "Checkout")
  cleanups.push(bind(instance.part("root"), root), () => instance.destroy())
  for (const value of ["review", "pay"]) {
    const part = instance.part("item", { value })
    const el = root.appendChild(document.createElement("div"))
    el.textContent = value
    if (value === "review") {
      el.setAttribute("data-agent-confirm", "Leaves the order review")
    }
    for (const [name, attr] of Object.entries(attrs(part))) {
      if (attr !== undefined) {
        el.setAttribute(name, String(attr))
      }
    }
    cleanups.push(bind(part, el))
  }
  return { instance, onValueChange }
}

test("leaving a marked first step that's current by default needs a person", async () => {
  const { instance, onValueChange } = checkout()
  const outcome = await createAgent().act({
    steps: [{ ref: "Checkout", action: "setValue", args: ["pay"] }],
  })
  expect(outcome.error?.message).toMatch(
    /^Needs a person: "Leaves the order review"/
  )
  expect(onValueChange).not.toHaveBeenCalled()
  expect(instance.get().value).toBeNull()
})

test("allow sees the marked first step a change leaves", async () => {
  const { onValueChange } = checkout()
  const allow = vi.fn(() => false)
  const outcome = await createAgent({ allow }).act({
    steps: [{ ref: "Checkout", action: "setValue", args: ["pay"] }],
  })
  expect(outcome.ok).toBe(false)
  expect(JSON.stringify(allow.mock.calls[0])).toContain(
    "Leaves the order review"
  )
  expect(onValueChange).not.toHaveBeenCalled()
})
