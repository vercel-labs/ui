import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@ui-sdk/react/combobox"
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from "@ui-sdk/react/command"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import * as React from "react"
import { createRoot } from "react-dom/client"
import { fieldPopupFixture as f } from "tests/fixtures/field.ts"
import { presentationOption } from "tests/fixtures/presentation.ts"

function Fixture() {
  return (
    <div className="fixture">
      <button>Before</button>
      <Field>
        <FieldLabel>{f.project.label}</FieldLabel>
        <Combobox {...presentationOption()}>
          <ComboboxInput className="input" />
          <ComboboxTrigger aria-label={f.project.trigger}>▾</ComboboxTrigger>
          <ComboboxContent className="popup list-popup">
            <ComboboxList>
              {f.project.items.map((item) => (
                <ComboboxItem
                  key={item.value}
                  className="item"
                  value={item.value}
                >
                  {item.label}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <FieldDescription>{f.project.description}</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>{f.assignee.label}</FieldLabel>
        <Popover>
          <PopoverTrigger>{f.assignee.trigger}</PopoverTrigger>
          <PopoverContent className="popup">
            <Command>
              <CommandInput className="input" aria-label={f.assignee.search} />
              <CommandList>
                {f.assignee.items.map((item) => (
                  <CommandItem
                    key={item.value}
                    className="item"
                    value={item.value}
                  >
                    {item.label}
                  </CommandItem>
                ))}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        <FieldDescription>{f.assignee.description}</FieldDescription>
      </Field>
    </div>
  )
}

function mount(root: HTMLElement) {
  createRoot(root).render(
    <React.StrictMode>
      <Fixture />
    </React.StrictMode>
  )
}

export { Fixture, mount }
