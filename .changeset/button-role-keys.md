---
"@ui-sdk/core": patch
---

Press a part with a `press` and the `button` role, or no role and an element with `role="button"`, on Enter and Space when it renders as something other than a native button, like a `<div>` or an SVG `<g>`. Popup and Date Picker triggers rendered that way now press on Space as it comes up, like a native button, and every trigger that a press opens or toggles gets `role="button"` and a tab stop when it renders as something other than a native button or a link. A popup's link trigger stays a link. Your own Enter handler on such a part, if it doesn't call `preventDefault()`, now runs alongside the part's press, so the press happens once more.
