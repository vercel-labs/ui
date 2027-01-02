---
"@ui-sdk/core": patch
---

A popup whose field takes focus as it opens, like a popover with an `autoFocus` input, no longer throws "box.scrollTo is not a function" in a test DOM like jsdom.
