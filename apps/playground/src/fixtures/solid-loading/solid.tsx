import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
} from "@ui-sdk/solid/resizable"
import { render } from "@solidjs/web"
import { createMemo, Loading } from "solid-js"

// Resizable groups under a <Loading>: one alone, which never waits, one beside
// text that loads when "Load" is pressed, and one beside it inside an element
// of the same JSX.

let load = () => {}
const loaded = new Promise<string>((resolve) => {
  load = () => resolve("Loaded")
})

function Panels(props: { name: string }) {
  return (
    <Resizable style={{ width: "400px", height: "50px" }}>
      <ResizablePanel aria-label={`${props.name} start`} role="group">
        Start
      </ResizablePanel>
      <ResizableHandle
        aria-label={`Resize ${props.name}`}
        style={{ width: "4px" }}
      />
      <ResizablePanel aria-label={`${props.name} end`} role="group">
        End
      </ResizablePanel>
    </Resizable>
  )
}

function Beside() {
  const text = createMemo(() => loaded)
  return (
    <>
      <p>{text()}</p>
      <Panels name="beside" />
    </>
  )
}

function Wrapped() {
  const text = createMemo(() => loaded)
  return (
    <main>
      <p>{text()}</p>
      <Panels name="wrapped" />
    </main>
  )
}

function Fixture() {
  return (
    <div class="fixture">
      <button>Before</button>
      <button onClick={() => load()}>Load</button>
      <Loading fallback="Loading">
        <Panels name="alone" />
      </Loading>
      <Loading fallback="Loading">
        <Beside />
      </Loading>
      <Loading fallback="Loading">
        <Wrapped />
      </Loading>
    </div>
  )
}

function mount(root: HTMLElement) {
  render(() => <Fixture />, root)
}

export { mount }
