<script setup lang="ts">
import { Input, InputGroup } from "@ui-sdk/vue/input"
import { ref } from "vue"

const value = ref("")
</script>

<template>
  <div class="fixture">
    <button>Before</button>
    <InputGroup v-slot="{ state }">
      <Input
        aria-label="Name"
        :value="value"
        :class="state.filled ? 'filled' : 'empty'"
        @value-change="value = $event"
      />
    </InputGroup>
    <output>{{ value }}</output>
  </div>
</template>
