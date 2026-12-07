---
"@ui-sdk/core": patch
---

A `<meta property="csp-nonce">` written after the first ui-sdk style, like by a provider that mounts late, now gives its nonce to the styles written after it.
