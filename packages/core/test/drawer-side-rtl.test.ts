// @vitest-environment jsdom
import { expect, test, vi } from "vitest"
import { drawer, type DrawerOptions } from "../src/components/drawer/drawer"
import { loadSheet } from "../src/components/drawer/drawer-api"
import type { SheetOptions } from "../src/foundation/popups/sheet"

// A sheet that lays the drawer out as a right-to-left page does.
vi.mock("../src/foundation/popups/sheet", async () => {
  const { physicalSide } = await import("../src/foundation/platform/sides")
  return {
    prepareSheet() {},
    isDragSurface: () => false,
    attachSheet(
      _: HTMLElement,
      input: Required<Pick<SheetOptions, "side" | "onLayout">>
    ) {
      const side = physicalSide(input.side(), true)
      input.onLayout({ side, snapPoints: [] })
      return { destroy() {}, open() {}, refresh() {} }
    },
  }
})

function rtlDrawer(side: DrawerOptions["side"]) {
  const options: DrawerOptions & { id: string } = { id: "d", open: true, side }
  const instance = drawer(options)
  const el = document.createElement("div")
  el.style.direction = "rtl"
  instance.api.internal.attach(el, el, () => undefined)
  return { instance, options }
}

test("in right to left, new options keep the side the sheet laid out, and a new side resolves the same way", async () => {
  await loadSheet()
  const { instance, options } = rtlDrawer("end")
  expect(instance.get().side).toBe("left")
  instance.setOptions({ ...options, modal: false })
  expect(instance.get().side).toBe("left")
  instance.setOptions({ ...options, side: "start" })
  expect(instance.get().side).toBe("right")
})

test("in right to left, a drawer laid out at the bottom resolves start to the right", async () => {
  await loadSheet()
  const { instance, options } = rtlDrawer("bottom")
  expect(instance.get().side).toBe("bottom")
  instance.setOptions({ ...options, side: "start" })
  expect(instance.get().side).toBe("right")
})
