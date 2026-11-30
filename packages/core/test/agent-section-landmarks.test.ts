// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { button } from "../src/components/button/button"
import { bind } from "../src/foundation/kernel/part"
import { createAgent } from "../src/page/agent/agent"

let cleanups: (() => void)[] = []

afterEach(() => {
  cleanups.forEach((cleanup) => cleanup())
  cleanups = []
  document.body.innerHTML = ""
})

const regions: [string, (name: string) => HTMLElement][] = [
  [
    "a labelled section",
    (name) => {
      const section = document.createElement("section")
      section.setAttribute("aria-label", name)
      return section
    },
  ],
  [
    "a fieldset with a legend",
    (name) => {
      const fieldset = document.createElement("fieldset")
      fieldset.appendChild(document.createElement("legend")).textContent = name
      return fieldset
    },
  ],
]

test.each(regions)(
  "%s tells two buttons of one name apart",
  async (_, wrap) => {
    const pressed: string[] = []
    for (const name of ["Draft", "Account"]) {
      const region = document.body.appendChild(wrap(name))
      const el = region.appendChild(document.createElement("button"))
      el.textContent = "Delete"
      el.addEventListener("click", () => pressed.push(name))
      const instance = button({ id: `delete-${name}` })
      cleanups.push(bind(instance.part("root"), el), () => instance.destroy())
    }
    const agent = createAgent()
    expect(
      agent
        .snapshot()
        .filter((entry) => entry.label === "Delete")
        .map((entry) => entry.section)
    ).toEqual(["Draft", "Account"])
    const outcome = await agent.act({
      steps: [{ ref: "Account > Delete", action: "press" }],
    })
    expect(outcome.error).toBeUndefined()
    expect(pressed).toEqual(["Account"])
  }
)

test.each(["data-agent-hidden", "data-agent-secret"])(
  "a legend inside %s names no section",
  (mark) => {
    const fieldset = document.body.appendChild(
      document.createElement("fieldset")
    )
    const legend = fieldset.appendChild(document.createElement("legend"))
    legend.setAttribute(mark, "")
    legend.textContent = "Card 4242"
    const el = fieldset.appendChild(document.createElement("button"))
    el.textContent = "Delete"
    const instance = button({ id: "delete" })
    cleanups.push(bind(instance.part("root"), el), () => instance.destroy())
    const [entry] = createAgent()
      .snapshot()
      .filter((each) => each.label === "Delete")
    expect(entry.section).toBeUndefined()
  }
)
