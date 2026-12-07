// A move to an item that isn't rendered yet, like a virtualized row, waits only
// while the person stays put. An item removed with focus, like a row scrolled
// out, drops focus to the body without leaving, so only a press or focus does.
import { isBrowser } from "../platform/env"

/** Calls `leave` once the person goes elsewhere, with what took focus, if anything. Returns its cleanup. */
function watchMoveWait(
  from: Element | null,
  leave: (target: EventTarget | null) => void
) {
  if (!isBrowser) {
    return () => {}
  }
  const doc = from?.ownerDocument ?? document
  let watching = true
  const stop = () => {
    watching = false
    doc.removeEventListener("focusin", focusIn, true)
    doc.removeEventListener("focusout", focusOut, true)
    doc.removeEventListener("pointerdown", pointerDown, true)
  }
  const left = (target: EventTarget | null) => {
    if (watching) {
      stop()
      leave(target)
    }
  }
  const focusIn = (event: FocusEvent) => left(event.target)
  const pointerDown = () => left(null)
  const focusOut = (event: FocusEvent) => {
    if (from && event.target === from && !event.relatedTarget) {
      queueMicrotask(() => {
        if (from.isConnected && doc.activeElement !== from) {
          left(null)
        }
      })
    }
  }
  doc.addEventListener("focusin", focusIn, true)
  doc.addEventListener("focusout", focusOut, true)
  doc.addEventListener("pointerdown", pointerDown, true)
  return stop
}

export { watchMoveWait }
