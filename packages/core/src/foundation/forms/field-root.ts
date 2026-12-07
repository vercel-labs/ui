// A field's root can keep a slot of its own, like an element it takes with
// `as-child`, so a bound root counts as a field whatever its slot says.
const roots = new WeakSet<Element>()

// Elements a field around them doesn't reach into, like a combobox's popup,
// whose search input isn't the field's control. Counted, since a custom
// element holds one both while it's in the page and while it's shown.
const closed = new WeakMap<Element, number>()

const finders = new WeakMap<Element, () => void>()

function holdRoot(el: HTMLElement) {
  roots.add(el)
  return () => roots.delete(el)
}

function fieldOf(el: Element) {
  const slotted = el.closest('[data-slot="field"]')
  for (
    let node: Element | null = el;
    node && node !== slotted;
    node = node.parentElement
  ) {
    if (roots.has(node)) {
      return node
    }
    if (closed.has(node)) {
      return null
    }
  }
  return slotted
}

// The field around `el` may have taken a control inside it before it closed.
// A microtask later, since Vue binds before the element is in the page.
function refind(el: HTMLElement) {
  queueMicrotask(() => {
    const root = el.parentElement && fieldOf(el.parentElement)
    if (root) {
      finders.get(root)?.()
    }
  })
}

/** Keeps the fields around `el` from reaching the controls inside it. */
function closeToFields(el: HTMLElement) {
  closed.set(el, (closed.get(el) ?? 0) + 1)
  refind(el)
  let done = false
  return () => {
    if (done) {
      return
    }
    done = true
    const count = (closed.get(el) ?? 1) - 1
    if (count > 0) {
      closed.set(el, count)
    } else {
      closed.delete(el)
    }
    refind(el)
  }
}

/** Runs `find` when an element inside the field `root` closes to it or opens again. */
function onFieldClosed(root: HTMLElement, find: () => void) {
  finders.set(root, find)
  return () => {
    if (finders.get(root) === find) {
      finders.delete(root)
    }
  }
}

export { closeToFields, fieldOf, holdRoot, onFieldClosed }
