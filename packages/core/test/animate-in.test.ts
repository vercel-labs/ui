// @vitest-environment jsdom
import { expect, test, vi } from "vitest"
import { animateEntering, animateIn } from "../src/foundation/motion/presence"

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

const transition = (target: Element, transitionProperty = "opacity") =>
  ({
    transitionProperty,
    effect: { target },
    finish: vi.fn(),
  }) as unknown as Animation

test("an enter jumps the transitions its starting style starts, inside the element too", async () => {
  const el = document.createElement("span")
  const path = el.appendChild(document.createElement("i"))
  const hover = transition(path, "color")
  const enter = transition(path)
  el.getAnimations = (options) =>
    !options?.subtree
      ? []
      : el.hasAttribute("data-starting-style")
        ? [hover, enter]
        : [hover]
  const stop = animateIn(el)
  await nextFrame()
  expect(enter.finish).toHaveBeenCalledOnce()
  expect(hover.finish).not.toHaveBeenCalled()
  expect(el.hasAttribute("data-starting-style")).toBe(true)
  stop()
})

test("elements that enter together read their transitions in the next frame, all before any is finished", async () => {
  const calls: string[] = []
  const els = Array.from({ length: 3 }, (_, index) => {
    const el = document.createElement("span")
    const enter = transition(el)
    vi.mocked(enter.finish).mockImplementation(() =>
      calls.push(`finish ${index}`)
    )
    el.getAnimations = () => {
      calls.push(`read ${index}`)
      return [enter]
    }
    return el
  })
  const stops = els.map((el) => animateEntering(el))
  expect(calls).toEqual([])
  await nextFrame()
  expect(calls).toEqual([
    "read 0",
    "read 1",
    "read 2",
    "finish 0",
    "finish 1",
    "finish 2",
  ])
  stops.forEach((stop) => stop())
})

test("an enter stopped before the next frame finishes nothing", async () => {
  const el = document.createElement("span")
  const enter = transition(el)
  el.getAnimations = () => [enter]
  animateEntering(el)()
  await nextFrame()
  expect(enter.finish).not.toHaveBeenCalled()
})

test("an enter leaves an element alone while a transition of its own runs", async () => {
  const el = document.createElement("span")
  const leaving = transition(el)
  const back = transition(el)
  el.getAnimations = () =>
    el.hasAttribute("data-starting-style") ? [leaving, back] : [leaving]
  const stop = animateIn(el)
  await nextFrame()
  expect(back.finish).not.toHaveBeenCalled()
  stop()
})

test("an enter lets a transition inside ease back from where its exit left it", async () => {
  const el = document.createElement("span")
  const path = el.appendChild(document.createElement("i"))
  const leaving = transition(path)
  const back = transition(path)
  el.getAnimations = () =>
    el.hasAttribute("data-starting-style") ? [back] : [leaving]
  const stop = animateIn(el)
  await nextFrame()
  expect(back.finish).not.toHaveBeenCalled()
  stop()
})
