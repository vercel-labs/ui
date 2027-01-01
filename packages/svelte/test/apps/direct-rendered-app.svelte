<script lang="ts">
  import { definePrimitive, direct } from "@ui-sdk/core"
  import { createParts } from "../../src/primitive"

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

  const parts = createParts(like, { root: "div", button: "button" })
  let label = $state("Likes")

  export function translate() {
    label = "Me gusta"
  }
</script>

<parts.Root><parts.Button {label}>+</parts.Button></parts.Root>
