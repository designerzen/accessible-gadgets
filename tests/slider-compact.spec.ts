import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { wcagTags } from './a11y';

test('compact faders have vertical geometry, keyboard control, and upward pointer values', async ({ page }) => {
  await page.goto('/components/slider/compact/');
  const slider = page.locator('ag-slider').first();
  const range = slider.getByRole('slider');
  await expect(range).toHaveAttribute('aria-orientation', 'vertical');
  await expect(range).toHaveAccessibleName('Harmonies');
  await expect(slider.locator('output')).toHaveText('25%');
  const control = await slider.locator('ui-slider-control').boundingBox();
  const minus = await slider.locator('[data-step="minus"]').boundingBox();
  const plus = await slider.locator('[data-step="plus"]').boundingBox();
  const label = await slider.locator('label').boundingBox();
  const output = await slider.locator('output').boundingBox();
  expect(control!.height).toBeGreaterThan(control!.width);
  expect(minus!.y).toBeGreaterThanOrEqual(control!.y + control!.height);
  expect(minus!.y).toEqual(plus!.y);
  expect(label!.y).toBeGreaterThanOrEqual(minus!.y + minus!.height);
  expect(output!.y).toBeGreaterThanOrEqual(label!.y + label!.height);
  expect(minus!.width).toBeGreaterThanOrEqual(44);
  expect(minus!.height).toBeGreaterThanOrEqual(44);

  await range.focus();
  await page.keyboard.press('ArrowUp');
  await expect(slider.locator('output')).toHaveText('26%');
  await page.keyboard.press('Home');
  await expect(slider.locator('output')).toHaveText('0%');
  await page.keyboard.press('End');
  await expect(slider.locator('output')).toHaveText('100%');
  const rail = await slider.locator('ui-slider-track').boundingBox();
  await page.mouse.click(rail!.x + rail!.width / 2, rail!.y + rail!.height * .75);
  await expect(slider.locator('output')).toHaveText('25%');
  await page.mouse.move(rail!.x + rail!.width / 2, rail!.y + rail!.height * .75);
  await page.mouse.down();
  await page.mouse.move(rail!.x + rail!.width / 2, rail!.y + rail!.height * .25, { steps: 8 });
  await page.mouse.up();
  await expect(slider.locator('output')).toHaveText('75%');
  await slider.getByRole('button', { name: 'Increase harmonies' }).click();
  await expect(slider.locator('output')).toHaveText('76%');
  expect(await page.locator('form.fader-bank').evaluate(form => new FormData(form as HTMLFormElement).get('harmonies'))).toBe('76');
  await page.locator('form.fader-bank').evaluate(form => (form as HTMLFormElement).reset());
  await expect(slider.locator('output')).toHaveText('25%');

  await slider.evaluate(el => el.setAttribute('orientation', 'horizontal'));
  await expect(range).toHaveAttribute('aria-orientation', 'horizontal');
  await expect(slider.locator('output')).toHaveText('25%');
  const horizontal = await slider.locator('ui-slider-track').boundingBox();
  expect(horizontal!.width).toBeGreaterThan(horizontal!.height);
});

test('compact mixer passes accessibility checks, reflows, and keeps a visible forced-colors handle', async ({ page }, testInfo) => {
  await page.goto('/components/slider/compact/');
  const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('compact-mixer.png'), fullPage: true });
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.emulateMedia({ forcedColors: 'active' });
  const thumb = page.locator('ag-slider').first().locator('ui-slider-thumb');
  await expect(thumb).toBeVisible();
  expect(await thumb.evaluate(el => parseFloat(getComputedStyle(el, '::before').borderTopWidth))).toBeGreaterThan(0);
});
