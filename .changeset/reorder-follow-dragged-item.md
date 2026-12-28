---
"@ui-sdk/core": patch
---

A `createReorder` drag finds its place from the dragged item rather than the pointer. It moves past another item once its leading edge passes that item's middle, so it takes the same distance either way wherever it was grabbed, and a handle at an item's edge works like one in its middle.
