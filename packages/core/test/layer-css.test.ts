import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import { edgeRule } from "../src/components/slider/slider-edge"
import { hiddenInputStyle } from "../src/foundation/forms/form"
import { mirrorRule } from "../src/foundation/lists/item-icon"
import { hiddenRule } from "../src/foundation/platform/style"

const compact = (css: string) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim()

// The rules inside a style's `@layer ui-sdk { }` block.
const inner = (css: string) =>
  compact(css).replace(/^@layer ui-sdk\{(.*)\}$/, "$1")

test("layer.css declares the layer before any rule", () => {
  const css = compact(
    readFileSync(new URL("../src/layer.css", import.meta.url), "utf8")
  )
  expect(css.startsWith("@layer ui-sdk;")).toBe(true)
})

test("layer.css holds the rules ui-sdk adds before markup hydrates", () => {
  const css = compact(
    readFileSync(new URL("../src/layer.css", import.meta.url), "utf8")
  )
  for (const rule of [hiddenRule, mirrorRule, edgeRule]) {
    expect(css).toContain(inner(rule))
  }
})

// A strict policy drops the inline style a native input renders with on the
// server, so the file hides it until the page hydrates.
test("layer.css hides a form's native inputs the way their inline style does", () => {
  const css = compact(
    readFileSync(new URL("../src/layer.css", import.meta.url), "utf8")
  )
  expect(css).toContain(
    `:where(:is(input,textarea)[data-slot][aria-hidden="true"][tabindex="-1"]){${hiddenInputStyle}}`
  )
})
