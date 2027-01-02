// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createApp, h, nextTick, ref, type App } from "vue"
import { Command, CommandInput, createCommandController } from "../src/command"
import { Popover, PopoverContent } from "../src/popover"

Element.prototype.getAnimations ??= () => []

let app: App | undefined
afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
})

test("a popover in a container swaps out a command with a controller", async () => {
  const controller = createCommandController()
  const picked = ref(false)
  app = createApp(() =>
    h(Popover, { defaultOpen: true }, () =>
      h(PopoverContent, { container: document.body }, () =>
        picked.value
          ? h("p", "Apple")
          : h(Command, { controller }, () => h(CommandInput))
      )
    )
  )
  app.mount(document.body.appendChild(document.createElement("div")))
  await nextTick()
  picked.value = true
  await nextTick()
  expect(
    document.querySelector("[data-slot=popover-content]")?.textContent
  ).toBe("Apple")
})
