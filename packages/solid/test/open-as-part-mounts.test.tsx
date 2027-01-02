// Solid binds every element of an update from one queue, so content can bind
// before the root hands over an `open` it already renders.
import { render } from "@solidjs/web"
import { createSignal, flush, For, type JSX } from "solid-js"
import { afterEach, expect, test, vi } from "vitest"
import { Checkbox } from "../src/checkbox"
import { Dialog, DialogContent, DialogTitle } from "../src/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "../src/popover"

// jsdom has no top layer.
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

let dispose = () => {}
afterEach(() => {
  dispose()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

const popups: Record<string, (open: () => boolean) => JSX.Element> = {
  dialog: (open) => (
    <Dialog open={open()}>
      <DialogContent data-popup="">
        <DialogTitle>Save your key</DialogTitle>
      </DialogContent>
    </Dialog>
  ),
  popover: (open) => (
    <Popover open={open()}>
      <PopoverTrigger>Key</PopoverTrigger>
      <PopoverContent data-popup="" aria-label="Save your key" />
    </Popover>
  ),
}

test.each(Object.entries(popups))(
  "a %s that opens as another part mounts is shown once",
  (_, popup) => {
    const show = vi.spyOn(HTMLElement.prototype, "showPopover")
    const [open, setOpen] = createSignal(false)
    const [rows, setRows] = createSignal<string[]>([])
    dispose = render(
      () => (
        <>
          <For each={rows()}>{(row) => <Checkbox aria-label={row} />}</For>
          {popup(open)}
        </>
      ),
      document.body.appendChild(document.createElement("div"))
    )
    setRows(["New key"])
    setOpen(true)
    flush()
    const shown = show.mock.contexts.filter((el) =>
      (el as HTMLElement).hasAttribute("data-popup")
    )
    expect(shown).toHaveLength(1)
  }
)
