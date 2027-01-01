import { afterEach, expect, test } from "vitest"
import {
  afterBind,
  holdBindWritesWhile,
  runBindWrites,
} from "../src/foundation/kernel/after-bind"

let waiting = false
holdBindWritesWhile(() => waiting)

afterEach(() => {
  waiting = false
})

test("a write waits while parts wait to bind", async () => {
  const done: string[] = []
  waiting = true
  afterBind(() => done.push("write"))
  await Promise.resolve()
  expect(done).toEqual([])
  waiting = false
  await Promise.resolve()
  expect(done).toEqual(["write"])
})

test("running the writes at the end of a commit doesn't wait", () => {
  const done: string[] = []
  waiting = true
  afterBind(() => done.push("write"))
  runBindWrites()
  expect(done).toEqual(["write"])
})
