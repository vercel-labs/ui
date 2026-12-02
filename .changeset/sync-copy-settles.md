---
"@ui-sdk/core": patch
---

Stop a controlled option that `sync` copies from looping until the stack overflows, when a store listener reads it and writes state.
