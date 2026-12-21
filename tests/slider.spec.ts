import { expect, test } from '@playwright/test';

test('zero marker follows bounds that cross zero', async ({ page }) => {
  await page.goto('/');
  const slider = page.locator('.slider-card ag-slider');
  const marker = slider.locator('.slider-zero');
  await expect(marker).toBeHidden();

  for (const [min, max] of [[-12, 12], [-12, 24], [-24, 12], [0, 12], [-12, 0], [-24, -12], [12, 24]]) {
    await slider.evaluate((el, bounds) => {
      el.setAttribute('min', String(bounds[0]));
      el.setAttribute('max', String(bounds[1]));
    }, [min, max]);
    if (min < 0 && max > 0) {
      await expect(marker).toBeVisible();
      await expect(marker).toHaveText('0');
      const scaleBox = await slider.locator('.slider-scale').boundingBox();
      const markerBox = await marker.boundingBox();
      const expectedX = scaleBox!.x + scaleBox!.width * -min / (max - min);
      expect(Math.abs(markerBox!.x + markerBox!.width / 2 - expectedX)).toBeLessThan(1);
      const line = await marker.evaluate(el => {
        const style = getComputedStyle(el, '::before');
        return { height: parseFloat(style.height), width: parseFloat(style.borderLeftWidth) };
      });
      expect(line.height).toBeGreaterThan(5);
      expect(line.width).toBeGreaterThan(0);
    } else {
      await expect(marker).toBeHidden();
    }
  }
});

test('slider changes in real time with buttons, keyboard and pointer', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const slider = page.locator('.slider-card ag-slider');
  const range = slider.locator('input[type="range"]');
  await expect(slider.locator('output')).toHaveText('50%');
  await page.getByRole('button', { name: 'Increase audio output intensity' }).click();
  await expect(slider.locator('output')).toHaveText('51%');
  await page.getByRole('button', { name: 'Decrease audio output intensity' }).click();
  await expect(slider.locator('output')).toHaveText('50%');
  await range.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider.locator('output')).toHaveText('51%');
  await page.keyboard.press('Home');
  await expect(slider.locator('output')).toHaveText('0%');
  await expect(page.getByRole('button', { name: 'Decrease audio output intensity' })).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('End');
  await expect(slider.locator('output')).toHaveText('100%');
  const rail = await slider.locator('ui-slider-track').boundingBox();
  await page.mouse.move(rail!.x + rail!.width, rail!.y + 3);
  await page.mouse.down();
  await page.mouse.move(rail!.x + rail!.width * .25, rail!.y + 3, { steps: 10 });
  await expect(slider.locator('output')).toHaveText('25%');
  await page.mouse.up();
  expect(errors).toEqual([]);
});

test('values written by code are shown without input, change or sound, like a native range', async ({ page }) => {
  await page.goto('/');
  const slider = page.locator('.slider-card ag-slider');
  await slider.evaluate((el: HTMLElement & { value: number }) => {
    (window as unknown as { events: string[] }).events = [];
    for (const type of ['input', 'change']) {
      el.addEventListener(type, () => (window as unknown as { events: string[] }).events.push(type));
    }
    el.value = 70;
  });
  await expect(slider.locator('output')).toHaveText('70%');
  await page.getByRole('button', { name: 'Increase audio output intensity' }).click();
  await expect(slider.locator('output')).toHaveText('71%');
  expect(await page.evaluate(() => (window as unknown as { events: string[] }).events)).toEqual(['input', 'change']);
});

test('min, max, step, disabled, read-only and button-step are properties too', async ({ page }) => {
  await page.goto('/');
  const slider = page.locator('.slider-card ag-slider');
  const range = slider.locator('input[type="range"]');
  await slider.evaluate((el: HTMLElement & { min: number; max: number; step: number; buttonStep: number; value: number }) => {
    el.min = 10;
    el.max = 300;
    el.step = 1;
    el.buttonStep = 5;
    el.value = 100;
  });
  await expect(range).toHaveAttribute('max', '300');
  await page.getByRole('button', { name: 'Increase audio output intensity' }).click();
  await expect(slider.locator('output')).toHaveText('105%');
  await slider.evaluate((el: HTMLElement & { value: number }) => { el.value = 298; });
  await page.getByRole('button', { name: 'Increase audio output intensity' }).click();
  await expect(slider.locator('output')).toHaveText('300%');
  await slider.evaluate((el: HTMLElement & { disabled: boolean }) => { el.disabled = true; });
  await expect(slider).toHaveAttribute('disabled', '');
  await expect(page.getByRole('button', { name: 'Increase audio output intensity' })).toBeDisabled();
  await slider.evaluate((el: HTMLElement & { disabled: boolean; readOnly: boolean }) => { el.disabled = false; el.readOnly = true; });
  await expect(slider).not.toHaveAttribute('disabled', '');
  await expect(slider).toHaveAttribute('read-only', '');
});

