---
"@ui-sdk/core": patch
---

A press on `bindHold` ends when its pointer lifts or the browser cancels it, even inside a parent that stops `pointerup` or `pointercancel`, so a Number Input's step buttons no longer keep stepping after they're released, and a Context Menu's touch long press ends too.
