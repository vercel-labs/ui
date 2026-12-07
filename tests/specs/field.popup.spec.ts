import { expect, test } from "../fixtures"
import { fieldPopupFixture as f } from "../fixtures/field"

// A Field around a popup's trigger doesn't reach into the popup, so an input
// there keeps its own name. A combobox's own input stays the Field's control,
// also while a sheet holds it in its header.

test("a command's input in a popover keeps its own name in a field", async ({
  page,
  open,
}) => {
  await open("field-popup")
  await page.getByRole("button", { name: f.assignee.trigger }).click()
  const search = page.getByRole("combobox", { name: f.assignee.search })
  await expect(search).toBeVisible()
  await expect(search).not.toHaveAccessibleDescription(
    new RegExp(f.assignee.description)
  )
  await expect(
    page.getByRole("combobox", { name: f.assignee.label })
  ).toHaveCount(0)
})

test("a combobox's input is the field's control", async ({ page, open }) => {
  await open("field-popup")
  await expect(
    page.getByRole("combobox", { name: f.project.label })
  ).toHaveAccessibleDescription(new RegExp(f.project.description))
})

test("a combobox's input stays the field's control while a sheet holds it in its header", async ({
  page,
  open,
}) => {
  await open("field-popup", { presentation: "sheet" })
  await page.getByRole("combobox", { name: f.project.label }).press("ArrowDown")
  const input = page
    .locator('[data-slot="combobox-header"]')
    .getByRole("combobox", { name: f.project.label })
  await expect(input).toBeVisible()
  await expect(input).toHaveAccessibleDescription(
    new RegExp(f.project.description)
  )
})