test('compact horizontal sliders sit on one row, and stack when narrow', async ({ page }) => {
  await page.goto('/components/slider/compact/');
  const slider = page.locator('.inline-bank ag-slider').first();
  const boxes = async () => {
    const [label, minus, control, plus, output] = await Promise.all(
      ['label', '[data-step="minus"]', 'ui-slider-control', '[data-step="plus"]', 'output'].map(s => slider.locator(s).boundingBox())
    );
    return { label: label!, minus: minus!, control: control!, plus: plus!, output: output! };
  };
  await slider.evaluate(el => { el.style.width = '36rem'; });
  let b = await boxes();
  expect(b.minus.width).toBeGreaterThanOrEqual(44);
  expect(b.minus.height).toBeGreaterThanOrEqual(44);
  expect(await slider.evaluate(el => el.getBoundingClientRect().height)).toBeLessThan(60);
  expect(b.label.x + b.label.width).toBeLessThanOrEqual(b.minus.x);
  expect(b.minus.x + b.minus.width).toBeLessThanOrEqual(b.control.x);
  expect(b.control.x + b.control.width).toBeLessThanOrEqual(b.plus.x);
  expect(b.plus.x + b.plus.width).toBeLessThanOrEqual(b.output.x);
  await expect(slider.locator('.slider-scale')).toBeHidden();
  await expect(slider.locator('output')).toHaveText('120 BPM');

  await slider.evaluate(el => { el.style.width = '16rem'; });
  b = await boxes();
  expect(b.minus.y).toBeGreaterThanOrEqual(b.label.y + b.label.height - 1);
  expect(b.minus.y).toEqual(b.plus.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test('the thumb ring stays clear of the step buttons at the minimum and maximum', async ({ page }) => {
  await page.goto('/components/slider/compact/');
  const slider = page.locator('.inline-bank ag-slider').first();
  // The ring is the thumb's ::before: its border box plus the 4px halo drawn by box-shadow.
  const ring = () => slider.locator('ui-slider-thumb').evaluate(el => {
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el, '::before');
    const radius = parseFloat(style.width) / 2 + 4;
    const centre = box.x + box.width / 2;
    return { left: centre - radius, right: centre + radius };
  });
  for (const width of ['36rem', '16rem']) {
    await slider.evaluate((el, w) => { el.style.width = w; }, width);
    const [minus, plus] = await Promise.all(['[data-step="minus"]', '[data-step="plus"]'].map(s => slider.locator(s).boundingBox()));
    await slider.evaluate(el => { (el as HTMLElement & { value: number }).value = Number(el.getAttribute('min') ?? 0); });
    expect((await ring()).left).toBeGreaterThanOrEqual(minus!.x + minus!.width);
    await slider.evaluate(el => { (el as HTMLElement & { value: number }).value = Number(el.getAttribute('max') ?? 100); });
    expect((await ring()).right).toBeLessThanOrEqual(plus!.x);
  }
});

test('decimal steps, forms, reset, disabled, and read-only', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const form = document.createElement('form');
    form.id = 'test-form';
    form.innerHTML = '<ag-slider label="Opacity" name="opacity" min="0" max="1" step="0.1" value="0.2"></ag-slider><button type="reset">Reset test</button>';
    document.body.append(form);
  });
  const slider = page.locator('#test-form ag-slider');
  await page.getByRole('button', { name: 'Increase opacity' }).click();
  await expect(slider.locator('output')).toHaveText('0.3');
  expect(await page.evaluate(() => new FormData(document.querySelector<HTMLFormElement>('#test-form')!).get('opacity'))).toBe('0.3');
  await page.getByRole('button', { name: 'Reset test' }).click();
  await expect(slider.locator('output')).toHaveText('0.2');
  await slider.evaluate(el => el.setAttribute('read-only', ''));
  await expect(page.getByRole('button', { name: 'Increase opacity' })).toBeDisabled();
  await slider.locator('input[type="range"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider.locator('output')).toHaveText('0.2');
  await slider.evaluate(el => el.setAttribute('disabled', ''));
  expect(await page.evaluate(() => new FormData(document.querySelector<HTMLFormElement>('#test-form')!).get('opacity'))).toBeNull();
});

