// @vitest-environment jsdom
// A focused option a virtualized list scrolls out drops focus to the page. It
// takes focus back when it renders again only while the person stays put.
import { afterEach, expect, test } from "vitest"
import {
  createFilteredListbox,
  itemKey,
  type ListData,
} from "../src/foundation/lists/listbox"
import { createStore } from "../src/foundation/kernel/store"

afterEach(() => document.body.replaceChildren())

const settle = () => new Promise((resolve) => setTimeout(resolve))

const fruits: ListData = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
]

function list() {
  const store = createStore({ highlighted: null as string | null }, [
    "highlighted",
  ])
  const listbox = createFilteredListbox({
    store,
    focus: "real",
    items: () => fruits,
    toKey: (value) => itemKey(value),
    filter: () => "contains",
    query: () => "",
    loop: () => true,
    active: () => true,
  })
  const render = (value: string) => {
    const el = document.body.appendChild(document.createElement("div"))
    el.tabIndex = -1
    const leave = listbox.register(itemKey(value), el, () => ({
      label: value,
      value,
    }))
    return { el, leave }
  }
  return { store, listbox, render }
}

async function scrollOut() {
  const { store, listbox, render } = list()
  const row = render("banana")
  listbox.highlight(itemKey("banana"))
  row.el.focus()
  row.el.remove()
  row.leave()
  await settle()
  return { store, render }
}

test("a focused option scrolled out takes focus back when it renders again", async () => {
  const { store, render } = await scrollOut()
  expect(store.get().highlighted).toBe(itemKey("banana"))
  const { el } = render("banana")
  await settle()
  expect(document.activeElement).toBe(el)
})

test("a press on the page after the option scrolled out gives its focus up", async () => {
  const { store, render } = await scrollOut()
  document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }))
  expect(store.get().highlighted).toBe(null)
  render("banana")
  await settle()
  expect(document.activeElement).toBe(document.body)
})

test("a key pressed on the page after the option scrolled out gives its focus up", async () => {
  const { render } = await scrollOut()
  document.body.dispatchEvent(
    new KeyboardEvent("keydown", { key: "PageDown", bubbles: true })
  )
  render("banana")
  await settle()
  expect(document.activeElement).toBe(document.body)
})

test("focus going to a field after the option scrolled out keeps it there", async () => {
  const { render } = await scrollOut()
  const search = document.body.appendChild(document.createElement("input"))
  search.focus()
  render("banana")
  await settle()
  expect(document.activeElement).toBe(search)
})
