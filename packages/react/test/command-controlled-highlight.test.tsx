// @vitest-environment jsdom
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { Command, CommandInput, CommandItem, CommandList } from "../src/command"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let root: Root | undefined
let renders = 0

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

const Row = React.memo(function Row({ value }: { value: string }) {
  return (
    <CommandItem value={value}>
      {() => {
        renders++
        return value
      }}
    </CommandItem>
  )
})

const rows = Array.from({ length: 20 }, (_, index) => (
  <Row key={index} value={`item-${index}`} />
))

function ControlledCommand() {
  const [value, setValue] = React.useState<string | null>("item-0")
  return (
    <Command value={value} onValueChange={setValue}>
      <CommandInput aria-label="Search" />
      <CommandList>{rows}</CommandList>
    </Command>
  )
}

test("a controlled highlight moves without rendering the items again", async () => {
  root = createRoot(document.body.appendChild(document.createElement("div")))
  await React.act(async () => root!.render(<ControlledCommand />))
  const input = document.querySelector("input")!
  input.focus()
  renders = 0
  await React.act(async () => {
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
      })
    )
  })
  const highlighted = document.querySelector("[data-highlighted]")
  expect(highlighted?.textContent).toBe("item-1")
  expect(input.getAttribute("aria-activedescendant")).toBe(highlighted?.id)
  expect(renders).toBe(0)
})
