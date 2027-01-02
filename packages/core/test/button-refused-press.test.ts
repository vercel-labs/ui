// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { button } from "../src/components/button/button"
import { applyAttrs } from "../src/foundation/kernel/live"
import { attrs, bind, partState } from "../src/foundation/kernel/part"

const unbinds: (() => void)[] = []
afterEach(() => {
  unbinds.splice(0).forEach((unbind) => unbind())
  document.body.replaceChildren()
})

// A trigger rendered as the Button, as in web components and Angular, where the
// trigger's click listener can go on the element before the Button's.
function triggerOn(options: Parameters<typeof button>[0]) {
  const el = document.createElement("button")
  document.body.append(el)
  const prevented: boolean[] = []
  el.addEventListener("click", (event) =>
    prevented.push(event.defaultPrevented)
  )
  const part = button(options).part("root")
  applyAttrs(el, attrs(part))
  unbinds.push(bind(part, el, { by: "core" }))
  return { el, part, prevented }
}

test("a disabled focusable button refuses a press before a trigger on it hears the click", () => {
  const { el, prevented } = triggerOn({
    id: "b",
    disabled: true,
    focusableWhenDisabled: true,
  })
  el.click()
  expect(prevented).toEqual([true])
})

test("a pending button refuses a press before a trigger on it hears the click", () => {
  const { el, part, prevented } = triggerOn({
    id: "b",
    action: () => new Promise(() => {}),
  })
  el.click()
  expect(partState(part)).toMatchObject({ pending: true })
  el.click()
  expect(prevented).toEqual([false, true])
})

test("an enabled button leaves the click to a trigger on it", () => {
  const { el, prevented } = triggerOn({ id: "b" })
  el.click()
  expect(prevented).toEqual([false])
})
