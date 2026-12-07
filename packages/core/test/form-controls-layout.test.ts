import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import { hiddenInputStyle } from "../src/foundation/forms/form"

// An absolute box with a size, outside every positioned ancestor, adds to the
// page's scroll width wherever a scroll container moves it.
test("a form control's hidden input takes no room", () => {
  const style = Object.fromEntries(
    hiddenInputStyle.split(";").map((rule) => rule.split(":"))
  )
  expect(style).toMatchObject({
    position: "absolute",
    width: "0",
    height: "0",
    margin: "0",
  })
})

test("a Number Input without step buttons gives its group's width to the field", () => {
  const css = readFileSync(new URL("../src/web.css", import.meta.url), "utf8")
  expect(css).toMatch(
    /\[data-slot="number-input-group"\]:not\(\s*:has\(\s*\[data-slot="number-input-decrement"\],\s*\[data-slot="number-input-increment"\]\s*\)\s*\)\s*\[data-slot="number-input-control"\] \{\s*flex: 1;/
  )
})
