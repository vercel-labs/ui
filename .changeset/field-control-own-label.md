---
"@ui-sdk/core": patch
"@ui-sdk/react": patch
"@ui-sdk/vue": patch
"@ui-sdk/solid": patch
"@ui-sdk/svelte": patch
"@ui-sdk/angular": patch
---

A control inside a `Field` with an `aria-label` of its own is now named by it, from the server's HTML on, instead of by the field's label.

In React, Vue and Solid, `useFieldControl().props(props, { label })` takes the label that names the control in place of its `aria-label`, like `{ label: undefined }` for one that only tells parts apart, the way a slider's thumbs do.