for (const config of [
  'min="0" max="100" step="1" value="9" unit="%"',
  'min="0" max="1" step="0.05" value="0"',
  'min="-100" max="1000" step="0.5" value="-100"',
  'min="0" max="500" step="1" value="9" units="g"',
  'min="0" max="240" step="1" value="9" units="BPM"',
]) {
  test(`buttons and track stay put as the digit count changes: ${config}`, async ({ page }) => {
    await page.goto('/');
    await page.evaluate(attributes => {
      document.body.insertAdjacentHTML('afterbegin', `<ag-slider id="layout-slider" label="Layout" ${attributes}></ag-slider>`);
    }, config);
    const slider = page.locator('#layout-slider');
    await expect(slider.locator('output')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const layout = () => slider.evaluate(el => [...el.shadowRoot!.querySelectorAll('.step-button, ui-slider-track, output')]
      .map(part => { const box = part.getBoundingClientRect(); return [box.x, box.width, box.height].map(Math.round); }));
    const initial = await layout();
    const [, minus, , plus] = initial;
    expect(plus.slice(1)).toEqual(minus.slice(1));
    const { min, max, step } = await slider.evaluate((el: HTMLElement & { min: number; max: number; step: number }) => ({ min: el.min, max: el.max, step: el.step }));
    for (const value of [min + step, min + 9 * step, min + 10 * step, (min + max) / 2, max - step, max]) {
      await slider.evaluate((el: HTMLElement & { value: number }, next) => { el.value = next; }, value);
      await expect.poll(layout).toEqual(initial);
    }
  });
}

test('units displays beside short units and below longer units, with unit fallback', async ({ page }) => {
  await page.goto('/components/slider/');
  const slider = page.locator('.slider-card ag-slider');
  const output = slider.locator('output');
  const valueEl = slider.locator('[data-value]');
  const unitEl = slider.locator('[data-unit]');
  const range = slider.locator('input[type="range"]');

  for (const [units, expectedText] of [
    ['%', '50%'],
    ['g', '50 g'],
    ['C', '50 C'],
    ['°C', '50°C'],
  ] as const) {
    await slider.evaluate((el: HTMLElement & { units: string }, next) => { el.units = next; }, units);
    await expect(output).toHaveAttribute('data-unit-layout', 'inline');
    await expect(output).toHaveText(expectedText);
    await expect(range).toHaveAttribute('aria-valuetext', expectedText);
    await expect(unitEl).toBeVisible();
    const valueBox = await valueEl.boundingBox();
    const unitBox = await unitEl.boundingBox();
    expect(unitBox!.x).toBeGreaterThanOrEqual(valueBox!.x + valueBox!.width - 1);
    expect(unitBox!.y + unitBox!.height).toBeGreaterThan(valueBox!.y);
    expect(unitBox!.y).toBeLessThan(valueBox!.y + valueBox!.height);
  }

  for (const [units, expectedText] of [
    ['BPM', '50 BPM'],
    ['seconds', '50 seconds'],
  ] as const) {
    await slider.evaluate((el: HTMLElement & { units: string }, next) => { el.units = next; }, units);
    await expect(output).toHaveAttribute('data-unit-layout', 'below');
    await expect(output).toHaveText(expectedText);
    await expect(range).toHaveAttribute('aria-valuetext', expectedText);
    const valueBox = await valueEl.boundingBox();
    const unitBox = await unitEl.boundingBox();
    expect(unitBox!.y).toBeGreaterThanOrEqual(valueBox!.y + valueBox!.height - 1);
    expect(Math.abs((unitBox!.x + unitBox!.width) - (valueBox!.x + valueBox!.width))).toBeLessThanOrEqual(1);
  }

  await slider.evaluate((el: HTMLElement & { units: string }) => { el.units = ''; });
  await expect(unitEl).toBeHidden();
  await expect(output).toHaveText('50');
  await expect(range).toHaveAttribute('aria-valuetext', '50');

  // Backward compatibility: `unit` works on its own, and `units` overrides `unit`.
  await slider.evaluate(el => {
    el.setAttribute('unit', '%');
  });
  await expect(output).toHaveAttribute('data-unit-layout', 'inline');
  await expect(output).toHaveText('50%');
  await slider.evaluate(el => {
    el.setAttribute('units', 'BPM');
  });
  await expect(output).toHaveAttribute('data-unit-layout', 'below');
  await expect(output).toHaveText('50 BPM');
});
