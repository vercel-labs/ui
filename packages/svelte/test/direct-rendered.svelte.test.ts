import { flushSync, mount, unmount } from "svelte"
import { afterEach, expect, test } from "vitest"
import App from "./apps/direct-rendered-app.svelte"

afterEach(() => document.body.replaceChildren())

test("a direct name follows state after a new prop renders it", () => {
  const app = mount(App, { target: document.body })
  flushSync()
  const add = document.querySelector("button")!
  add.click()
  flushSync()
  app.translate()
  flushSync()
  expect(add.getAttribute("aria-label")).toBe("Me gusta, 1")
  add.click()
  add.click()
  flushSync()
  expect(add.getAttribute("aria-label")).toBe("Me gusta, 3")
  unmount(app)
})
