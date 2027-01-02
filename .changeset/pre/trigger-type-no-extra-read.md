---
"@ui-sdk/core": patch
"@ui-sdk/web": patch
---

A trigger's change no longer reads its `type` twice, so opening an accordion item or a select does no extra work.
