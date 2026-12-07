// @vitest-environment jsdom
import * as React from "react"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Checkbox, CheckboxIndicator } from "../src/checkbox"
import { Radio, RadioGroup, RadioIndicator } from "../src/radio"
import { Tabs, TabsList, TabsPanel, TabsTab } from "../src/tabs"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []

let root: Root | undefined
afterEach(async () => {
  await act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

// Reads the leaving part in a layout effect that runs before the
// component's own, where a style read would start its transitions.
function Measure({ dep, read }: { dep: unknown; read: () => void }) {
  React.useLayoutEffect(read, [dep])
  return null
}

async function readsWhileLeaving(
  render: (read: () => void) => React.ReactNode,
  selector: string,
  press: () => HTMLElement
) {
  const seen: string[] = []
  const read = () => {
    const el = document.querySelector(selector)
    if (el) {
      seen.push(el.hasAttribute("data-ending-style") ? "ending" : "state only")
    }
  }
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await act(async () => root!.render(render(read)))
  seen.length = 0
  await act(async () => press().click())
  return seen
}

function ControlledCheckbox({ read }: { read: () => void }) {
  const [checked, setChecked] = React.useState<boolean | "indeterminate">(true)
  return (
    <>
      <Measure dep={checked} read={read} />
      <Checkbox
        aria-label="Terms"
        checked={checked}
        onCheckedChange={setChecked}
      >
        <CheckboxIndicator />
      </Checkbox>
    </>
  )
}

function ControlledRadioGroup({ read }: { read: () => void }) {
  const [value, setValue] = React.useState<string | null>("a")
  return (
    <>
      <Measure dep={value} read={read} />
      <RadioGroup aria-label="Plan" value={value} onValueChange={setValue}>
        <Radio value="a" aria-label="A">
          <RadioIndicator data-testid="a" />
        </Radio>
        <Radio value="b" aria-label="B">
          <RadioIndicator />
        </Radio>
      </RadioGroup>
    </>
  )
}

function ControlledTabs({ read }: { read: () => void }) {
  const [value, setValue] = React.useState<string | null>("a")
  return (
    <>
      <Measure dep={value} read={read} />
      <Tabs value={value} onValueChange={setValue}>
        <TabsList aria-label="Sections">
          <TabsTab value="a">A</TabsTab>
          <TabsTab value="b">B</TabsTab>
        </TabsList>
        <TabsPanel value="a" data-testid="a">
          A
        </TabsPanel>
        <TabsPanel value="b">B</TabsPanel>
      </Tabs>
    </>
  )
}

test("a controlled checkbox's indicator gets its ending style with its unchecked state", async () => {
  const seen = await readsWhileLeaving(
    (read) => <ControlledCheckbox read={read} />,
    '[data-slot="checkbox-indicator"][data-unchecked]',
    () => document.querySelector<HTMLElement>('[role="checkbox"]')!
  )
  expect(seen).toEqual(["ending"])
})

test("a controlled radio group's indicator gets its ending style with its unchecked state", async () => {
  const seen = await readsWhileLeaving(
    (read) => <ControlledRadioGroup read={read} />,
    '[data-testid="a"][data-unchecked]',
    () => document.querySelector<HTMLElement>('[aria-label="B"]')!
  )
  expect(seen).toEqual(["ending"])
})

test("a controlled tabs' previous panel gets its ending style as it's deselected", async () => {
  const seen = await readsWhileLeaving(
    (read) => <ControlledTabs read={read} />,
    '[data-testid="a"]:not([data-selected])',
    () => [...document.querySelectorAll<HTMLElement>('[role="tab"]')][1]!
  )
  expect(seen).toEqual(["ending"])
})
