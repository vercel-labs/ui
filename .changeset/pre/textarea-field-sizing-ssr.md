---
"@ui-sdk/core": patch
---

A Textarea with `autoResize` now renders `field-sizing: content` on the server, so it is as tall as its text before the page hydrates instead of growing once the script runs.
