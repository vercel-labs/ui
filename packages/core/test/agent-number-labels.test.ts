// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { select } from "../src/components/select/select"
import { bind } from "../src/foundation/kernel/part"
import { definePrimitive } from "../src/foundation/kernel/primitive"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

function mountStepper() {
  const stepper = definePrimitive({
    name: "stepper",
    state: () => ({ value: 1 }),
    api: ({ store }) => ({
      setValue: (value: number) => store.set({ value }),
    }),
    slots: (slot) => ({ root: slot({}) }),
    agent: {
      actions: ["setValue"],
      items: () => [
        { value: 1, label: "Account" },
        { value: 2, label: "Team" },
      ],
    },
  })
  const instance = stepper({ id: "signup" })
  const el = document.body.appendChild(document.createElement("div"))
  el.setAttribute("aria-label", "Signup")
  cleanups.push(bind(instance.part("root"), el), () => instance.destroy())
  return instance
}

function mountSelect(items: { value: unknown; label: string }[]) {
  const instance = select({ id: "project", items, defaultValue: null })
  const el = document.body.appendChild(document.createElement("button"))
  el.setAttribute("aria-label", "Project")
  cleanups.push(bind(instance.part("trigger"), el), () => instance.destroy())
  return instance
}

test("setValue names an item of a list that doesn't open, whose values are numbers, by its label", async () => {
  const instance = mountStepper()
  const outcome = await createAgent().act({
    steps: [{ ref: "Signup", action: "setValue", args: ["Team"] }],
  })
  expect(outcome.ok).toBe(true)
  expect(instance.get().value).toBe(2)
})

test("setValue with a number as text still sets that number on a list that doesn't open", async () => {
  const instance = mountStepper()
  await createAgent().act({
    steps: [{ ref: "Signup", action: "setValue", args: ["2"] }],
  })
  expect(instance.get().value).toBe(2)
})

test("text that is one item's value and another item's label is refused", async () => {
  const instance = mountSelect([
    { value: "2", label: "Website" },
    { value: "3", label: "2" },
  ])
  const outcome = await createAgent().act({
    steps: [{ ref: "Project", action: "setValue", args: ["2"] }],
  })
  expect(outcome.error?.message).toMatch(
    /^"2" names 2 items in Project \(c\d+\): 2 by its value and 3 by its label\. Use "Website" or 3\.$/
  )
  expect(instance.get().value).toBe(null)
})

test("a number as text that is one item's value and another item's label is refused too", async () => {
  const instance = mountSelect([
    { value: 2, label: "Website" },
    { value: 3, label: "2" },
  ])
  const outcome = await createAgent().act({
    steps: [{ ref: "Project", action: "setValue", args: ["2"] }],
  })
  expect(outcome.error?.message).toMatch(/^"2" names 2 items in Project/)
  expect(instance.get().value).toBe(null)
})
