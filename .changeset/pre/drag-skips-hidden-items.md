---
"@ui-sdk/core": patch
---

`createReorder` and `createTransfer` pass over items and lists that aren't shown, like ones with `hidden` or `display: none`, so drags and arrow keys no longer count a hidden item as a place or put a card in a hidden list.
