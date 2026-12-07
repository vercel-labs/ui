---
"@ui-sdk/solid": patch
---

A Solid toolbar rendered on the server puts its tab stop on its first item when that item renders through `render`, like a `ToolbarButton` that renders a `SelectTrigger`. Before, the server's HTML gave the stop to a later item until the page hydrated.
