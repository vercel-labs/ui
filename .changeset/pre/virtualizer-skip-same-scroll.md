---
"@ui-sdk/core": patch
---

A virtualized list no longer writes the scroll position it already has when a row above the view measures at its estimate, which in WebKit ended a Home, End or wheel scroll partway.
