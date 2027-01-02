---
"@ui-sdk/core": patch
---

Token Input's `insert` with `resolve` no longer throws, and its token settles, after the value got shorter, like when the owner empties it after a send or a token is removed.
