import { expect, test, type Page } from '@playwright/test';

async function freezeClock(page: Page) {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
}

async function setup(page: Page, attributes = '') {
  await page.goto('/');
  await freezeClock(page);
  await page.evaluate(attrs => {
    document.body.insertAdjacentHTML('afterbegin', `<ag-repeat-button id="repeat-test" ${attrs}><button type="button">Repeat test</button></ag-repeat-button>`);
    const host = document.querySelector('#repeat-test')!;
    host.setAttribute('data-actions', '0');
    host.addEventListener('action', () => host.setAttribute('data-actions', String(Number(host.getAttribute('data-actions')) + 1)));
  }, attributes);
  return page.locator('#repeat-test');
}

test('tap emits once; hold repeats after its delay and release adds no extra action', async ({ page }) => {
  const host = await setup(page, 'repeat-after="400" repeat-rate="10"');
  const button = host.getByRole('button');
  await button.click();
  await expect(host).toHaveAttribute('data-actions', '1');
  await button.hover();
  await page.mouse.down();
  await page.clock.runFor(399);
  await expect(host).toHaveAttribute('data-actions', '1');
  await page.clock.runFor(1);
  await expect(host).toHaveAttribute('data-actions', '2');
  await page.clock.runFor(300);
  await expect(host).toHaveAttribute('data-actions', '5');
  await page.mouse.up();
  await page.clock.runFor(1000);
  await expect(host).toHaveAttribute('data-actions', '5');
  await button.click();
  await expect(host).toHaveAttribute('data-actions', '6');
});

test('modifier keys adjust the rate during a hold, combine, and can pause repetition', async ({ page }) => {
  const host = await setup(page, 'repeat-after="100" repeat-rate="10" shift-rate="0.5" alt-rate="0.5" ctrl-rate="2"');
  await host.getByRole('button').hover();
  await page.mouse.down();
  await page.clock.runFor(100);
  await expect(host).toHaveAttribute('data-actions', '1');
  await page.keyboard.down('Shift');
  await page.clock.runFor(400);
  await expect(host).toHaveAttribute('data-actions', '3');
  await page.keyboard.down('Alt');
  await page.clock.runFor(400);
  await expect(host).toHaveAttribute('data-actions', '4');
  await page.keyboard.down('Control');
  await page.clock.runFor(400);
  await expect(host).toHaveAttribute('data-actions', '6');
  await host.evaluate(el => el.setAttribute('ctrl-rate', '0'));
  await page.clock.runFor(1000);
  await expect(host).toHaveAttribute('data-actions', '6');
  await page.keyboard.up('Control');
  await page.clock.runFor(400);
  await expect(host).toHaveAttribute('data-actions', '7');
  await page.mouse.up();
  await page.keyboard.up('Alt');
  await page.keyboard.up('Shift');
});

for (const key of ['Space', 'Enter']) {
  test(`${key} supports single activation and controlled keyboard repetition`, async ({ page }) => {
    const host = await setup(page, 'repeat-after="200" repeat-rate="5"');
    await host.getByRole('button').focus();
    await page.keyboard.press(key);
    await expect(host).toHaveAttribute('data-actions', '1');
    await page.keyboard.down(key);
    await page.clock.runFor(600);
    await expect(host).toHaveAttribute('data-actions', '4');
    // Native repeated keydown events must not create a second repeat stream.
    await page.keyboard.down(key);
    await page.keyboard.up(key);
    await page.clock.runFor(1000);
    await expect(host).toHaveAttribute('data-actions', '4');
    await host.getByRole('button').evaluate(el => (el as HTMLButtonElement).click());
    await expect(host).toHaveAttribute('data-actions', '5');
  });
}

for (const attributes of ['repeat-after="0"', 'repeat-rate="0"']) {
  test(`${attributes} disables holding but retains single activation`, async ({ page }) => {
    const host = await setup(page, attributes);
    await host.getByRole('button').hover();
    await page.mouse.down();
    await page.clock.runFor(2000);
    await expect(host).toHaveAttribute('data-actions', '0');
    await page.mouse.up();
    await expect(host).toHaveAttribute('data-actions', '1');
  });
}

for (const reason of ['leave', 'cancel', 'blur', 'escape', 'disabled', 'aria-disabled', 'disconnect']) {
  test(`holding stops on ${reason}`, async ({ page }) => {
    const host = await setup(page, 'repeat-after="100" repeat-rate="10"');
    await host.getByRole('button').hover();
    await page.mouse.down();
    await page.clock.runFor(100);
    await expect(host).toHaveAttribute('data-actions', '1');
    if (reason === 'leave') await page.mouse.move(1000, 1000);
    else if (reason === 'escape') await page.keyboard.press('Escape');
    else await host.evaluate((el, why) => {
      const button = el.querySelector('button')!;
      if (why === 'cancel') button.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 }));
      if (why === 'blur') window.dispatchEvent(new Event('blur'));
      if (why === 'disabled') button.disabled = true;
      if (why === 'aria-disabled') button.setAttribute('aria-disabled', 'true');
      if (why === 'disconnect') {
        el.remove();
        document.body.prepend(el);
      }
    }, reason);
    await page.clock.runFor(1000);
    await expect(host).toHaveAttribute('data-actions', '1');
    await page.mouse.up();
    await expect(host).toHaveAttribute('data-actions', '1');
  });
}

test('slider forwards repeat settings, emits changes and stops at the bounds', async ({ page }) => {
  await page.goto('/');
  await freezeClock(page);
  const slider = page.locator('.slider-card ag-slider');
  await slider.evaluate(el => {
    el.setAttribute('repeat-after', '100');
    el.setAttribute('repeat-rate', '20');
    el.setAttribute('max', '53');
    el.setAttribute('data-inputs', '0');
    el.addEventListener('input', () => el.setAttribute('data-inputs', String(Number(el.getAttribute('data-inputs')) + 1)));
  });
  await slider.getByRole('button', { name: 'Increase audio output intensity' }).hover();
  await page.mouse.down();
  await page.clock.runFor(500);
  await expect(slider.locator('output')).toHaveText('53%');
  await expect(slider).toHaveAttribute('data-inputs', '3');
  await page.mouse.up();
  await expect(slider).toHaveAttribute('data-inputs', '3');
});

test('cancellation before the delay prevents release activation', async ({ page }) => {
  const host = await setup(page);
  await host.getByRole('button').hover();
  await page.mouse.down();
  await page.clock.runFor(100);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await page.clock.runFor(1000);
  await expect(host).toHaveAttribute('data-actions', '0');
});

test('touch hold repeats and pointer cancellation stops it', async ({ page }) => {
  const host = await setup(page, 'repeat-after="100" repeat-rate="10"');
  const button = host.getByRole('button');
  await button.dispatchEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0 });
  await page.clock.runFor(300);
  await expect(host).toHaveAttribute('data-actions', '3');
  await button.dispatchEvent('pointercancel', { pointerId: 7, pointerType: 'touch', isPrimary: true });
  await page.clock.runFor(1000);
  await expect(host).toHaveAttribute('data-actions', '3');
});
