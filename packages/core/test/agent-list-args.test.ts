// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { tree } from "../src/components/tree/tree"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

function mountFiles() {
  const seen: unknown[] = []
  const instance = tree({
    id: "files",
    checkable: true,
    items: [
      { value: "readme", label: "Readme" },
      { value: "license", label: "License" },
    ],
    onCheckedChange: (checked) => seen.push(checked),
  })
  const el = document.body.appendChild(document.createElement("div"))
  el.setAttribute("aria-label", "Files")
  cleanups.push(bind(instance.part("root"), el), () => instance.destroy())
  return { instance, seen }
}

test.each([true, 3, { value: "readme" }])(
  "a set of a list refuses %j and changes nothing",
  async (value) => {
    const { instance, seen } = mountFiles()
    const outcome = await createAgent().act({
      steps: [{ ref: "Files", action: "setChecked", args: [value] }],
    })
    expect(outcome.error?.message).toMatch(
      /setChecked on Files \(c\d+\) takes a list, not /
    )
    expect(instance.get().checked).toEqual([])
    expect(seen).toEqual([])
  }
)

test("a set of a list takes one value as a list of one", async () => {
  const { instance } = mountFiles()
  const outcome = await createAgent().act({
    steps: [{ ref: "Files", action: "setChecked", args: ["readme"] }],
  })
  expect(outcome.ok).toBe(true)
  expect(instance.get().checked).toEqual(["readme"])
})
