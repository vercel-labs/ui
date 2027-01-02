import { allowSolidDiagnostic, expect, test } from "../fixtures"

// A part made under a pending <Loading> binds once the boundary reveals it,
// whether Solid made it detached in the page's document or in its template's.
for (const name of ["alone", "beside", "wrapped"]) {
  test(`a resizable ${name} resizes once its loading reveals it`, async ({
    page,
    open,
  }) => {
    allowSolidDiagnostic(
      "FALLBACK_FLASH",
      "Load is pressed right after the page mounts"
    )
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await open("solid-loading")
    await page.getByRole("button", { name: "Load" }).click()
    const handle = page.getByRole("separator", { name: `Resize ${name}` })
    await expect(handle).toHaveAttribute("aria-valuenow", "50")
    await handle.focus()
    await page.keyboard.press("ArrowRight")
    await expect(handle).not.toHaveAttribute("aria-valuenow", "50")
    expect(errors).toEqual([])
  })
}
