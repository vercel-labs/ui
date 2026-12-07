// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { triggerMenu } from "../src/components/trigger-menu/trigger-menu"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

function mountMessage() {
  const onSelect = vi.fn()
  const instance = triggerMenu({
    id: "commands",
    triggers: [
      {
        char: "/",
        boundary: "start",
        items: [{ value: "translate", label: "translate" }],
      },
    ],
    onSelect,
  })
  const field = document.body.appendChild(document.createElement("textarea"))
  field.setAttribute("aria-label", "Message")
  cleanups.push(bind(instance.part("input"), field), () => instance.destroy())
  return { field, onSelect }
}

test("an agent opens the menu and chooses an item as a person would", async () => {
  const { field, onSelect } = mountMessage()
  const outcome = await createAgent().act({
    steps: [
      { ref: "Message", action: "open" },
      { ref: "Message", action: "choose", args: ["translate"] },
    ],
  })
  expect(outcome.ok).toBe(true)
  expect(field.value).toBe("/translate ")
  expect(onSelect).toHaveBeenCalledTimes(1)
})

test("choose with no menu open fails the step", async () => {
  const { field } = mountMessage()
  const outcome = await createAgent().act({
    steps: [{ ref: "Message", action: "choose", args: ["translate"] }],
  })
  expect(outcome.ok).toBe(false)
  expect(field.value).toBe("")
})

test("insert into a field that never had focus writes there", async () => {
  const { field } = mountMessage()
  const outcome = await createAgent().act({
    steps: [{ ref: "Message", action: "insert", args: ["Hello"] }],
  })
  expect(outcome.ok).toBe(true)
  expect(field.value).toBe("Hello")
})
