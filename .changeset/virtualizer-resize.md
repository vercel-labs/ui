---
"@ui-sdk/core": patch
---

`createVirtualizer` records a row's new size in the animation frame after its `ResizeObserver` reports it, instead of inside the observer's callback, so WebKit no longer reports a ResizeObserver loop when a measured list filters, opens or closes.
