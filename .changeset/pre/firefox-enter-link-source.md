---
"@ui-sdk/core": patch
---

Enter on a link reports `source: "keyboard"` even when the browser gives its click a click count, as Firefox does. Before, that click took the last pointer's source.
