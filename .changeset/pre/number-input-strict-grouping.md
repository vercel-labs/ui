---
"@ui-sdk/core": patch
---

Number Input and `parseNumber` refuse a group separator where the locale doesn't group digits, so "12,5" in English no longer becomes 125, and a focused Number Input shows its value without group separators so any digit can be typed or deleted.
