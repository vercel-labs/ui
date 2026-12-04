---
"@ui-sdk/core": patch
---

Android's back gesture closes an open Select, Menu, Popover, Combobox, Autocomplete or Date Picker, as a popover or a sheet, with the reason `back`, as their docs say. Before, Back left the page with the popup still open. With `dismissible` false, the popup stays open and `onDismissAttempt` hears `back`. When popups are nested, like a submenu over its menu, Back closes only the top one, even when the browser asks the ones beneath to close at the same time.
