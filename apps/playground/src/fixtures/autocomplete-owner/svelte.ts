import { mount as mountComponent } from "svelte"
import AutocompleteOwnerFixture from "./AutocompleteOwnerFixture.svelte"

function mount(root: HTMLElement) {
  mountComponent(AutocompleteOwnerFixture, { target: root })
}

export { mount }
