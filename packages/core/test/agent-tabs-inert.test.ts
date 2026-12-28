// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { tabs } from "../src/components/tabs/tabs"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

// Tabs whose panels take input while their tab list may not.
function sections(list: { inert: boolean }, tag: "a" | "button") {
  const onValueChange = vi.fn()
  const instance = tabs({ id: "sections", defaultValue: "a", onValueChange })
  const root = document.body.appendChild(document.createElement("div"))
  root.setAttribute("aria-label", "Sections")
  cleanups.push(bind(instance.part("root"), root)!, () => instance.destroy())
  const tablist = root.appendChild(document.createElement("div"))
  tablist.toggleAttribute("inert", list.inert)
  cleanups.push(bind(instance.part("list"), tablist)!)
  const clicked = vi.fn((event: Event) => event.preventDefault())
  for (const value of ["a", "b"]) {
    const tab = tablist.appendChild(document.createElement(tag))
    tab.textContent = value.toUpperCase()
    if (tab instanceof HTMLAnchorElement) {
      tab.href = `#${value}`
    }
    tab.addEventListener("click", clicked)
    const panel = root.appendChild(document.createElement("div"))
    panel.textContent = `Panel ${value}`
    cleanups.push(
      bind(instance.part("tab", { value }), tab)!,
      bind(instance.part("panel", { value }), panel)!
    )
  }
  return { instance, onValueChange, clicked }
}

test.each(["a", "button"] as const)(
  "an agent can't select an inert %s tab beside panels that take input",
  async (tag) => {
    const { instance, onValueChange, clicked } = sections({ inert: true }, tag)
    const outcome = await createAgent().act({
      steps: [{ ref: "Sections", action: "setValue", args: ["b"] }],
    })
    expect(outcome.ok).toBe(false)
    expect(outcome.error?.message).toMatch(
      /^"B" in Sections \(c\d+\) is disabled now\.$/
    )
    expect(onValueChange).not.toHaveBeenCalled()
    expect(clicked).not.toHaveBeenCalled()
    expect(instance.api.getValue()).toBe("a")
  }
)

test("an agent selects a tab in a tab list that takes input", async () => {
  const { instance } = sections({ inert: false }, "button")
  const outcome = await createAgent().act({
    steps: [{ ref: "Sections", action: "setValue", args: ["b"] }],
  })
  expect(outcome.ok).toBe(true)
  expect(instance.api.getValue()).toBe("b")
})
