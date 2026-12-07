// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest"
import { createRovingFocus } from "../src/foundation/focus/roving-focus"
import { createStore } from "../src/foundation/kernel/store"

afterEach(() => document.body.replaceChildren())

const later = () => new Promise((resolve) => setTimeout(resolve, 20))

function list() {
  const store = createStore({ focused: null as string | null }, [])
  const reveal = vi.fn()
  const roving = createRovingFocus<{ focused: string | null }>(
    { store, onDestroy: () => {} },
    {
      slot: "row",
      key: "focused",
      reveal,
      move: (event, { from }) =>
        event.key === "ArrowDown"
          ? String(Number(from.key) + 1)
          : event.key === "Home"
            ? from.key
            : undefined,
    }
  )
  const add = (itemKey: string) => {
    const el = document.body.appendChild(document.createElement("div"))
    el.tabIndex = -1
    roving.bind(el, { key: itemKey, props: {} })
    return el
  }
  const press = (el: HTMLElement, key = "ArrowDown") =>
    roving.keydown(new KeyboardEvent("keydown", { key }), el)
  return { store, roving, reveal, add, press }
}

test("a move to a row that renders after a later task keeps a tab stop meanwhile and focuses the row once it binds", async () => {
  const { store, add, press } = list()
  const row = add("4")
  row.focus()
  press(row)
  await later()
  expect(store.get().focused).toBe("4")
  const next = add("5")
  await later()
  expect(document.activeElement).toBe(next)
  expect(store.get().focused).toBe("5")
})

test("reveal runs with the key of a row that isn't rendered", () => {
  const { reveal, add, press } = list()
  const row = add("4")
  row.focus()
  press(row)
  expect(reveal).toHaveBeenCalledWith("5")
})

test("focus leaving while a move waits gives the stop back to the row it left", async () => {
  const { store, add, press } = list()
  const row = add("4")
  const outside = document.body.appendChild(document.createElement("button"))
  row.focus()
  press(row)
  outside.focus()
  await later()
  expect(store.get().focused).toBe("4")
  add("5")
  await later()
  expect(document.activeElement).toBe(outside)
})

test("focus leaving a row for the page while a move waits gives the move up", async () => {
  const { store, add, press } = list()
  const row = add("4")
  row.focus()
  press(row)
  row.blur()
  await later()
  expect(store.get().focused).toBe("4")
  add("5")
  await later()
  expect(document.activeElement).toBe(document.body)
})

test("a newer key press that stays on the row gives a waiting move up", async () => {
  const { store, add, press } = list()
  const row = add("4")
  row.focus()
  press(row)
  press(row, "Home")
  add("5")
  await later()
  expect(document.activeElement).toBe(row)
  expect(store.get().focused).toBe("4")
})
