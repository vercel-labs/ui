// @vitest-environment jsdom
import { definePrimitive, direct } from "@ui-sdk/core"
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, expect, test } from "vitest"
import { createParts } from "../src/primitive"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

const like = definePrimitive({
  name: "like",
  options: {},
  state: () => ({ count: 0 }),
  api: ({ store }) => ({
    add: () => store.set({ count: store.get().count + 1 }),
  }),
  slots: (slot) => ({
    root: slot({}),
    button: slot<{ label: string }>({
      props: { label: "string" },
      direct: direct(["aria-label"]),
      attrs: (state, { props }) => ({
        "aria-label": `${props.label}, ${state.count}`,
      }),
      press: ({ api }) => api.add(),
    }),
  }),
})
const { Root: Like, Button: LikeButton } = createParts(like, {
  root: "div",
  button: "button",
})

const paged = definePrimitive({
  name: "paged",
  options: { page: "number", onPageChange: "callback" },
  state: (options: {
    page?: number
    onPageChange?: (page: number) => void
  }) => ({
    page: options.page ?? 1,
    notes: 2,
  }),
  sync: (options) => ({ page: options.page ?? 1 }),
  api: ({ store, options }) => {
    let page = store.get().page
    store.subscribe(() => {
      if (store.get().page !== page) {
        page = store.get().page
        store.set({ notes: 0 })
      }
    })
    return {
      next: () => options().onPageChange?.(store.get().page + 1),
    }
  },
  slots: (slot) => ({
    root: slot({}),
    next: slot({
      direct: direct(["aria-label"]),
      attrs: (state) => ({
        "aria-label": `Next page, now ${state.page}, ${state.notes} notes`,
      }),
      press: ({ api }) => api.next(),
    }),
  }),
})
const { Root: Paged, Next } = createParts(paged, {
  root: "div",
  next: "button",
})

let root: Root | undefined

async function render(element: React.ReactNode) {
  const container = document.body.appendChild(document.createElement("div"))
  root = createRoot(container)
  await React.act(async () => root!.render(element))
  return container
}

async function click(el: Element) {
  await React.act(async () => (el as HTMLElement).click())
}

afterEach(async () => {
  await React.act(async () => root?.unmount())
  root = undefined
  document.body.replaceChildren()
})

test("a direct name follows state after a new prop renders it", async () => {
  function View() {
    const [label, setLabel] = React.useState("Likes")
    return (
      <>
        <button onClick={() => setLabel("Me gusta")}>Spanish</button>
        <Like>
          <LikeButton label={label}>+</LikeButton>
        </Like>
      </>
    )
  }
  const view = await render(<View />)
  const [spanish, add] = view.querySelectorAll("button")
  await click(add)
  await click(spanish)
  expect(add.getAttribute("aria-label")).toBe("Me gusta, 1")
  await click(add)
  await click(add)
  expect(add.getAttribute("aria-label")).toBe("Me gusta, 3")
})

test("a direct name follows state after a controlled option renders it", async () => {
  function View() {
    const [page, setPage] = React.useState(1)
    return (
      <Paged page={page} onPageChange={setPage}>
        <Next />
      </Paged>
    )
  }
  const view = await render(<View />)
  const next = view.querySelector("button")!
  await click(next)
  expect(next.getAttribute("aria-label")).toBe("Next page, now 2, 0 notes")
})

test("the author's name for a part with a direct name stays", async () => {
  const view = await render(
    <Like>
      <LikeButton label="Likes" aria-label="Thumbs up">
        +
      </LikeButton>
    </Like>
  )
  const add = view.querySelector("button")!
  await click(add)
  await click(add)
  expect(add.getAttribute("aria-label")).toBe("Thumbs up")
})
