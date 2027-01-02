// A part rendered under a pending <Loading>, inside an element of the app's
// own, sits in Solid's template document until it reveals, and a popup
// there still shows in the top layer once it's in the page (#2619).
import { render } from "@solidjs/web"
import { createMemo, flush, Loading, type JSX } from "solid-js"
import { afterEach, expect, test } from "vitest"
import { Popover, PopoverContent, PopoverTrigger } from "../src/popover"
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from "../src/tooltip"

HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let dispose = () => {}
afterEach(() => {
  dispose()
  document.body.replaceChildren()
})

const settled = () => new Promise((resolve) => setTimeout(resolve))

async function reveal(view: () => JSX.Element, shadow = false) {
  let arrive = (_: string) => {}
  function Page() {
    const ready = createMemo(
      () =>
        new Promise<string>((resolve) => {
          arrive = resolve
        })
    )
    return (
      <main>
        <p>{ready()}</p>
        {view()}
      </main>
    )
  }
  const host = document.body.appendChild(document.createElement("div"))
  const root = shadow
    ? host
        .attachShadow({ mode: "open" })
        .appendChild(document.createElement("div"))
    : host
  dispose = render(
    () => (
      <Loading fallback="Loading">
        <Page />
      </Loading>
    ),
    root
  )
  flush()
  await settled()
  expect(root.textContent).toBe("Loading")
  arrive("Ready")
  await settled()
  flush()
  await settled()
  return root
}

for (const shadow of [false, true]) {
  test(`a tooltip with an arrow opens in the top layer${shadow ? " in a shadow root" : ""}`, async () => {
    const root = await reveal(
      () => (
        <Tooltip>
          <TooltipTrigger>Share</TooltipTrigger>
          <TooltipContent>
            Anyone with the link can view
            <TooltipArrow />
          </TooltipContent>
        </Tooltip>
      ),
      shadow
    )
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }))
    root.querySelector("button")!.focus()
    await settled()
    flush()
    const content = root.querySelector('[role="tooltip"]')!
    expect(content.hasAttribute("data-open")).toBe(true)
    expect(content.getAttribute("popover")).toBe("manual")
  })
}

test("a popover open from the start shows in the top layer", async () => {
  const root = await reveal(() => (
    <Popover defaultOpen>
      <PopoverTrigger>Share</PopoverTrigger>
      <PopoverContent>Anyone with the link can view</PopoverContent>
    </Popover>
  ))
  const content = root.querySelector('[role="dialog"]')!
  expect(content.hasAttribute("data-open")).toBe(true)
  expect(content.getAttribute("popover")).toBe("manual")
})
