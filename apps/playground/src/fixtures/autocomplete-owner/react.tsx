import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@ui-sdk/react/autocomplete"
import * as React from "react"
import { createRoot } from "react-dom/client"

const fruits = ["Apple", "Banana", "Cherry"]

function Fixture() {
  const [text, setText] = React.useState("")
  const [basket, setBasket] = React.useState<string[]>([])
  return (
    <div className="fixture">
      <button>Before</button>
      <output>{basket.join(", ")}</output>
      <Autocomplete
        value={text}
        onValueChange={(next, details) => {
          if (details.reason === "item-press") {
            setBasket([...basket, next])
            setText("")
          } else {
            setText(next)
          }
        }}
      >
        <AutocompleteInput aria-label="Add fruit" />
        <AutocompleteContent className="popup list-popup">
          <AutocompleteList>
            {fruits.map((fruit) => (
              <AutocompleteItem key={fruit} className="item" value={fruit}>
                {fruit}
              </AutocompleteItem>
            ))}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
    </div>
  )
}

function mount(root: HTMLElement) {
  createRoot(root).render(
    <React.StrictMode>
      <Fixture />
    </React.StrictMode>
  )
}

export { Fixture, mount }
