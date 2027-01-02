// @vitest-environment jsdom
import { afterAll, afterEach, expect, test, vi } from "vitest"
import { dialog } from "../src/components/dialog/dialog"
import { drawer } from "../src/components/drawer/drawer"
import { mount } from "../src/testing/mount"

HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as never

const animate = Object.getOwnPropertyDescriptor(Element.prototype, "animate")
delete (Element.prototype as Partial<Element>).animate
const unhandled = vi.fn()
process.on("unhandledRejection", unhandled)

let unmount: (() => void) | undefined

afterEach(() => {
  unmount?.()
  unmount = undefined
  unhandled.mockClear()
})

afterAll(() => {
  process.off("unhandledRejection", unhandled)
  if (animate) {
    Object.defineProperty(Element.prototype, "animate", animate)
  }
})

const wait = () => new Promise((resolve) => setTimeout(resolve, 50))

test("a dialog presented as a sheet opens without the Web Animations API", async () => {
  const view = mount(
    dialog,
    { presentation: "sheet" },
    `<root><trigger>Share</trigger><content><title>Share</title></content></root>`
  )
  unmount = view.unmount
  await view.click(view.part("trigger")!)
  await vi.waitFor(() => expect(view.part("content")!.hidden).toBe(false))
  await wait()
  expect(unhandled).not.toHaveBeenCalled()
})

test("a drawer with an outlet that has keyframes opens without the Web Animations API", async () => {
  const view = mount(
    drawer,
    {},
    `<root><outlet keyframes='{"scale":[1,0.95]}'><trigger>Open</trigger></outlet><content><title>Order</title></content></root>`
  )
  unmount = view.unmount
  await view.click(view.part("trigger")!)
  await vi.waitFor(() => expect(view.part("content")!.hidden).toBe(false))
  await wait()
  expect(unhandled).not.toHaveBeenCalled()
})
