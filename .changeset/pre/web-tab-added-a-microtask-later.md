---
"@ui-sdk/core": patch
"@ui-sdk/web": patch
---

In `@ui-sdk/web`, a tab added and selected a microtask after its tabs join the page, or after another tab was added, is now selected instead of the first tab.
