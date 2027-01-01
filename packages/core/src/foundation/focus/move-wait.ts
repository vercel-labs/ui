// A move to an item that isn't rendered yet, like a virtualized row, waits only
// while the person stays put. An item removed with focus, like a row scrolled
// out, drops focus to the body without leaving, so a key, press or focus does.
import { isBrowser } from "../platform/env"

/** Calls `leave` once the person presses a key or the page, or focus goes elsewhere, with what took focus. A key pressed where `stays` holds, like on one of the group's own items, doesn't end the wait. Returns its cleanup. */
function watchMoveWait(
  from: Element | null,
  leave: (target: EventTarget | null) => void,
  stays?: (target: EventTarget | null) => boolean
) {
  if (!isBrowser) {
    return () => {}
  }
  const doc = from?.ownerDocument ?? document
  let watching = true
  // The render a move starts can blur the element focus left and keep it in
  // the page, like a day shown again outside the next month, so a blur only
  // counts once that render is done.
  let rendered = false
  const timer = setTimeout(() => {
    rendered = true
  })
  const stop = () => {
    watching = false
    clearTimeout(timer)
    doc.removeEventListener("focusin", focusIn, true)
    doc.removeEventListener("focusout", focusOut, true)
    doc.removeEventListener("pointerdown", pressed, true)
    doc.removeEventListener("keydown", keyPressed, true)
  }
  const left = (target: EventTarget | null) => {
    if (watching) {
      stop()
      leave(target)
    }
  }
  const focusIn = (event: FocusEvent) => left(event.target)
  const pressed = () => left(null)
  const keyPressed = (event: KeyboardEvent) => {
    if (!stays?.(event.target)) {
      left(null)
    }
  }
  const focusOut = (event: FocusEvent) => {
    if (rendered && from && event.target === from && !event.relatedTarget) {
      queueMicrotask(() => {
        if (from.isConnected && doc.activeElement !== from) {
          left(null)
        }
      })
    }
  }
  doc.addEventListener("focusin", focusIn, true)
  doc.addEventListener("focusout", focusOut, true)
  doc.addEventListener("pointerdown", pressed, true)
  doc.addEventListener("keydown", keyPressed, true)
  return stop
}

export { watchMoveWait }
