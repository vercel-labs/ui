---
"@ui-sdk/core": minor
---

An agent's `press` with no arguments no longer presses a component named only by text from its row, like a link beside a row's one button. The step fails and gives the component's ref. A press that names the button too, like `{ ref: "Jane Doe", action: "press", args: ["Remove"] }`, works as before.
