<script lang="ts">
  import {
    Autocomplete,
    AutocompleteContent,
    AutocompleteInput,
    AutocompleteItem,
    AutocompleteList,
  } from "@ui-sdk/svelte/autocomplete"

  const fruits = ["Apple", "Banana", "Cherry"]
  let text = $state("")
  let basket = $state<string[]>([])
  let picked = false
</script>

<div class="fixture">
  <button>Before</button>
  <output>{basket.join(", ")}</output>
  <Autocomplete
    bind:value={() => text, (next) => (text = picked ? "" : next)}
    onValueChange={(next, details) => {
      picked = details.reason === "item-press"
      if (picked) {
        basket = [...basket, next]
      }
    }}
  >
    <AutocompleteInput aria-label="Add fruit" />
    <AutocompleteContent class="popup list-popup">
      <AutocompleteList>
        {#each fruits as fruit (fruit)}
          <AutocompleteItem class="item" value={fruit}>
            {fruit}
          </AutocompleteItem>
        {/each}
      </AutocompleteList>
    </AutocompleteContent>
  </Autocomplete>
</div>
