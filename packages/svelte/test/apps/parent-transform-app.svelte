<script lang="ts">
  import type { TokenInputValue } from "@ui-sdk/core/token-input"
  import { Input, TokenInput, TokenInputEditor } from "../../src"

  let code = $state("")
  let invite = $state<TokenInputValue>([])

  const tokenize = (next: TokenInputValue) => {
    const last = next.at(-1)
    invite =
      typeof last === "string" && last.endsWith(",")
        ? [
            ...next.slice(0, -1),
            {
              type: "email",
              value: last.slice(0, -1),
              label: last.slice(0, -1),
            },
          ]
        : next
  }
</script>

<Input
  aria-label="Code"
  value={code}
  onValueChange={(next) => (code = next.toUpperCase())}
/>
<TokenInput value={invite} onValueChange={tokenize}>
  <TokenInputEditor aria-label="Invite" />
</TokenInput>
