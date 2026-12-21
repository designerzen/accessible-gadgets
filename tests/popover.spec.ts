import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/components/popover/');
});

test('opens beneath its trigger, focuses inside, and Escape returns focus', async ({ page }) => {
  const trigger = page.getByRole('button', { name: /120 BPM/ });
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  const box = await trigger.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const panel = page.locator('ag-popover ui-popover-content');
  await expect(panel).toBeVisible();
  const panelBox = await panel.boundingBox();
  // Beneath the trigger, or above it when the viewport has no room below; never over it.
  const below = panelBox!.y >= box!.y + box!.height;
  const above = panelBox!.y + panelBox!.height <= box!.y;
  expect(below || above).toBe(true);
  await expect(panel).toHaveAttribute('data-side', below ? 'bottom' : 'top');
  await expect(page.locator('ag-popover [data-feedback]')).toHaveText('Tempo settings open');
  // Sliders inside render at full size.
  const slider = panel.locator('ag-slider').first();
  expect((await slider.boundingBox())!.width).toBeGreaterThan(200);
  expect(await panel.evaluate(element => element.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.locator('ag-popover [data-feedback]')).toHaveText('Tempo settings closed');
});

test('stays open while its controls are used, and closes on an outside press', async ({ page }) => {
  const trigger = page.getByRole('button', { name: /120 BPM/ });
  await trigger.click();
  const panel = page.locator('ag-popover ui-popover-content');
  await panel.getByRole('button', { name: /Increase Tempo/i }).click();
  await expect(panel).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(panel).toBeHidden();
});
