---
"@ui-sdk/core": patch
---

Escape in an open Combobox's or Autocomplete's input, or on Combobox's trigger, closes the list before the page around it hears the key, so it reaches ancestors already handled and an ancestor that stops it no longer keeps the list open.
