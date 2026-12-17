---
"@ui-sdk/core": patch
---

`checkPattern(root, "combobox")` now passes on a list that's always open, like Command's. A list that shows before the check and isn't a popover skips the open and close keys.
