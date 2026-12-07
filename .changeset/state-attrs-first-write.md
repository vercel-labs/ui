---
"@ui-sdk/core": patch
---

A part's first render takes off a `data-*` attribute from server HTML that it renders as off, like `data-checked` on a segmented control item or rating star that a value set as the control upgrades unchecks, so stale state never stays beside the part's own. One that another part on the same element wrote stays.
