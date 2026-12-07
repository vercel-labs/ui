---
"@ui-sdk/core": patch
"@ui-sdk/react": patch
"@ui-sdk/vue": patch
"@ui-sdk/solid": patch
"@ui-sdk/svelte": patch
"@ui-sdk/angular": patch
---

A search input inside `ComboboxContent` keeps its own name in a Field: the Field's label, description and control id no longer reach controls in the combobox's popup.
