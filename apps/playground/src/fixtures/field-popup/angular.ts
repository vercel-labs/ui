import { Component } from "@angular/core"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@ui-sdk/angular/combobox"
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from "@ui-sdk/angular/command"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/angular/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ui-sdk/angular/popover"
import { fieldPopupFixture } from "../../../../../tests/fixtures/field"
import { presentationOption } from "../../../../../tests/fixtures/presentation"
import { mountAngular } from "../../angular-mount"

@Component({
  imports: [
    Combobox,
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    ComboboxTrigger,
    Command,
    CommandInput,
    CommandItem,
    CommandList,
    Field,
    FieldDescription,
    FieldLabel,
    Popover,
    PopoverContent,
    PopoverTrigger,
  ],
  template: `
    <div class="fixture">
      <button>Before</button>
      <div uiField>
        <label uiFieldLabel>{{ f.project.label }}</label>
        <ng-container uiCombobox [presentation]="presentation">
          <input uiComboboxInput class="input" />
          <button uiComboboxTrigger [attr.aria-label]="f.project.trigger">
            ▾
          </button>
          <div *uiComboboxContent class="popup list-popup">
            <div uiComboboxList>
              @for (item of f.project.items; track item.value) {
                <div uiComboboxItem class="item" [value]="item.value">
                  {{ item.label }}
                </div>
              }
            </div>
          </div>
        </ng-container>
        <p uiFieldDescription>{{ f.project.description }}</p>
      </div>
      <div uiField>
        <label uiFieldLabel>{{ f.assignee.label }}</label>
        <ng-container uiPopover>
          <button uiPopoverTrigger>{{ f.assignee.trigger }}</button>
          <div *uiPopoverContent class="popup">
            <div uiCommand>
              <input
                uiCommandInput
                class="input"
                [attr.aria-label]="f.assignee.search"
              />
              <div uiCommandList>
                @for (item of f.assignee.items; track item.value) {
                  <div uiCommandItem class="item" [value]="item.value">
                    {{ item.label }}
                  </div>
                }
              </div>
            </div>
          </div>
        </ng-container>
        <p uiFieldDescription>{{ f.assignee.description }}</p>
      </div>
    </div>
  `,
})
class Fixture {
  readonly f = fieldPopupFixture
  readonly presentation = presentationOption().presentation
}

function mount(root: HTMLElement) {
  return mountAngular(Fixture, root)
}

export { Fixture, mount }
