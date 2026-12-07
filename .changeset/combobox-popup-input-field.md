---
"@ui-sdk/core": patch
"@ui-sdk/react": patch
"@ui-sdk/vue": patch
"@ui-sdk/solid": patch
"@ui-sdk/svelte": patch
"@ui-sdk/angular": patch
---

A Field around a popup no longer takes an input inside the popup's content as its control, so a search input in a Combobox's content, a Command's in a Popover, Hover Card or Tooltip, or a Time Input in a Date Picker keeps its own name, and the Field's label and description stay with its own control. A Combobox's input stays the Field's control while a sheet holds it in its header.
