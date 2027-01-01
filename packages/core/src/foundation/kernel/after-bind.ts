// A microtask, so a write made as a part binds lands once any hydration around
// it is done, not under the server's attributes. React runs them at the end of
// its commit (`runBindWrites`), so `act()` mounts leave no update behind.
const pending = new Set<() => void>()
let scheduled = false
let partsWaiting = () => false

function schedule() {
  if (!scheduled) {
    scheduled = true
    queueMicrotask(runScheduled)
  }
}

function runScheduled() {
  scheduled = false
  runBindWrites()
}

function afterBind(write: () => void) {
  pending.add(write)
  schedule()
}

function runBindWrites() {
  if (pending.size && partsWaiting()) {
    schedule()
    return
  }
  try {
    for (const write of pending) {
      pending.delete(write)
      write()
    }
  } finally {
    if (pending.size) {
      schedule()
    }
  }
}

// Custom elements bind the parts they register a microtask later. A write that
// ran in between would take a part added there, like a tab, for one that left.
function holdBindWritesWhile(waiting: () => boolean) {
  partsWaiting = waiting
}

export { afterBind, holdBindWritesWhile, runBindWrites }
