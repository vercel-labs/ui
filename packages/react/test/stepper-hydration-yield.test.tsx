// @vitest-environment jsdom
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, test, vi } from "vitest"
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperTitle,
  StepperTrigger,
} from "../src/stepper"

Element.prototype.getAnimations ??= () => []

// Longer than React's 5ms time slice, so the transition yields here.
function Slow() {
  const until = performance.now() + 10
  while (performance.now() < until) {}
  return null
}

test.each([undefined, "address", "shipping"])(
  "hydrates when React yields between steps, defaultValue %s",
  async (defaultValue) => {
    const { promise, resolve } = Promise.withResolvers<void>()
    function App() {
      React.useEffect(resolve, [])
      return (
        <Stepper aria-label="Checkout" defaultValue={defaultValue}>
          <StepperList>
            {["address", "shipping", "payment"].map((value) => (
              <StepperItem key={value} value={value}>
                <StepperTrigger>
                  <StepperIndicator />
                </StepperTrigger>
                <Slow />
                <StepperTitle>{value}</StepperTitle>
              </StepperItem>
            ))}
          </StepperList>
        </Stepper>
      )
    }
    const container = document.body.appendChild(document.createElement("div"))
    container.innerHTML = renderToString(<App />)
    const errors = vi.spyOn(console, "error").mockImplementation(() => {})
    React.startTransition(() => {
      hydrateRoot(container, <App />)
    })
    await promise
    expect(errors.mock.calls).toEqual([])
  }
)
