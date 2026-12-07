import { css } from "../../foundation/kernel/inline-style"

// Right to left, an edge-aligned thumb moves back the other way. layer.css
// carries the same rule for markup before it hydrates.
const edgeRule =
  '@layer ui-sdk{:where([data-slot="slider-thumb"]:dir(rtl)){--slider-thumb-sign:1}}'

// Invisible, but the size of the thumb, so a screen reader's focus ring
// matches it. layer.css carries it too, for markup a strict policy strips.
const rangeInputStyle = css({
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  margin: 0,
  padding: 0,
  border: 0,
  opacity: 0,
  overflow: "hidden",
  "clip-path": "inset(50%)",
  "white-space": "nowrap",
})
// A thumb placed by its inline style holds its input. Without that style the
// thumb still does, so the input can't reach past the slider for presses.
const rangeInputRule = `@layer ui-sdk{:where([data-slot="slider-thumb"]){position:relative}:where([data-slot="slider-thumb-input"]){${rangeInputStyle}}}`

export { edgeRule, rangeInputRule, rangeInputStyle }
