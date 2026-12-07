---
"@ui-sdk/core": patch
---

Keep a roving group's move to an item that renders later, like a virtualized row, until it renders, and add `reveal` to `createRovingFocus` to scroll it in. Roving and grid focus give such a move up once focus lands elsewhere or a key or the page is pressed.
