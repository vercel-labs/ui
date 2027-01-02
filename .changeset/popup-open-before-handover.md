---
"@ui-sdk/core": patch
---

A popup whose content binds before the root hands over `open`, like a Solid dialog that opens in the same update that mounts another part, is shown once. It no longer shows again from inside its first show, which overflowed the stack for a dialog.
