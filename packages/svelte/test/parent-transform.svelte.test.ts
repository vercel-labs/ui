import { flushSync, mount, unmount } from "svelte"
import { expect, test } from "vitest"
import App from "./apps/parent-transform-app.svelte"

test("a value the parent changes inside its change callback is the one that shows", () => {
  const target = document.body.appendChild(document.createElement("div"))
  const app = mount(App, { target })
  flushSync()
  const input = target.querySelector("input")!
  input.value = "ab"
  input.dispatchEvent(new Event("input", { bubbles: true }))
  flushSync()
  expect(input.value).toBe("AB")

  const editor = target.querySelector<HTMLElement>("[contenteditable='true']")!
  editor.textContent = "ada@example.com,"
  editor.dispatchEvent(new Event("input", { bubbles: true }))
  flushSync()
  const hosts = editor.querySelectorAll("[data-slot='token-input-host']")
  expect([...hosts].map((host) => host.firstChild!.textContent)).toEqual([
    "ada@example.com",
  ])
  expect(editor.textContent).not.toContain(",")
  unmount(app)
  target.remove()
})
