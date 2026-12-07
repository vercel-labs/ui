---
"@ui-sdk/core": patch
---

`web.css` focus outlines reach 3:1 against the page in light and dark. A highlighted item in a menu, select, combobox, autocomplete, listbox or command list now gets an outline beside its faint fill when it's reached from the keyboard (pointer hover keeps the fill alone in menus, selects, comboboxes and autocompletes; command, trigger menu and virtual-focus listbox items have no pointer signal, so they show it on hover too). Select All and Create options get the item styles, and the current navigation menu link and a calendar range's middle days get a mark of their own.
