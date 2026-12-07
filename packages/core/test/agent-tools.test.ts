import { expect, test } from "vitest"
import { agentTools } from "../src/page/agent/agent"

const described = (name: string) =>
  agentTools.find((tool) => tool.name === name)!.description

test("the tools' descriptions stay short, since a client re-reads them on every call", () => {
  const total = agentTools.reduce(
    (sum, tool) => sum + tool.description.length,
    0
  )
  expect(total).toBeLessThanOrEqual(2500)
})

test("act's description shows a step's shape, with its arguments under args", () => {
  const example = described("act").match(/Example: (\{.*\})$/)?.[1]
  expect(example).toBeDefined()
  const { steps } = JSON.parse(example!)
  expect(steps[0]).toEqual({
    ref: "Display name",
    action: "setValue",
    args: ["Acme"],
  })
})

test("act's description keeps what an agent needs to plan one call", () => {
  const act = described("act")
  for (const words of [
    "one call",
    "Billing > Auto renew",
    "setValue",
    "setChecked",
    "press",
    "expect",
    "Needs a person",
  ]) {
    expect(act).toContain(words)
  }
})
