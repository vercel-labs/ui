// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { autocomplete } from "../src/components/autocomplete/autocomplete"
import { combobox } from "../src/components/combobox/combobox"
import { comboboxTrigger } from "../src/components/combobox/combobox-parts"
import { mount } from "../src/testing"

const comboboxWithTrigger = Object.assign(
  (options: Parameters<typeof combobox>[0]) => {
    const instance = combobox(options)
    instance.use(comboboxTrigger)
    return instance
  },
  combobox,
  { slots: { ...combobox.slots, trigger: {} } }
) as typeof combobox

const fields = [
  {
    name: "Combobox's input",
    primitive: combobox,
    markup: `<root><input aria-label="Fruit"><content><list></list></content></root>`,
    part: "input" as const,
  },
  {
    name: "Autocomplete's input",
    primitive: autocomplete as unknown as typeof combobox,
    markup: `<root><input as="input" aria-label="Fruit"><content><list></list></content></root>`,
    part: "input" as const,
  },
  {
    name: "Combobox's trigger",
    primitive: comboboxWithTrigger,
    markup: `<root><trigger aria-label="Fruit"></trigger><content><input aria-label="Search"><list></list></content></root>`,
    part: "trigger" as const,
  },
]

const mounts: { unmount: () => void }[] = []
afterEach(() => {
  mounts.splice(0).forEach((mounted) => mounted.unmount())
  document.body.replaceChildren()
})

async function pressEscape(
  { primitive, markup, part }: (typeof fields)[number],
  { open, stop = false }: { open: boolean; stop?: boolean }
) {
  const mounted = mount(primitive, { items: ["Apple", "Apricot"] }, markup)
  mounts.push(mounted)
  const el = mounted.part(part) as HTMLElement
  el.focus()
  if (open) {
    await mounted.keys("ArrowDown")
  }
  const seen: boolean[] = []
  el.parentElement!.addEventListener("keydown", (event) => {
    seen.push(event.defaultPrevented)
    if (stop) {
      event.stopPropagation()
    }
  })
  await mounted.keys("Escape")
  return { seen, open: mounted.state.open }
}

test.each(fields)(
  "$name: ancestors hear the Escape that closes the list as handled",
  async (field) => {
    expect(await pressEscape(field, { open: true })).toEqual({
      seen: [true],
      open: false,
    })
  }
)

test.each(fields)(
  "$name: an ancestor that stops the Escape doesn't keep the list open",
  async (field) => {
    expect(await pressEscape(field, { open: true, stop: true })).toEqual({
      seen: [true],
      open: false,
    })
  }
)

test.each(fields)(
  "$name: Escape with the list closed stays the page's",
  async (field) => {
    expect(await pressEscape(field, { open: false })).toEqual({
      seen: [false],
      open: false,
    })
  }
)
