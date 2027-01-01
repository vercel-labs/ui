import { expect, test } from "../fixtures"

// A controlled field whose owner takes each pick into a basket and keeps the field empty.

for (const { when, typed } of [
  { when: "with nothing typed", typed: "" },
  { when: "after typing", typed: "b" },
]) {
  test(`every suggestion shows again after a pick the owner emptied, ${when}`, async ({
    page,
    open,
  }) => {
    await open("autocomplete-owner")
    const input = page.getByRole("combobox", { name: "Add fruit" })
    await input.focus()
    await input.pressSequentially(typed)
    await input.press("ArrowDown")
    await page.getByRole("option", { name: "Banana" }).click()
    await expect(page.locator("output")).toHaveText("Banana")
    await expect(input).toHaveValue("")
    await input.press("ArrowDown")
    await expect(page.getByRole("option")).toHaveText([
      "Apple",
      "Banana",
      "Cherry",
    ])
  })
}
