---
"@ui-sdk/core": patch
"@ui-sdk/react": patch
"@ui-sdk/vue": patch
"@ui-sdk/svelte": patch
---

In `@ui-sdk/react`, `@ui-sdk/vue` and `@ui-sdk/svelte`, a name or hint in a slot's `direct`, like `aria-label`, keeps following state after a new prop or a controlled option renders it, instead of staying on the value that render showed.
