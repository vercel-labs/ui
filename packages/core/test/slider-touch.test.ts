// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { slider } from "../src/components/slider/slider"

afterEach(() => document.body.replaceChildren())

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))

function mount() {
  const instance = slider({ id: "volume", defaultValue: 50 })
  const control = document.body.appendChild(document.createElement("div"))
  control.getBoundingClientRect = () => new DOMRect(0, 0, 100, 20)
  const touch = (type: string, clientX: number, clientY: number) => {
    const event = new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: "touch",
      isPrimary: true,
      clientX,
      clientY,
    })
    if (type === "pointerdown") {
      control.dispatchEvent(event)
      instance.api.internal.press(event, control)
    } else {
      document.dispatchEvent(event)
    }
  }
  return { instance, touch }
}

test("a touch that swipes across the track leaves the value for the page's scroll", async () => {
  const { instance, touch } = mount()
  touch("pointerdown", 20, 10)
  touch("pointermove", 21, 40)
  touch("pointercancel", 21, 40)
  await frame()
  expect(instance.api.getValue()).toBe(50)
})

test("a touch that moves along the track drags the thumb from where it pressed", async () => {
  const { instance, touch } = mount()
  touch("pointerdown", 20, 10)
  touch("pointermove", 30, 11)
  touch("pointermove", 40, 11)
  await frame()
  touch("pointerup", 40, 11)
  expect(instance.api.getValue()).toBe(40)
})

test("a touch the browser takes for a scroll after it started a drag puts the value back", async () => {
  const { instance, touch } = mount()
  touch("pointerdown", 20, 10)
  touch("pointermove", 24, 10)
  await frame()
  touch("pointercancel", 24, 40)
  expect(instance.api.getValue()).toBe(50)
})

test("a tap moves the nearest thumb, like a native range's", () => {
  const { instance, touch } = mount()
  touch("pointerdown", 20, 10)
  touch("pointerup", 20, 10)
  expect(instance.api.getValue()).toBe(20)
})
