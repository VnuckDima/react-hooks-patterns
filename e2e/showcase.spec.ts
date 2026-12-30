import { test, expect } from "@playwright/test";

test.describe("Showcase page", () => {
  test("navigates tabs with keyboard and mouse", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Component kit showcase" })).toBeVisible();

    const overviewTab = page.getByRole("tab", { name: "Overview" });
    const accessibilityTab = page.getByRole("tab", { name: "Accessibility" });
    const hooksTab = page.getByRole("tab", { name: "Hooks" });

    await expect(overviewTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name: "Overview" })).toContainText(
      "compound components",
    );

    await accessibilityTab.click();
    await expect(accessibilityTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name: "Accessibility" })).toContainText(
      "keyboard-operable",
    );

    await accessibilityTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(hooksTab).toBeFocused();
    await expect(hooksTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name: "Hooks" })).toContainText("useOnClickOutside");

    await page.keyboard.press("Home");
    await expect(overviewTab).toBeFocused();
    await expect(overviewTab).toHaveAttribute("aria-selected", "true");
  });

  test("opens and closes modal with focus trap and escape", async ({ page }) => {
    await page.goto("/");

    const trigger = page.getByRole("button", { name: "Open modal" });
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Keyboard-friendly modal" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Close dialog" })).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Example input")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Confirm" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Close dialog" })).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(page.getByRole("button", { name: "Confirm" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
  });

  test("supports combobox keyboard navigation and selection", async ({ page }) => {
    await page.goto("/");

    const input = page.getByRole("combobox", { name: "Choose a city" });
    await input.click();
    await input.fill("wa");

    await expect(page.getByRole("option", { name: /Warsaw/ })).toBeVisible();

    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");

    await expect(input).toHaveValue("Warsaw");
    await expect(page.locator(".combobox-value")).toContainText("warsaw");

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(input).toHaveValue("");
    await expect(page.locator(".combobox-value")).toContainText("none");

    await page.getByRole("button", { name: "Focus input" }).click();
    await expect(input).toBeFocused();
  });

  test("filters list responsively", async ({ page }) => {
    await page.goto("/");

    const search = page.getByLabel("Filter items");
    await search.fill("Testing example 3");
    await expect(
      page.getByRole("heading", { name: "Testing example 3", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Hooks example 1", exact: true })).toHaveCount(
      0,
    );

    await search.fill("");
    await page.getByLabel("Category").selectOption("Hooks");
    await expect(page.getByRole("heading", { name: "Hooks example 1", exact: true })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Patterns example 2", exact: true }),
    ).toHaveCount(0);
  });
});
