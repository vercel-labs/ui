// Attributes every component writes the same way: the state of a part that
// opens or checks, and a value inside an id.

/**
 * `data-open` or `data-closed`, never both. Every part that opens writes these.
 * @stable
 */
function openAttrs(open: boolean) {
  return {
    "data-open": open ? "" : undefined,
    "data-closed": open ? undefined : "",
  }
}

/**
 * `data-checked`, `data-unchecked` or `data-indeterminate`. Every part with a
 * checked state writes these.
 * @stable
 */
function checkedAttrs(checked: boolean | "indeterminate") {
  return {
    "data-checked": checked === true ? "" : undefined,
    "data-unchecked": checked === false ? "" : undefined,
    "data-indeterminate": checked === "indeterminate" ? "" : undefined,
  }
}

// An element is in only one state of each set, so writing one takes the
// others off, like server HTML's `data-checked` on an item that renders unchecked.
const stateSets = [
  ["data-open", "data-closed"],
  ["data-checked", "data-unchecked", "data-indeterminate"],
]

const unsafeIdPart = /[\s%]/

/**
 * A value made safe inside an id, like `${id}-item-${idPart(value)}`. Values
 * may hold spaces or `%`, which would break an `aria-controls` or
 * `aria-labelledby` reference.
 * @stable
 */
function idPart(value: string) {
  return unsafeIdPart.test(value)
    ? value.replace(/[\s%]/g, encodeURIComponent)
    : value
}

export { checkedAttrs, idPart, openAttrs, stateSets }
