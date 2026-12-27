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

test("in right to left, new options keep the side the sheet laid out, and a new side resolves the same way", async () => {
  await loadSheet()
  const options: DrawerOptions & { id: string } = {
    id: "d",
    open: true,
    side: "end",
  }
  const instance = drawer(options)
  const el = { querySelectorAll: () => [] } as unknown as HTMLElement
  instance.api.internal.attach(el, el, () => undefined)
  expect(instance.get().side).toBe("left")
  instance.setOptions({ ...options, modal: false })
  expect(instance.get().side).toBe("left")
  instance.setOptions({ ...options, side: "start" })
  expect(instance.get().side).toBe("right")
})
