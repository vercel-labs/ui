import { carousel, type CarouselApi } from "@ui-sdk/core/carousel"
import { createParts, wrappedButton } from "./define-element"

// Wrappers have no role, so the tablist still sees its tabs as direct children.
const wrapper = { display: "contents" as const, target: wrappedButton }

// Previous, Next, the indicators and the play toggle wrap your own <button>,
// so native button behavior stays. Indicators past the page count hide
// themselves, and the controls work anywhere with `for="<carousel id>"`.
function defineCarouselElements() {
  createParts(carousel, {
    root: {
      tag: "ui-carousel",
      display: "block",
      defaults: { drag: true },
      // `page` and `playing` are live: setting the property or the attribute
      // pages or rotates, like a controller, and fires the change event.
      state: {
        page: {
          get: (api: CarouselApi) => api.getPage(),
          set: (api: CarouselApi, page: number) => api.setPage(Number(page)),
        },
        playing: {
          get: (api: CarouselApi) => api.isPlaying(),
          set: (api: CarouselApi, playing: boolean) =>
            api.setPlaying(!!playing),
        },
      },
      api: [
        "getPage",
        "getPageCount",
        "setPage",
        "next",
        "previous",
        "canNext",
        "canPrevious",
        "getProgress",
        "isPlaying",
        "setPlaying",
        "play",
        "pause",
      ],
    },
    viewport: { tag: "ui-carousel-viewport", display: "block" },
    content: { tag: "ui-carousel-content", display: "block" },
    item: { tag: "ui-carousel-item", display: "block" },
    previous: { tag: "ui-carousel-previous", ...wrapper },
    next: { tag: "ui-carousel-next", ...wrapper },
    "play-toggle": { tag: "ui-carousel-play-toggle", ...wrapper },
    "indicator-group": { tag: "ui-carousel-indicator-group", display: "block" },
    indicator: {
      tag: "ui-carousel-indicator",
      ...wrapper,
      render: (el) => el.setAttribute("role", "none"),
    },
  })
}

export { defineCarouselElements }
