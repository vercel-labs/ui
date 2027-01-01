// @vitest-environment jsdom
import { definePrimitive, direct } from "@ui-sdk/core"
import { afterEach, expect, test } from "vitest"
import { createApp, defineComponent, h, nextTick, ref, type App } from "vue"
import { createParts } from "../src/primitive"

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
const { Root, Button } = createParts(like, { root: "div", button: "button" })

let app: App | undefined
afterEach(() => {
  app?.unmount()
  document.body.replaceChildren()
})

test("a direct name follows state after a new prop renders it", async () => {
  const label = ref("Likes")
  const element = document.body.appendChild(document.createElement("div"))
  app = createApp(
    defineComponent({
      setup: () => () =>
        h(Root, null, () => h(Button, { label: label.value }, () => "+")),
    })
  )
  app.mount(element)
  const add = element.querySelector("button")!
  add.click()
  await nextTick()
  label.value = "Me gusta"
  await nextTick()
  expect(add.getAttribute("aria-label")).toBe("Me gusta, 1")
  add.click()
  add.click()
  await nextTick()
  expect(add.getAttribute("aria-label")).toBe("Me gusta, 3")
})
