// @vitest-environment jsdom
import { expect, test } from "vitest"
import { writeStyle } from "../src/foundation/platform/style"

test("a style takes the nonce of a tag written after an earlier style", () => {
  const doc = document.implementation.createHTMLDocument()
  writeStyle(doc, "ui-sdk-test-before", "a { color: red }")
  const meta = doc.createElement("meta")
  meta.setAttribute("property", "csp-nonce")
  meta.setAttribute("nonce", "late")
  doc.head.prepend(meta)
  writeStyle(doc, "ui-sdk-test-after", "b { color: red }")
  const nonceOf = (id: string) =>
    (doc.getElementById(id) as HTMLStyleElement).nonce
  expect(nonceOf("ui-sdk-test-before")).toBe("")
  expect(nonceOf("ui-sdk-test-after")).toBe("late")
})
