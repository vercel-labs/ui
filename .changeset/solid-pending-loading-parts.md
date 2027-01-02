---
"@ui-sdk/solid": patch
---

A part rendered under a pending `<Loading>` now binds once the boundary reveals it, so a Resizable there can be resized and a popup shows in the top layer, like a tooltip with an arrow, a `<Popover defaultOpen>` or a select content with `keepMounted`.
