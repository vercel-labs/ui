// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { pushLayer } from "../src/foundation/platform/layers"

let cleanups: (() => void)[] = []
afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.replaceChildren()
})

function element(id: string) {
  const el = document.body.appendChild(document.createElement("div"))
  el.id = id
  return el
}

function openLayer(
  el: HTMLElement,
  options: { trigger: HTMLElement; passive?: boolean }
) {
  const presses: string[] = []
  cleanups.push(
    pushLayer({
      el,
      contains: (target) =>
        el.contains(target) || options.trigger.contains(target),
      active: () => true,
      modal: false,
      passive: options.passive,
      onOutsidePress: () => presses.push(el.id),
    })
  )
  return presses
}

function press(target: HTMLElement) {
  target.dispatchEvent(
    new PointerEvent("pointerdown", {
      bubbles: true,
      cancelable: true,
      isPrimary: true,
      pointerType: "mouse",
    })
  )
}

test("a press on the trigger of a tooltip shown over an open menu closes the menu", () => {
  const menu = openLayer(element("menu"), { trigger: element("menu-trigger") })
  const trigger = element("tooltip-trigger")
  const tooltip = openLayer(element("tooltip"), { trigger, passive: true })
  press(trigger)
  expect(menu).toEqual(["menu"])
  expect(tooltip).toEqual([])
})

test("a press on a tooltip's own trigger over the menu it opens keeps the menu open", () => {
  const trigger = element("trigger")
  const menu = openLayer(element("menu"), { trigger })
  const tooltip = openLayer(element("tooltip"), { trigger, passive: true })
  press(trigger)
  expect(menu).toEqual([])
  expect(tooltip).toEqual([])
})

test("a press inside a hover card shown over an open menu keeps the menu open", () => {
  const menu = openLayer(element("menu"), { trigger: element("menu-trigger") })
  const card = element("card")
  const link = card.appendChild(document.createElement("a"))
  const cardPresses = openLayer(card, {
    trigger: element("link"),
    passive: true,
  })
  press(link)
  expect(menu).toEqual([])
  expect(cardPresses).toEqual([])
})
