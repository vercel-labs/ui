---
"@ui-sdk/react": patch
---

A part rendered as an element other than a `<button>` or an `<input>`, like `<Button render={<a href="/docs" />}>`, no longer gets `type="button"` on the server.
