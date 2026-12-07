---
"@ui-sdk/core": patch
---

A part's first render takes off a state attribute from server HTML that it doesn't render, like `data-checked` on a segmented control item that a value set as the control upgrades unchecks, so an element never carries two states of one set.
