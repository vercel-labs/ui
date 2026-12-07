import { fieldPopupFixture as f } from "tests/fixtures/field.ts"
import { presentationOption } from "tests/fixtures/presentation.ts"

async function mount(root: HTMLElement) {
  await Promise.all([
    import("@ui-sdk/web/field"),
    import("@ui-sdk/web/combobox"),
    import("@ui-sdk/web/command"),
    import("@ui-sdk/web/popover"),
  ])
  const { presentation } = presentationOption()
  root.innerHTML = `
    <div class="fixture">
      <button>Before</button>
      <ui-field>
        <ui-field-label>${f.project.label}</ui-field-label>
        <ui-combobox>
          <ui-combobox-input><input class="input" /></ui-combobox-input>
          <ui-combobox-trigger><button aria-label="${f.project.trigger}">▾</button></ui-combobox-trigger>
          <ui-combobox-content class="popup list-popup">
            <ui-combobox-list>${f.project.items
              .map(
                (item) =>
                  `<ui-combobox-item class="item" value="${item.value}" label="${item.label}">${item.label}</ui-combobox-item>`
              )
              .join("")}</ui-combobox-list>
          </ui-combobox-content>
        </ui-combobox>
        <ui-field-description>${f.project.description}</ui-field-description>
      </ui-field>
      <ui-field>
        <ui-field-label>${f.assignee.label}</ui-field-label>
        <ui-popover>
          <ui-popover-trigger><button>${f.assignee.trigger}</button></ui-popover-trigger>
          <ui-popover-content class="popup">
            <ui-command>
              <ui-command-input><input class="input" aria-label="${f.assignee.search}" /></ui-command-input>
              <ui-command-list>${f.assignee.items
                .map(
                  (item) =>
                    `<ui-command-item class="item" value="${item.value}">${item.label}</ui-command-item>`
                )
                .join("")}</ui-command-list>
            </ui-command>
          </ui-popover-content>
        </ui-popover>
        <ui-field-description>${f.assignee.description}</ui-field-description>
      </ui-field>
    </div>`
  if (presentation) {
    root
      .querySelector("ui-combobox")!
      .setAttribute("presentation", presentation)
  }
}

export { mount }
