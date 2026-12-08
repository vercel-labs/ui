import { render } from "@solidjs/web"
import { Input, InputGroup } from "@ui-sdk/solid/input"
import { createSignal } from "solid-js"

function Fixture() {
  const [value, setValue] = createSignal("")
  return (
    <div class="fixture">
      <button>Before</button>
      <InputGroup>
        {(state) => (
          <Input
            aria-label="Name"
            value={value()}
            onValueChange={setValue}
            class={state.filled ? "filled" : "empty"}
          />
        )}
      </InputGroup>
      <output>{value()}</output>
    </div>
  )
}

function mount(root: HTMLElement) {
  render(() => <Fixture />, root)
}

export { Fixture, mount }
