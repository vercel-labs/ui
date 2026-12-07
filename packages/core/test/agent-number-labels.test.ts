// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { command } from "../src/components/command/command"
import { select } from "../src/components/select/select"
import { tabs } from "../src/components/tabs/tabs"
import { bind } from "../src/foundation/kernel/part"
import { definePrimitive } from "../src/foundation/kernel/primitive"
import { createAgent } from "../src/page/agent/agent"
import { mount } from "../src/testing"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

function mountStepper(
  items: { value: number; label: string }[] = [
    { value: 1, label: "Account" },
    { value: 2, label: "Team" },
  ]
) {
  const stepper = definePrimitive({
    name: "stepper",
    state: () => ({ value: 1 }),
    api: ({ store }) => ({
      setValue: (value: number) => store.set({ value }),
    }),
    slots: (slot) => ({ root: slot({}) }),
    agent: {
      actions: ["setValue"],
      items: () => items,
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

test("a number as text whose item has it as its label too stays a number", async () => {
  const instance = mountStepper([
    { value: 1, label: "One" },
    { value: 2, label: "2" },
  ])
  await createAgent().act({
    steps: [{ ref: "Signup", action: "setValue", args: ["2"] }],
  })
  expect(instance.get().value).toBe(2)
})

test("text that names no item of a list that doesn't open still takes a number", async () => {
  const instance = mountStepper()
  const outcome = await createAgent().act({
    steps: [{ ref: "Signup", action: "setValue", args: ["Billing"] }],
  })
  expect(outcome.error?.message).toMatch(/^stepper c\d+ takes a number\.$/)
  expect(instance.get().value).toBe(1)
})

test("search text that is one item's value and another item's label is searched for", async () => {
  const mounted = mount(
    command,
    {
      items: [
        { value: "2", label: "Website" },
        { value: "3", label: "2" },
      ],
    },
    `<root><input aria-label="Search commands"><list><item value="2">Website</item><item value="3">2</item></list></root>`
  )
  cleanups.push(() => mounted.unmount())
  const outcome = await createAgent().act({
    steps: [{ ref: "Search commands", action: "setQuery", args: ["2"] }],
  })
  expect(outcome.ok).toBe(true)
})

test("a press of a tab by its label works when its value is another tab's label", async () => {
  const mounted = mount(
    tabs,
    { defaultValue: "account" },
    `<root><list aria-label="Settings"><tab value="billing">Account</tab><tab value="account">Billing</tab></list></root>`
  )
  cleanups.push(() => mounted.unmount())
  const outcome = await createAgent().act({
    steps: [{ ref: "Settings", action: "press", args: ["Account"] }],
  })
  expect(outcome.ok).toBe(true)
  expect(mounted.state.value).toBe("billing")
})

test("a run with no command runs the highlighted one when its value is another command's label", async () => {
  const onAction = vi.fn()
  const mounted = mount(
    command,
    {
      items: [
        { value: "2", label: "Website" },
        { value: "3", label: "2" },
      ],
      onAction,
    },
    `<root><input aria-label="Search commands"><list><item value="2">Website</item><item value="3">2</item></list></root>`
  )
  cleanups.push(() => mounted.unmount())
  mounted.api.setValue("2")
  const outcome = await createAgent().act({
    steps: [{ ref: "Search commands", action: "run" }],
  })
  expect(outcome.ok).toBe(true)
  expect(onAction.mock.calls[0][0]).toBe("2")
})
