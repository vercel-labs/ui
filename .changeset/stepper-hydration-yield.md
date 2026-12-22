---
"@ui-sdk/core": patch
---

A Stepper's steps keep their status when a render yields between them, like a React hydration that pauses inside the list. The steps rendered after the pause took the wrong status there, and React reported a hydration mismatch on `data-current`, `data-complete` and `data-upcoming`.
