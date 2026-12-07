<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    ComboboxTrigger,
  } from "@ui-sdk/svelte/combobox"
  import {
    Command,
    CommandInput,
    CommandItem,
    CommandList,
  } from "@ui-sdk/svelte/command"
  import { Field, FieldDescription, FieldLabel } from "@ui-sdk/svelte/field"
  import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@ui-sdk/svelte/popover"
  import { fieldPopupFixture as f } from "tests/fixtures/field.ts"
  import { presentationOption } from "tests/fixtures/presentation.ts"
</script>

<div class="fixture">
  <button>Before</button>
  <Field>
    <FieldLabel>{f.project.label}</FieldLabel>
    <Combobox {...presentationOption()}>
      <ComboboxInput class="input" />
      <ComboboxTrigger aria-label={f.project.trigger}>▾</ComboboxTrigger>
      <ComboboxContent class="popup list-popup">
        <ComboboxList>
          {#each f.project.items as item (item.value)}
            <ComboboxItem class="item" value={item.value}
              >{item.label}</ComboboxItem
            >
          {/each}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
    <FieldDescription>{f.project.description}</FieldDescription>
  </Field>
  <Field>
    <FieldLabel>{f.assignee.label}</FieldLabel>
    <Popover>
      <PopoverTrigger>{f.assignee.trigger}</PopoverTrigger>
      <PopoverContent class="popup">
        <Command>
          <CommandInput class="input" aria-label={f.assignee.search} />
          <CommandList>
            {#each f.assignee.items as item (item.value)}
              <CommandItem class="item" value={item.value}
                >{item.label}</CommandItem
              >
            {/each}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
    <FieldDescription>{f.assignee.description}</FieldDescription>
  </Field>
</div>
