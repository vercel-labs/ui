---
"@ui-sdk/core": patch
---

Picking a date in a Date Picker without a `name` now fires `input` and `change` from its text input, so a Field clears its error and form listeners hear the pick.
