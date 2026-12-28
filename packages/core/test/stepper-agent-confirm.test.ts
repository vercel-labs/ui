// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { dialog } from "../src/components/dialog/dialog"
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
function checkout(value?: string, parent: HTMLElement = document.body) {
  const onValueChange = vi.fn()
  const instance = stepper({ id: "checkout", value, onValueChange })
  const root = parent.appendChild(document.createElement("div"))
  root.setAttribute("aria-label", "Checkout")
  cleanups.push(bind(instance.part("root"), root), () => instance.destroy())
  const unbinds = new Map<string, () => void>()
  for (const value of ["review", "ship", "pay"]) {
    const part = instance.part("item", { value })
    const el = root.appendChild(document.createElement("div"))
    const button = el.appendChild(document.createElement("button"))
    button.textContent = value
    if (value === "review") {
      el.setAttribute("data-agent-confirm", "Leaves the order review")
    }
    const trigger = instance.part("trigger", { value })
    for (const [target, from] of [
      [el, part],
      [button, trigger],
    ] as const) {
      for (const [name, attr] of Object.entries(attrs(from))) {
        if (attr !== undefined) {
          target.setAttribute(name, String(attr))
        }
      }
    }
    const unbind = [bind(part, el), bind(trigger, button)]
    unbinds.set(value, () => {
      unbind.forEach((fn) => fn())
      el.remove()
    })
    cleanups.push(() => unbind.forEach((fn) => fn()))
  }
  for (const slot of ["previous", "next"] as const) {
    const button = root.appendChild(document.createElement("button"))
    button.textContent = slot === "next" ? "Next" : "Back"
    cleanups.push(bind(instance.part(slot), button))
  }
  return {
    instance,
    onValueChange,
    remove: (value: string) => unbinds.get(value)?.(),
  }
}

// The stepper inside an open dialog, whose buttons an agent presses by text.
function checkoutDialog(value?: string) {
  const open = dialog({ id: "order", defaultOpen: true })
  const content = document.body.appendChild(document.createElement("div"))
  content.setAttribute("aria-label", "Order")
  cleanups.push(bind(open.part("content"), content), () => open.destroy())
  return checkout(value, content)
}

test("leaving a marked first step that's current by default needs a person", async () => {
  const { instance, onValueChange } = checkout()
  const outcome = await createAgent().act({
    steps: [{ ref: "Checkout", action: "setValue", args: ["ship"] }],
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
    steps: [{ ref: "Checkout", action: "setValue", args: ["ship"] }],
  })
  expect(outcome.ok).toBe(false)
  expect(JSON.stringify(allow.mock.calls[0])).toContain(
    "Leaves the order review"
  )
  expect(onValueChange).not.toHaveBeenCalled()
})

test("leaving a marked step that stands in for a controlled one that left needs a person", async () => {
  const { instance, onValueChange, remove } = checkout("ship")
  remove("ship")
  await Promise.resolve()
  expect(instance.api.internal.current()).toBe("review")
  const outcome = await createAgent().act({
    steps: [{ ref: "Checkout", action: "setValue", args: ["pay"] }],
  })
  expect(outcome.error?.message).toMatch(
    /^Needs a person: "Leaves the order review"/
  )
  expect(onValueChange).not.toHaveBeenCalled()
})

test("a dialog's press on Next that leaves a marked step needs a person", async () => {
  const { instance, onValueChange } = checkoutDialog()
  const outcome = await createAgent().act({
    steps: [{ ref: "Order", action: "press", args: ["Next"] }],
  })
  expect(outcome.error?.message).toMatch(
    /^Needs a person: "Leaves the order review"/
  )
  expect(onValueChange).not.toHaveBeenCalled()
  expect(instance.get().value).toBeNull()
})

test("a dialog's press on Back or on a step that enters or leaves a marked step needs a person", async () => {
  for (const [value, text] of [
    ["ship", "Back"],
    ["review", "ship"],
  ]) {
    const { onValueChange } = checkoutDialog(value)
    const outcome = await createAgent().act({
      steps: [{ ref: "Order", action: "press", args: [text] }],
    })
    expect(outcome.error?.message).toMatch(
      /^Needs a person: "Leaves the order review"/
    )
    expect(onValueChange).not.toHaveBeenCalled()
    cleanups.forEach((cleanup) => cleanup())
    cleanups = []
    document.body.innerHTML = ""
  }
})

test("a dialog's press on Next between unmarked steps runs", async () => {
  const { onValueChange } = checkoutDialog("ship")
  const outcome = await createAgent().act({
    steps: [{ ref: "Order", action: "press", args: ["Next"] }],
  })
  expect(outcome.error).toBeUndefined()
  expect(onValueChange).toHaveBeenCalledWith("pay", expect.anything())
})
