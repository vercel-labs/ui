---
"@ui-sdk/core": patch
"@ui-sdk/react": patch
"@ui-sdk/vue": patch
"@ui-sdk/solid": patch
"@ui-sdk/svelte": patch
"@ui-sdk/angular": patch
---

A control inside a `Field` with an `aria-label` of its own is now named by it, from the server's HTML on, instead of by the field's label.

In Svelte, `useFieldControl().control(id, describedBy, label)` takes an optional third getter, the control's own `aria-label`. In Angular, the props `useFieldControl(props)` takes have an optional `label`, read from the element's `aria-label` by default.
