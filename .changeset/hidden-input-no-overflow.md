---
"@ui-sdk/core": patch
---

The hidden form input of a Select, Combobox, Listbox, Checkbox, Checkbox group, Radio group, Switch, File input or Token input, and Token input's hidden token labels, sit at the start of their containing block, so they no longer lengthen a scroller around an unpositioned scroll area they're in. An invalid submit still scrolls to the control, which takes the input's focus.
