import type { Attrs, Part } from "./primitive-types"

// The part's attributes a framework rendered. It renders `direct` ones too,
// like a name from a new prop, and those are the part's, not the author's.
const rendered = new WeakMap<Part, Attrs>()

function noteRendered(part: Part, attrs: Attrs) {
  rendered.set(part, attrs)
}

function renderedAttrs(part: Part) {
  return rendered.get(part)
}

export { noteRendered, renderedAttrs }
