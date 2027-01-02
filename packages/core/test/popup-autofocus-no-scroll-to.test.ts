// @vitest-environment jsdom
import { afterAll, expect, test } from "vitest"
import { popover } from "../src/components/popover/popover"
import { bind } from "../src/foundation/kernel/part"

const scrollTo = Object.getOwnPropertyDescriptor(Element.prototype, "scrollTo")
delete (Element.prototype as Partial<Element>).scrollTo

afterAll(() => {
  if (scrollTo) {
    Object.defineProperty(Element.prototype, "scrollTo", scrollTo)
  }
})

test("a popover whose field focuses as the content mounts opens without Element.scrollTo", () => {
  const instance = popover({ id: "p" })
  const trigger = document.body.appendChild(document.createElement("button"))
  trigger.textContent = "Rename"
  const unbindTrigger = bind(instance.part("trigger"), trigger)
  trigger.click()
  const content = document.body.appendChild(document.createElement("div"))
  const field = content.appendChild(document.createElement("input"))
  field.focus()
  const unbindContent = bind(instance.part("content"), content)
  expect(document.activeElement).toBe(field)
  unbindContent()
  unbindTrigger()
  instance.destroy()
})
