// @vitest-environment jsdom
import * as React from "react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, expect, test, vi } from "vitest"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "../src/menu"

Element.prototype.getAnimations ??= () => []
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let root: Root | undefined

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

// Longer than React's 5ms time slice, so hydration yields inside each item.
function Slow() {
  const until = performance.now() + 10
  while (performance.now() < until) {}
  return null
}

const items = {
  radio: () => (
    <MenuRadioGroup value="en">
      <MenuRadioItem value="en">
        English
        <Slow />
        <MenuItemIndicator keepMounted />
      </MenuRadioItem>
      <MenuRadioItem value="fr">
        French
        <Slow />
        <MenuItemIndicator keepMounted />
      </MenuRadioItem>
    </MenuRadioGroup>
  ),
  checkbox: () => (
    <>
      <MenuCheckboxItem value="bold" defaultChecked>
        Bold
        <Slow />
        <MenuItemIndicator keepMounted />
      </MenuCheckboxItem>
      <MenuCheckboxItem value="italic">
        Italic
        <Slow />
        <MenuItemIndicator keepMounted />
      </MenuCheckboxItem>
    </>
  ),
}

test.each(Object.keys(items) as (keyof typeof items)[])(
  "%s item indicators hydrate checked as the server rendered them when hydration yields",
  async (kind) => {
    const Items = items[kind]
    const { promise, resolve } = Promise.withResolvers<void>()
    function App() {
      React.useEffect(resolve, [])
      return (
        <Menu>
          <MenuTrigger>Options</MenuTrigger>
          <MenuContent keepMounted>
            <Items />
          </MenuContent>
        </Menu>
      )
    }
    const container = document.body.appendChild(document.createElement("div"))
    container.innerHTML = renderToString(<App />)
    const checked = () =>
      [...container.querySelectorAll('[data-slot="menu-item-indicator"]')].map(
        (indicator) => indicator.hasAttribute("data-checked")
      )
    expect(checked()).toEqual([true, false])
    const errors = vi.spyOn(console, "error").mockImplementation(() => {})
    React.startTransition(() => {
      root = hydrateRoot(container, <App />)
    })
    await promise
    expect(errors.mock.calls).toEqual([])
    expect(checked()).toEqual([true, false])
  }
)
