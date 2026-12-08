<script lang="ts">
  import { Input, InputGroup } from "@ui-sdk/svelte/input"

  let value = $state("")
</script>

<div class="fixture">
  <button>Before</button>
  <InputGroup>
    {#snippet children(state)}
      <Input
        aria-label="Name"
        {value}
        onValueChange={(next) => (value = next)}
        class={state.filled ? "filled" : "empty"}
      />
    {/snippet}
  </InputGroup>
  <output>{value}</output>
</div>
