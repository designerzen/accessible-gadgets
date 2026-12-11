import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { componentPages } from '../src/pages';
import { assertEnhancedTargets, wcagTags } from './a11y';

for (const component of componentPages) {
  test(`${component.title} has a linked, accessible live test page`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.url().startsWith('http://127.0.0.1:') && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    await page.goto('./');
    await page.getByRole('navigation', { name: 'Component test pages' }).getByRole('link', { name: component.title, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/components/${component.slug}/$`));
    await page.reload(); // Direct requests must resolve a real page after deployment.
    const rawHtml = await (await page.request.get(page.url())).text();
    expect(rawHtml).toContain('<header');
    expect(rawHtml).toContain('<main');
    expect(rawHtml).toContain('<footer');
    expect(rawHtml).toContain('<label');
    expect(rawHtml).not.toContain('id="app"');
    expect(rawHtml).not.toContain('<!--ag:body-->');
    expect(await page.evaluate(() => document.querySelectorAll('div').length)).toBe(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(component.title);
    await expect(page.locator('.widget-card')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Usage & code' })).toBeVisible();
    await expect(page.locator('.component-docs .code-block')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Things to check' })).toBeVisible();
    const breakdownHeading = page.getByRole('heading', { name: 'Accessibility & inclusion considerations' });
    await expect(breakdownHeading).toBeVisible();
    const layoutOrder = await page.evaluate(() => {
      const card = document.querySelector('.widget-card')!.getBoundingClientRect();
      const docs = document.querySelector('.component-docs')!.getBoundingClientRect();
      const checklist = document.querySelector('.test-checklist')!.getBoundingClientRect();
      const breakdown = document.querySelector('.a11y-breakdown')!.getBoundingClientRect();
      return {
        belowCard: breakdown.top >= card.bottom - 1,
        belowDocs: breakdown.top >= docs.bottom - 1,
        belowChecklist: breakdown.top >= checklist.bottom - 1,
      };
    });
    expect(layoutOrder).toEqual({ belowCard: true, belowDocs: true, belowChecklist: true });
    await assertEnhancedTargets(page);
    const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);

    switch (component.slug) {
      case 'slider':
        await page.getByRole('button', { name: 'Increase audio output intensity' }).click();
        await expect(page.locator('ag-slider output')).toHaveText('51%');
        break;
      case 'dial':
        await page.getByRole('button', { name: 'Increase dimmer level' }).click();
        await expect(page.locator('ag-dial output')).toHaveText('51%');
        await page.getByRole('spinbutton', { name: 'Set dimmer level (%)' }).fill('37');
        await page.getByRole('spinbutton', { name: 'Set dimmer level (%)' }).press('Enter');
        await expect(page.locator('ag-dial output')).toHaveText('37%');
        await expect(page.getByRole('slider', { name: 'Dimmer level', exact: true })).toHaveValue('37');
        break;
      case 'button':
        await page.getByRole('button', { name: 'Save notification settings' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Activated');
        break;
      case 'checkbox':
        await page.getByRole('checkbox').check();
        await expect(page.locator('[data-feedback]')).toHaveText('Selected');
        break;
      case 'switch':
        await page.getByRole('switch').click();
        await expect(page.locator('[data-feedback]')).toHaveText('On');
        break;
      case 'radio':
        await page.getByRole('radio', { name: 'Daily', exact: true }).check();
        await expect(page.locator('[data-feedback]')).toHaveText('Daily selected');
        break;
      case 'select':
        await page.getByRole('combobox', { name: 'Feedback animation pace' }).click();
        await page.getByRole('option', { name: 'Relaxed (slower transitions)' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Relaxed (slower transitions) selected');
        break;
      case 'input':
        await page.getByRole('textbox').fill('Alex');
        await page.getByRole('textbox').press('Tab');
        await expect(page.locator('[data-feedback]')).toHaveText('Value accepted');
        break;
      case 'number': {
        await page.getByRole('button', { name: 'Increase ticket quantity' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Ticket quantity: 4');
        const range = page.getByRole('slider', { name: 'Ticket quantity' });
        await expect(range).toHaveValue('4');
        await range.focus();
        await page.keyboard.press('ArrowRight');
        await expect(page.locator('[data-feedback]')).toHaveText('Ticket quantity: 5');
        await expect(page.getByRole('spinbutton', { name: 'Ticket quantity' })).toHaveValue('5');
        await page.getByRole('button', { name: 'Range slider' }).click();
        await expect(range).toHaveCount(0);
        break;
      }
      case 'textarea':
        await page.getByRole('textbox').fill('Hello');
        await expect(page.locator('[data-feedback]')).toHaveText('5 / 200 characters');
        break;
      case 'password':
        await page.getByRole('button', { name: 'Show account password' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Password visible');
        break;
      case 'file': {
        const chooser = page.waitForEvent('filechooser');
        await page.getByRole('button', { name: 'Choose text file' }).click();
        await (await chooser).setFiles({ name: 'hello.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
        await expect(page.locator('[data-feedback]')).toHaveText('1 file selected');
        break;
      }
      case 'details':
        await page.getByRole('button', { name: 'How do these controls meet accessibility standards?' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Details expanded');
        break;
      case 'progress':
        await page.getByRole('button', { name: 'Advance export 25%' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('25% complete');
        break;
      case 'meter':
        await page.getByRole('button', { name: 'Announce storage level' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('65% used');
        break;
      case 'link':
        await page.getByRole('link', { name: 'Open Slider test page' }).click();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Slider');
        await page.goBack();
        break;
      case 'date-time':
        await page.getByLabel('Appointment date', { exact: true }).fill('2026-12-01');
        await page.getByLabel('Appointment date', { exact: true }).press('Tab');
        await expect(page.locator('[data-feedback]').first()).toHaveText('Value accepted');
        break;
      case 'color':
        await page.getByLabel('Brand accent color').evaluate((el: HTMLInputElement) => {
          el.value = '#ff0000';
          el.dispatchEvent(new Event('change', { bubbles: true }));
        });
        await expect(page.locator('[data-feedback]')).toHaveText('Value accepted');
        break;
      case 'toggle':
        await page.getByRole('button', { name: 'Bookmark guide' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Bookmark guide: pressed');
        break;
      case 'segmented':
        await page.getByRole('radio', { name: 'Spacious' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Spacious selected');
        break;
      case 'rating':
        await page.getByRole('radio', { name: '5 stars' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Rated 5 out of 5 stars');
        break;
      case 'combobox':
        await page.getByRole('button', { name: 'Show time zones' }).click();
        await page.getByRole('option', { name: 'Japan Standard Time (Tokyo)' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Japan Standard Time (Tokyo) selected');
        break;
      case 'otp':
        await page.getByRole('textbox', { name: 'Verification code' }).fill('123456');
        await expect(page.locator('[data-feedback]')).toHaveText('Code complete (6 of 6 digits)');
        break;
      case 'accordion':
        await page.getByRole('button', { name: 'Reduced motion support' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Reduced motion support expanded');
        break;
      case 'tabs':
        await page.getByRole('tab', { name: 'SMS' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('SMS tab selected');
        break;
      case 'dialog':
        await page.getByRole('button', { name: 'Open export summary' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Dialog open');
        await page.getByRole('button', { name: 'Done' }).click();
        await expect(page.locator('[data-feedback]')).toHaveText('Dialog closed');
        break;
      case 'figure':
        await page.getByRole('button', { name: 'Narrower figure' }).first().click();
        await expect(page.locator('[data-feedback]')).toHaveText('Figure width: 90%');
        await page.getByRole('button', { name: 'Overlay', exact: true }).click();
        await expect(page.locator('ag-figure').first()).toHaveAttribute('placement', 'overlay');
        break;
    }
    const changedState = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
    expect(changedState.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
    await page.getByRole('button', { name: 'Reset example', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(component.title);
    await page.getByRole('navigation', { name: 'Component pages' }).getByRole('link', { name: 'Component index' }).click();
    await expect(page.getByRole('navigation', { name: 'Component test pages' })).toBeVisible();
    expect(errors).toEqual([]);
  });
}
