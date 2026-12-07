// @vitest-environment jsdom
// The first write to an element takes a shorter path. It keeps what the
// element's author gave it, and remembers what it wrote for the writes after.
import { expect, test } from "vitest"
import { checkedAttrs, openAttrs } from "../src/foundation/kernel/attrs"
import { applyAttrs, releaseAttrs } from "../src/foundation/kernel/live"

const element = (html: string) => {
  document.body.innerHTML = html
  return document.body.firstElementChild as HTMLElement
}

test("a first write keeps an author's name and replaces a made label", () => {
  const el = element(
    `<div aria-label="Close dialog" aria-labelledby="ui-sdk-old-label"></div>`
  )
  applyAttrs(el, {
    role: "button",
    "aria-label": "Close",
    "aria-labelledby": "ui-sdk-new-label",
  })
  expect(el.getAttribute("aria-label")).toBe("Close dialog")
  expect(el.getAttribute("aria-labelledby")).toBe("ui-sdk-new-label")
  expect(el.getAttribute("role")).toBe("button")
})

test("a first write fills a text field's value, not only its attribute", () => {
  const el = element(`<input />`) as HTMLInputElement
  applyAttrs(el, { value: "Tokyo" })
  expect(el.value).toBe("Tokyo")
  expect(el.getAttribute("value")).toBe("Tokyo")
})

test("what a first write wrote, styles included, goes when a later write drops it", () => {
  const el = element(`<div></div>`)
  applyAttrs(el, { role: "slider", hidden: "", style: "left: 10%; width: 4px" })
  expect(el.style.left).toBe("10%")
  applyAttrs(el, { role: "slider", style: "left: 20%" })
  expect(el.hasAttribute("hidden")).toBe(false)
  expect(el.style.left).toBe("20%")
  expect(el.style.width).toBe("")
})

test("letting go after a first write puts back the author's value it wrote over", () => {
  const el = element(`<div title="Author"></div>`)
  applyAttrs(el, { role: "note", tabindex: "-1" })
  el.setAttribute("tabindex", "0")
  releaseAttrs(el, "render")
  expect(el.getAttribute("title")).toBe("Author")
  expect(el.getAttribute("tabindex")).toBe("0")
  expect(el.hasAttribute("role")).toBe(false)
})

test("a first write takes off the opposite of a state it writes, like server HTML's data-checked on an item that starts unchecked", () => {
  const item = element(`<div data-checked="" data-open=""></div>`)
  applyAttrs(item, { ...checkedAttrs(false), ...openAttrs(false) })
  expect(item.outerHTML).toBe(`<div data-unchecked="" data-closed=""></div>`)
  const shared = element(`<div data-unchecked=""></div>`)
  applyAttrs(shared, { role: "radio" }, "other")
  applyAttrs(shared, checkedAttrs(true))
  expect(shared.outerHTML).toBe(`<div role="radio" data-checked=""></div>`)
})

test("a first write keeps a state another part on the element wrote, like an open popover trigger that's also a tooltip trigger", () => {
  const trigger = element(`<button></button>`)
  applyAttrs(trigger, openAttrs(true), "popover")
  applyAttrs(trigger, openAttrs(false), "tooltip")
  expect(trigger.hasAttribute("data-open")).toBe(true)
  expect(trigger.hasAttribute("data-closed")).toBe(true)
  applyAttrs(trigger, openAttrs(false), "popover")
  expect(trigger.hasAttribute("data-open")).toBe(false)
  expect(trigger.hasAttribute("data-closed")).toBe(true)
})

test("a first write takes off a state it names as off, like server HTML's data-checked on a star that's no longer the score", () => {
  const star = element(`<div data-checked="" data-partial=""></div>`)
  applyAttrs(star, {
    "data-filled": "",
    "data-partial": undefined,
    "data-checked": undefined,
  })
  expect(star.outerHTML).toBe(`<div data-filled=""></div>`)
})

test("a first write takes off a progress's stale status, and only the ones it names", () => {
  const bar = element(`<div data-complete="" data-checked=""></div>`)
  applyAttrs(bar, {
    "data-indeterminate": "",
    "data-progressing": undefined,
    "data-complete": undefined,
  })
  expect(bar.outerHTML).toBe(
    `<div data-checked="" data-indeterminate=""></div>`
  )
  const track = element(`<div data-complete=""></div>`)
  applyAttrs(track, { role: "progressbar" }, "other")
  applyAttrs(track, { "data-complete": undefined })
  expect(track.hasAttribute("data-complete")).toBe(false)
})

test("a channel that has written only undefined values leaves a data attribute set later alone", () => {
  const root = element(`<div></div>`)
  applyAttrs(root, { role: "region" }, "other")
  applyAttrs(root, { "data-paused": undefined })
  applyAttrs(root, { "data-paused": undefined })
  root.setAttribute("data-paused", "")
  applyAttrs(root, { "data-paused": undefined })
  expect(root.hasAttribute("data-paused")).toBe(true)
})

test("letting go puts back an author's data attribute a first write took off", () => {
  const item = element(`<div data-disabled="yes"></div>`)
  applyAttrs(item, { role: "radio", "data-disabled": undefined })
  expect(item.hasAttribute("data-disabled")).toBe(false)
  releaseAttrs(item, "render")
  expect(item.outerHTML).toBe(`<div data-disabled="yes"></div>`)
})
