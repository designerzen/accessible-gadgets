import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import {
  contrastRatio,
  effectiveBackground,
  mountPage,
  nextFrame,
  resetEnvironment,
  runAxe,
} from './vitest-helpers';

describe('Component accessibility and inclusion behaviors', () => {
  let cleanup: (() => void) | undefined;

  afterEach(async () => {
    cleanup?.();
    cleanup = undefined;
    await resetEnvironment();
  });

  it('ag-slider supports keyboard navigation, localized valuetext, focus-retaining step bounds, and form integration', async () => {
    const mounted = mountPage('slider');
    cleanup = mounted.dispose;
    await nextFrame();

    const slider = document.querySelector<HTMLElement & { value: number }>('ag-slider')!;
    const sr = slider.shadowRoot!;
    const range = sr.querySelector<HTMLInputElement>('input[type="range"]')!;
    const output = sr.querySelector<HTMLElement>('output')!;
    const minus = sr.querySelector<HTMLButtonElement>('[data-step="minus"]')!;
    const plus = sr.querySelector<HTMLButtonElement>('[data-step="plus"]')!;
    const announcement = sr.querySelector<HTMLElement>('[data-announcement]')!;

    expect(output.getAttribute('aria-live')).toBe('off');
    expect(output.getAttribute('for')).toBe(range.id);
    expect(sr.querySelector('ui-slider')?.getAttribute('aria-labelledby')).toBeTruthy();
    expect(range.getAttribute('aria-valuetext')).toBe('50%');

    range.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(output.textContent).toBe('51%');
    expect(range.getAttribute('aria-valuetext')).toBe('51%');

    await userEvent.keyboard('{PageUp}');
    expect(output.textContent).toBe('61%');

    await userEvent.keyboard('{Home}');
    expect(output.textContent).toBe('0%');
    expect(minus.getAttribute('aria-disabled')).toBe('true');
    expect(minus.disabled).toBe(false);

    await userEvent.keyboard('{End}');
    expect(output.textContent).toBe('100%');
    expect(plus.getAttribute('aria-disabled')).toBe('true');

    await userEvent.click(minus);
    expect(output.textContent).toBe('99%');
    expect(announcement.textContent).toBe('Audio output intensity: 99%');

    // Units presets and custom units input switch between inline and stacked-below layout
    const bpmPreset = document.querySelector<HTMLButtonElement>('[data-slider-unit="BPM"]')!;
    await userEvent.click(bpmPreset);
    await nextFrame();
    expect(bpmPreset.getAttribute('aria-pressed')).toBe('true');
    expect(output.dataset.unitLayout).toBe('below');
    expect(output.textContent).toBe('99 BPM');
    expect(range.getAttribute('aria-valuetext')).toBe('99 BPM');
    await runAxe();

    const unitsInput = document.querySelector<HTMLInputElement>('#slider-units-input')!;
    await userEvent.fill(unitsInput, 'g');
    await nextFrame();
    expect(output.dataset.unitLayout).toBe('inline');
    expect(output.textContent).toBe('99 g');
    expect(range.getAttribute('aria-valuetext')).toBe('99 g');

    // Form integration + read-only + disabled
    const form = document.createElement('form');
    form.innerHTML = '<ag-slider label="Gain" name="gain" min="0" max="10" step="1" value="4"></ag-slider><button type="reset">Reset</button>';
    document.querySelector('main')!.append(form);
    const customSlider = form.querySelector<HTMLElement & { value: number }>('ag-slider')!;
    customSlider.value = 7;
    await nextFrame();
    expect(new FormData(form).get('gain')).toBe('7');
    form.reset();
    await nextFrame();
    expect(customSlider.value).toBe(4);
    customSlider.setAttribute('read-only', '');
    await nextFrame();
    expect(customSlider.shadowRoot!.querySelector('input[type="range"]')?.getAttribute('aria-readonly')).toBe('true');
    customSlider.setAttribute('disabled', '');
    await nextFrame();
    expect(new FormData(form).get('gain')).toBeNull();
    await runAxe();
  });

  it('ag-slider omits boilerplate descriptions by default and supports description attribute, slot, and compact mode', async () => {
    const mounted = mountPage('slider');
    cleanup = mounted.dispose;
    await nextFrame();

    const host = document.createElement('ag-slider') as HTMLElement & { description: string };
    host.setAttribute('label', 'Filter cutoff');
    host.setAttribute('min', '20');
    host.setAttribute('max', '20000');
    host.setAttribute('value', '1000');
    document.querySelector('main')!.append(host);
    await nextFrame();

    const sr = host.shadowRoot!;
    const range = sr.querySelector<HTMLInputElement>('input[type="range"]')!;
    const descEl = sr.querySelector<HTMLParagraphElement>('p[id$="-desc"]')!;

    // Default: no visible description and no aria-describedby
    expect(descEl.hidden).toBe(true);
    expect(sr.querySelector('ui-field-description')).toBeNull();
    expect(range.getAttribute('aria-describedby')).toBeNull();

    // Setting description attribute shows paragraph and wires aria-describedby
    host.description = 'Sets the low-pass cutoff frequency.';
    await nextFrame();
    expect(descEl.hidden).toBe(false);
    expect(sr.querySelector('ui-field-description')).not.toBeNull();
    expect(descEl.textContent).toBe('Sets the low-pass cutoff frequency.');
    expect(range.getAttribute('aria-describedby')).toContain(descEl.id);
    expect(descEl.getBoundingClientRect().height).toBeGreaterThan(1);

    // Compact mode visually hides the provided description while keeping aria-describedby
    host.setAttribute('compact', '');
    await nextFrame();
    expect(descEl.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(range.getAttribute('aria-describedby')).toContain(descEl.id);

    // Clearing description removes aria-describedby even in compact mode
    host.description = '';
    await nextFrame();
    expect(descEl.hidden).toBe(true);
    expect(sr.querySelector('ui-field-description')).toBeNull();
    expect(range.getAttribute('aria-describedby')).toBeNull();

    // Named slot="description" provides contextual content and cleans up on removal
    host.removeAttribute('compact');
    const slotted = document.createElement('span');
    slotted.slot = 'description';
    slotted.textContent = 'Slotted resonance guidance.';
    host.append(slotted);
    await nextFrame();
    expect(descEl.hidden).toBe(false);
    expect(range.getAttribute('aria-describedby')).toContain(descEl.id);
    expect(descEl.getBoundingClientRect().height).toBeGreaterThan(1);

    slotted.remove();
    await nextFrame();
    expect(descEl.hidden).toBe(true);
    expect(range.getAttribute('aria-describedby')).toBeNull();
    await runAxe();
  });

  it('ag-button increments status on consecutive presses and responds to Enter and Space', async () => {
    const mounted = mountPage('button');
    cleanup = mounted.dispose;
    await nextFrame();

    const button = page.getByRole('button', { name: 'Save notification settings' });
    const status = document.querySelector('ag-button [data-feedback]')!;

    await button.click();
    expect(status.textContent).toBe('Activated');

    await userEvent.keyboard('{Enter}');
    expect(status.textContent).toBe('Activated (2)');

    await userEvent.keyboard(' ');
    expect(status.textContent).toBe('Activated (3)');
  });

  it('ag-button supports variants, OKLCH hue, focusable aria-disabled, inline-grid layout, and container-query icon collapse', async () => {
    const mounted = mountPage('button');
    cleanup = mounted.dispose;
    await nextFrame();

    const primaryBtn = document.querySelector<HTMLButtonElement>('ag-button .primary-button')!;
    expect(['grid', 'inline-grid']).toContain(getComputedStyle(primaryBtn).display);

    const close = document.querySelector<HTMLButtonElement>('ag-button[variant="close"] button')!;
    expect(close.getAttribute('aria-label')).toBe('Close notification');
    expect(close.closest('ag-button')!.hasAttribute('data-has-icon')).toBe(true);
    expect(close.getBoundingClientRect().width).toBeGreaterThanOrEqual(44);
    expect(close.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    const customIcon = document.querySelector<SVGElement>('ag-button [data-button-icon]')!;
    expect(customIcon.getAttribute('aria-hidden')).toBe('true');
    expect(getComputedStyle(customIcon).gridArea).toBe('icon');
    const tertiary = document.querySelector<HTMLButtonElement>('ag-button[variant="tertiary"] button')!;
    expect(getComputedStyle(tertiary).borderStyle).toBe('solid');

    // Focusable disabled button blocks activation and uses dashed boundary
    const ariaDisabledHost = document.querySelector<HTMLElement>('ag-button:has(button[aria-disabled="true"])')!;
    const ariaDisabledBtn = ariaDisabledHost.querySelector<HTMLButtonElement>('button[aria-disabled="true"]')!;
    expect(getComputedStyle(ariaDisabledBtn).borderStyle).toBe('dashed');
    let feedbackFired = false;
    ariaDisabledHost.addEventListener('feedback', () => { feedbackFired = true; });
    await userEvent.click(ariaDisabledBtn, { force: true });
    expect(feedbackFired).toBe(false);

    // Custom OKLCH hue button meets AAA text contrast
    const hueBtn = document.querySelector<HTMLButtonElement>('ag-button[hue] button')!;
    expect(contrastRatio(getComputedStyle(hueBtn).color, getComputedStyle(hueBtn).backgroundColor)).toBeGreaterThanOrEqual(7);

    // Container query collapses responsive-icon button cleanly below 128px while preserving accessible name & 44px target
    const widthSlider = document.querySelector<HTMLInputElement>('#button-container-width')!;
    const resizeBox = document.querySelector<HTMLElement>('[data-button-resize-box]')!;
    const responsiveBtn = resizeBox.querySelector<HTMLButtonElement>('button')!;
    expect(parseFloat(getComputedStyle(responsiveBtn).fontSize)).toBeGreaterThan(10);

    widthSlider.value = '80';
    widthSlider.dispatchEvent(new Event('input', { bubbles: true }));
    await nextFrame();

    expect(resizeBox.style.width).toBe('80px');
    expect(parseFloat(getComputedStyle(responsiveBtn).fontSize)).toBe(0);
    const collapsedRect = responsiveBtn.getBoundingClientRect();
    expect(collapsedRect.width).toBeGreaterThanOrEqual(44);
    expect(collapsedRect.height).toBeGreaterThanOrEqual(44);
    expect(responsiveBtn.scrollHeight).toBeLessThanOrEqual(responsiveBtn.clientHeight + 1);
    expect(responsiveBtn.textContent?.trim()).toBe('Save changes');
    expect(responsiveBtn.title).toBe('Save changes');
    await runAxe();

    // Direct native <button> without <ui-button> also works and reports activations
    const plainHost = document.createElement('ag-button');
    plainHost.setAttribute('variant', 'ghost');
    plainHost.setAttribute('icon', 'check');
    plainHost.innerHTML = '<button type="button">Plain native</button><p data-feedback role="status"></p>';
    document.querySelector('main')!.append(plainHost);
    await nextFrame();
    await userEvent.click(plainHost.querySelector('button')!);
    expect(plainHost.querySelector('[data-feedback]')!.textContent).toBe('Activated');
  });

  it('ag-checkbox supports Space toggle and indeterminate mixed state', async () => {
    const mounted = mountPage('checkbox');
    cleanup = mounted.dispose;
    await nextFrame();

    const checkbox = document.querySelector<HTMLElement>('ui-checkbox')!;
    const status = document.querySelector('ag-checkbox [data-feedback]')!;

    checkbox.focus();
    await userEvent.keyboard(' ');
    expect(checkbox.getAttribute('aria-checked')).toBe('true');
    expect(status.textContent).toBe('Selected');

    await userEvent.keyboard(' ');
    expect(checkbox.getAttribute('aria-checked')).toBe('false');
    expect(status.textContent).toBe('Not selected');

    // Verify indeterminate state mapping
    const host = document.createElement('ag-checkbox');
    host.innerHTML = `<label><ui-checkbox><ui-checkbox-indicator aria-hidden="true">–</ui-checkbox-indicator></ui-checkbox>Select all</label><span data-feedback role="status">Not selected</span>`;
    document.querySelector('main')!.append(host);
    await nextFrame();
    const mixedControl = host.querySelector<HTMLElement & { checked: boolean | 'indeterminate'; api: { setChecked: (value: boolean | 'indeterminate') => boolean } }>('ui-checkbox')!;
    mixedControl.api.setChecked('indeterminate');
    await nextFrame();
    expect(mixedControl.getAttribute('aria-checked')).toBe('mixed');
    expect(host.querySelector('[data-feedback]')!.textContent).toBe('Partially selected');
    mixedControl.focus();
    await userEvent.keyboard(' ');
    await nextFrame();
    expect(mixedControl.getAttribute('aria-checked')).toBe('true');
    expect(host.querySelector('[data-feedback]')!.textContent).toBe('Selected');
  });

  it('ag-switch provides accessible switch semantics and >= 3:1 thumb non-text contrast in both states', async () => {
    const mounted = mountPage('switch');
    cleanup = mounted.dispose;
    await nextFrame();

    const sw = document.querySelector<HTMLElement>('ui-switch')!;
    const thumb = document.querySelector<HTMLElement>('ui-switch-thumb')!;
    const status = document.querySelector('ag-switch [data-feedback]')!;

    expect(sw.getAttribute('role')).toBe('switch');
    expect(sw.getAttribute('aria-checked')).toBe('false');
    const offTrackBg = getComputedStyle(sw).backgroundColor;
    const offThumbBorder = getComputedStyle(thumb).borderColor;
    expect(contrastRatio(offThumbBorder, offTrackBg)).toBeGreaterThanOrEqual(3);

    sw.focus();
    await userEvent.keyboard(' ');
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(status.textContent).toBe('On');
    const onTrackBg = getComputedStyle(sw).backgroundColor;
    const onThumbBorder = getComputedStyle(thumb).borderColor;
    expect(contrastRatio(onThumbBorder, onTrackBg)).toBeGreaterThanOrEqual(3);
  });

  it('ag-radio exposes radiogroup labeling, arrow navigation, and clean deselection status', async () => {
    const mounted = mountPage('radio');
    cleanup = mounted.dispose;
    await nextFrame();

    const group = document.querySelector<HTMLElement & { api: { setValue: (v: string | null) => boolean } }>('ui-radio-group')!;
    const status = document.querySelector('ag-radio [data-feedback]')!;
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(document.querySelector('ag-radio fieldset legend')?.textContent?.trim()).toBe('Email digest frequency');

    const weekly = document.querySelector<HTMLElement>('ui-radio[value="weekly"]')!;
    weekly.focus();
    await userEvent.keyboard('{ArrowRight}');
    await nextFrame();
    expect(status.textContent).toBe('Monthly selected');

    group.api.setValue(null);
    await nextFrame();
    expect(status.textContent).toBe('No selection');
  });

  it('ag-select excludes decorative indicator marks from status text, passes axe while open, and returns focus on Escape', async () => {
    const mounted = mountPage('select');
    cleanup = mounted.dispose;
    await nextFrame();

    const trigger = document.querySelector<HTMLButtonElement>('.select-trigger')!;
    const status = document.querySelector('ag-select [data-feedback]')!;
    expect(document.querySelector('ag-select ui-select-label > label')?.textContent?.trim()).toBe('Feedback animation pace');

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await nextFrame();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    await runAxe();

    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{Enter}');
    await nextFrame();
    expect(status.textContent).toBe('Relaxed (slower transitions) selected');
    expect(status.textContent).not.toContain('✓');

    await userEvent.keyboard('{Enter}');
    await nextFrame();
    await userEvent.keyboard('{Escape}');
    await nextFrame();
    expect(document.activeElement).toBe(trigger);
  });

  it('ag-input avoids spurious blur announcements on untouched optional fields and associates persistent validation errors', async () => {
    const mounted = mountPage('input');
    cleanup = mounted.dispose;
    await nextFrame();

    const input = document.querySelector<HTMLInputElement>('ag-input input')!;
    const status = document.querySelector<HTMLElement>('ag-input [data-feedback]')!;

    // Tabbing past an untouched optional input stays quiet and valid.
    input.focus();
    await userEvent.tab();
    await nextFrame();
    expect(status.textContent).toBe('Ready for input');
    expect(input.hasAttribute('aria-invalid')).toBe(false);

    input.required = true;
    await userEvent.fill(input, 'Alex');
    await userEvent.clear(input);
    await userEvent.tab();
    await nextFrame();

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(status.textContent).toBe('A value is required');
    expect(input.getAttribute('aria-describedby')).toContain(status.id);
    await runAxe();

    await userEvent.fill(input, 'Alex');
    await userEvent.tab();
    await nextFrame();
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(status.textContent).toBe('Value accepted');
  });

  it('ag-number updates value with arrows and buttons, syncs with optional Shadow DOM slider, preserves bounds, and toggles cleanly', async () => {
    const mounted = mountPage('number');
    cleanup = mounted.dispose;
    await nextFrame();

    const numberHost = document.querySelector<HTMLElement & { slider: boolean }>('ag-number')!;
    const input = document.querySelector<HTMLInputElement>('ag-number input')!;
    const status = document.querySelector('ag-number [data-feedback]')!;
    const toggle = document.querySelector<HTMLButtonElement>('[data-number-slider-toggle]')!;
    const sliderHost = numberHost.querySelector<HTMLElement>('ag-number-slider')!;
    const range = sliderHost.shadowRoot!.querySelector<HTMLInputElement>('input[type="range"]')!;

    expect(numberHost.slider).toBe(true);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(input.type).toBe('number');
    expect(input.hasAttribute('role')).toBe(false);
    expect(input.hasAttribute('aria-valuenow')).toBe(false);
    expect(range.getAttribute('aria-label')).toBe('Ticket quantity');
    expect(range.min).toBe('1');
    expect(range.max).toBe('10');
    expect(range.value).toBe('3');

    input.focus();
    await userEvent.keyboard('{ArrowUp}');
    await nextFrame();
    expect(status.textContent).toBe('Ticket quantity: 4');
    expect(range.value).toBe('4');

    await userEvent.fill(input, '25');
    await userEvent.tab();
    await nextFrame();
    expect(status.textContent).toBe('Ticket quantity: 10');
    expect(range.value).toBe('10');
    expect(document.querySelector('ag-number [data-step="1"]')?.getAttribute('aria-disabled')).toBe('true');

    // Sync from optional range slider back to spinbutton and step buttons
    range.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await nextFrame();
    expect(input.value).toBe('9');
    expect(status.textContent).toBe('Ticket quantity: 9');
    expect(document.querySelector('ag-number [data-step="1"]')?.getAttribute('aria-disabled')).toBe('false');

    await userEvent.keyboard('{Home}');
    await nextFrame();
    expect(input.value).toBe('1');
    expect(status.textContent).toBe('Ticket quantity: 1');
    expect(document.querySelector('ag-number [data-step="-1"]')?.getAttribute('aria-disabled')).toBe('true');

    // Toggle slider off and back on while preserving numeric state
    await userEvent.click(toggle);
    await nextFrame();
    expect(numberHost.slider).toBe(false);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(numberHost.querySelector('ag-number-slider')).toBeNull();
    expect(input.value).toBe('1');
    await runAxe();

    await userEvent.click(toggle);
    await nextFrame();
    expect(numberHost.slider).toBe(true);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    const restoredRange = numberHost.querySelector('ag-number-slider')!.shadowRoot!.querySelector<HTMLInputElement>('input[type="range"]')!;
    expect(restoredRange.value).toBe('1');
    await runAxe();

    // The opt-in text field adds the semantics the number input provided natively
    const textToggle = document.querySelector<HTMLButtonElement>('[data-number-text-toggle]')!;
    await userEvent.click(textToggle);
    await nextFrame();
    expect(textToggle.getAttribute('aria-pressed')).toBe('true');
    expect(input.type).toBe('text');
    expect(input.getAttribute('role')).toBe('spinbutton');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(input.getAttribute('aria-valuemin')).toBe('1');
    expect(input.getAttribute('aria-valuemax')).toBe('10');
    expect(input.value).toBe('1');

    input.focus();
    await userEvent.keyboard('{End}');
    await nextFrame();
    expect(input.value).toBe('10');
    expect(input.getAttribute('aria-valuenow')).toBe('10');
    expect(status.textContent).toBe('Ticket quantity: 10');
    await userEvent.keyboard('{ArrowDown}');
    await nextFrame();
    expect(input.value).toBe('9');

    await userEvent.fill(input, 'nine');
    await userEvent.tab();
    await nextFrame();
    expect(input.value).toBe('nine');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(status.textContent).toBe('Enter a number');
    await userEvent.fill(input, '4');
    await userEvent.tab();
    await nextFrame();
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    await runAxe();

    await userEvent.click(textToggle);
    await nextFrame();
    expect(input.type).toBe('number');
    expect(input.hasAttribute('role')).toBe(false);
    expect(input.value).toBe('4');

    // Opt-in behavior & single FormData entry when slider is enabled
    const form = document.createElement('form');
    form.innerHTML = `
      <ag-number slider>
        <input name="count" type="number" value="4" min="0" max="20" aria-label="Count">
      </ag-number>
      <ag-number id="plain-number">
        <input name="plain" type="number" value="2" min="0" max="10" aria-label="Plain">
      </ag-number>
    `;
    document.querySelector('main')!.append(form);
    await nextFrame();
    expect(document.querySelector('#plain-number ag-number-slider')).toBeNull();
    expect(new FormData(form).getAll('count')).toEqual(['4']);
    expect(new FormData(form).getAll('plain')).toEqual(['2']);
  });

  it('ag-textarea associates the counter via aria-describedby while announcing only on blur and capacity thresholds', async () => {
    const mounted = mountPage('textarea');
    cleanup = mounted.dispose;
    await nextFrame();

    const textarea = document.querySelector<HTMLTextAreaElement>('ag-textarea textarea')!;
    const visibleCount = document.querySelector<HTMLElement>('ag-textarea [data-feedback]')!;
    const announcement = document.querySelector<HTMLElement>('ag-textarea [data-count-announcement]')!;

    expect(visibleCount.getAttribute('aria-live')).toBe('off');
    expect(textarea.getAttribute('aria-describedby')).toContain(visibleCount.id);

    await userEvent.fill(textarea, 'Hello');
    expect(visibleCount.textContent).toBe('5 / 200 characters');
    expect(announcement.textContent).toBe('');

    await userEvent.fill(textarea, 'a'.repeat(180));
    expect(announcement.textContent).toBe('20 characters remaining.');

    await userEvent.fill(textarea, 'a'.repeat(200));
    expect(announcement.textContent).toBe('Character limit reached: 200 characters.');

    await userEvent.tab();
    expect(announcement.textContent).toBe('200 / 200 characters');
  });

  it('ag-password keeps stable toggle button label and accessible name, hides secrets, and surfaces Caps Lock', async () => {
    const mounted = mountPage('password');
    cleanup = mounted.dispose;
    await nextFrame();

    const input = document.querySelector<HTMLInputElement>('ag-password input')!;
    const toggle = document.querySelector<HTMLButtonElement>('ui-password-input-toggle button')!;
    const control = document.querySelector<HTMLElement>('ui-password-input')!;
    const status = document.querySelector<HTMLElement>('ag-password [data-feedback]')!;
    const capsLock = document.querySelector<HTMLElement>('[data-caps-lock]')!;

    await userEvent.fill(input, 'super-secret-phrase');
    expect(toggle.textContent?.trim()).toBe('Show');
    expect(toggle.getAttribute('aria-label')).toBe('Show account password');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');

    await userEvent.click(toggle);
    await nextFrame();
    expect(input.type).toBe('text');
    expect(toggle.textContent?.trim()).toBe('Show');
    expect(toggle.getAttribute('aria-label')).toBe('Show account password');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(status.textContent).toBe('Password visible');
    expect(status.textContent).not.toContain('super-secret-phrase');
    await userEvent.hover(toggle);
    await runAxe();

    control.setAttribute('data-capslock', '');
    await nextFrame();
    expect(capsLock.textContent).toBe('Caps Lock is on');
    control.removeAttribute('data-capslock');
    await nextFrame();
    expect(capsLock.textContent).toBe('');
  });

  it('ag-file links file constraints, names per-file remove buttons, and provides specific rejection reasons', async () => {
    const mounted = mountPage('file');
    cleanup = mounted.dispose;
    await nextFrame();

    const trigger = document.querySelector<HTMLButtonElement>('ui-file-input-trigger button')!;
    const fileInput = document.querySelector<HTMLInputElement>('ui-file-input input[type="file"]')!;
    const status = document.querySelector<HTMLElement>('ag-file [data-feedback]')!;

    expect(trigger.getAttribute('aria-describedby')).toContain('ag-file-hint');

    const okFile = new File(['hello'], 'hello.txt', { type: 'text/plain' });
    await userEvent.upload(fileInput, okFile);
    await nextFrame();
    expect(status.textContent).toBe('1 file selected');
    const removeBtn = document.querySelector<HTMLButtonElement>('ui-file-input-item-remove button')!;
    expect(removeBtn.getAttribute('aria-label')).toBe('Remove hello.txt');

    const badType = new File(['img'], 'photo.png', { type: 'image/png' });
    await userEvent.upload(fileInput, badType);
    await nextFrame();
    expect(status.textContent).toContain('unsupported file type');

    const tooLarge = new File([new Uint8Array(1_200_000)], 'huge.txt', { type: 'text/plain' });
    await userEvent.upload(fileInput, tooLarge);
    await nextFrame();
    expect(status.textContent).toContain('larger than 1 MB');
  });

  it('ag-details toggles expanded state with keyboard and passes axe when open', async () => {
    const mounted = mountPage('details');
    cleanup = mounted.dispose;
    await nextFrame();

    const trigger = document.querySelector<HTMLButtonElement>('.disclosure-trigger')!;
    const panel = document.querySelector<HTMLElement>('ui-collapsible-panel')!;
    const status = document.querySelector<HTMLElement>('ag-details [data-feedback]')!;

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(panel.hidden).toBe(true);

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await nextFrame();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(panel.hidden).toBe(false);
    expect(status.textContent).toBe('Details expanded');
    await runAxe();
  });

  it('ag-progress exposes progressbar semantics, focus-preserving completion state, and reset', async () => {
    const mounted = mountPage('progress');
    cleanup = mounted.dispose;
    await nextFrame();

    const bar = document.querySelector<HTMLElement>('ui-progress')!;
    const advance = document.querySelector<HTMLButtonElement>('[data-progress-step]')!;
    const reset = document.querySelector<HTMLButtonElement>('[data-progress-reset]')!;
    const status = document.querySelector<HTMLElement>('ag-progress [data-feedback]')!;

    expect(bar.getAttribute('role')).toBe('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('0');

    for (let i = 0; i < 4; i++) {
      await userEvent.click(advance);
    }
    await nextFrame();
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    expect(advance.getAttribute('aria-disabled')).toBe('true');
    expect(status.textContent).toBe('Complete');

    await userEvent.click(reset);
    await nextFrame();
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    expect(status.textContent).toBe('Ready to begin');
  });

  it('ag-meter exposes meter semantics and updates live status text on explicit user request', async () => {
    const mounted = mountPage('meter');
    cleanup = mounted.dispose;
    await nextFrame();

    const meter = document.querySelector<HTMLElement>('ui-meter')!;
    const readButton = document.querySelector<HTMLButtonElement>('[data-meter-listen]')!;
    const status = document.querySelector<HTMLElement>('ag-meter [data-feedback]')!;

    expect(meter.getAttribute('role')).toBe('meter');
    expect(meter.getAttribute('aria-valuenow')).toBe('65');
    expect(status.textContent).toBe('Activate button to announce storage level');

    await userEvent.click(readButton);
    await nextFrame();
    expect(status.textContent).toBe('65% used');
  });

  it('ag-link keeps native anchor navigation semantics and reports activation', async () => {
    const mounted = mountPage('link');
    cleanup = mounted.dispose;
    await nextFrame();

    const link = document.querySelector<HTMLAnchorElement>('ag-link a')!;
    const status = document.querySelector<HTMLElement>('ag-link [data-feedback]')!;
    expect(link.getAttribute('href')).toBe('../slider/');
    expect(link.dataset.linkKind).toBe('internal');

    link.addEventListener('click', event => event.preventDefault());
    await userEvent.click(link);
    await nextFrame();
    expect(status.textContent).toBe('Opening link');

    // On index page, #slider anchor target is focusable.
    mounted.dispose();
    const indexMounted = mountPage();
    cleanup = indexMounted.dispose;
    await nextFrame();
    expect(document.querySelector('#slider')?.getAttribute('tabindex')).toBe('-1');
  });

  it('ag-link classifies link kinds, secures target="_blank" links, transfers focus on #anchors, and handles current/disabled states', async () => {
    const mounted = mountPage('link');
    cleanup = mounted.dispose;
    await nextFrame();

    // External link gets kind, rel="noopener noreferrer", and SR-only new-tab hint
    const externalLink = document.querySelector<HTMLAnchorElement>('ag-link a[target="_blank"]')!;
    expect(externalLink.dataset.linkKind).toBe('external');
    expect(externalLink.getAttribute('rel')).toContain('noopener');
    expect(externalLink.getAttribute('rel')).toContain('noreferrer');
    expect(externalLink.querySelector('[data-new-tab-hint]')?.textContent).toContain('opens in a new tab');

    // Download link classification & feedback
    const downloadLink = document.querySelector<HTMLAnchorElement>('ag-link a[download]')!;
    expect(downloadLink.dataset.linkKind).toBe('download');
    let downloadDetail = '';
    downloadLink.closest('ag-link')!.addEventListener('feedback', (e: Event) => {
      downloadDetail = (e as CustomEvent<{ text: string }>).detail.text;
    });
    downloadLink.addEventListener('click', event => event.preventDefault());
    await userEvent.click(downloadLink);
    expect(downloadDetail).toBe('Starting download');

    // In-page anchor link transfers keyboard focus to destination heading
    const anchorLink = document.querySelector<HTMLAnchorElement>('ag-link a[href="#checklist-title"]')!;
    expect(anchorLink.dataset.linkKind).toBe('anchor');
    await userEvent.click(anchorLink);
    await nextFrame();
    expect(document.activeElement).toBe(document.getElementById('checklist-title'));

    // Current-page link blocks navigation and reports Current page
    const currentLink = document.querySelector<HTMLAnchorElement>('ag-link a[aria-current="page"]')!;
    let currentDetail = '';
    currentLink.closest('ag-link')!.addEventListener('feedback', (e: Event) => {
      currentDetail = (e as CustomEvent<{ text: string }>).detail.text;
    });
    await userEvent.click(currentLink);
    expect(currentDetail).toBe('Current page');

    // Disabled link blocks navigation, reports unavailable, and uses dashed styling
    const disabledLink = document.querySelector<HTMLAnchorElement>('ag-link a[aria-disabled="true"]')!;
    expect(getComputedStyle(disabledLink).borderStyle).toBe('dashed');
    let disabledDetail = '';
    disabledLink.closest('ag-link')!.addEventListener('feedback', (e: Event) => {
      disabledDetail = (e as CustomEvent<{ text: string }>).detail.text;
    });
    await userEvent.click(disabledLink, { force: true });
    expect(disabledDetail).toBe('Link unavailable');

    // Inline prose link meets 44px target height and >= 7:1 AAA contrast
    const inlineLink = document.querySelector<HTMLAnchorElement>('ag-link[variant="inline"] a')!;
    expect(inlineLink.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    expect(contrastRatio(getComputedStyle(inlineLink).color, effectiveBackground(inlineLink))).toBeGreaterThanOrEqual(7);

    // Mailto contact link classification
    const mailHost = document.createElement('ag-link');
    mailHost.innerHTML = '<a href="mailto:a11y@example.com">Email accessibility team</a>';
    document.querySelector('main')!.append(mailHost);
    await nextFrame();
    expect(mailHost.querySelector('a')!.dataset.linkKind).toBe('contact');

    await runAxe();
  });

  it('date-time inputs have accessible labels, commit values cleanly, and recover when cleared', async () => {
    const mounted = mountPage('date-time');
    cleanup = mounted.dispose;
    await nextFrame();

    const dateInput = document.querySelector<HTMLInputElement>('input[type="date"]')!;
    const timeInput = document.querySelector<HTMLInputElement>('input[type="time"]')!;
    const feedbacks = document.querySelectorAll<HTMLElement>('[data-feedback]');
    expect(document.querySelector('.date-time-fieldset legend')?.textContent?.trim()).toBe('Appointment schedule');

    await userEvent.fill(dateInput, '2026-12-01');
    await userEvent.tab();
    await nextFrame();
    expect(feedbacks[0].textContent).toBe('Value accepted');

    await userEvent.fill(timeInput, '14:30');
    await userEvent.tab();
    await nextFrame();
    expect(feedbacks[1].textContent).toBe('Value accepted');
  });

  it('color input pairs native swatch with a visible high-contrast hexadecimal text readout', async () => {
    const mounted = mountPage('color');
    cleanup = mounted.dispose;
    await nextFrame();

    const colorInput = document.querySelector<HTMLInputElement>('input[type="color"]')!;
    const readout = document.querySelector<HTMLElement>('[data-color-value]')!;
    const status = document.querySelector<HTMLElement>('ag-input [data-feedback]')!;

    expect(readout.getAttribute('for')).toBe('field-color');
    expect(readout.getAttribute('aria-live')).toBe('off');
    expect(readout.textContent).toBe('#000000');
    const ratio = contrastRatio(getComputedStyle(readout).color, effectiveBackground(readout));
    expect(ratio).toBeGreaterThanOrEqual(7);

    colorInput.value = '#336699';
    colorInput.dispatchEvent(new Event('change', { bubbles: true }));
    await nextFrame();
    expect(readout.textContent).toBe('#336699');
    expect(status.textContent).toBe('Value accepted');
  });

  it('ag-dial supports keyboard navigation, step buttons, bounds, SVG rotation, and form integration', async () => {
    const mounted = mountPage('dial');
    cleanup = mounted.dispose;
    await nextFrame();

    const dial = document.querySelector<HTMLElement & { value: number }>('ag-dial')!;
    const sr = dial.shadowRoot!;
    const range = sr.querySelector<HTMLInputElement>('input[type="range"]')!;
    const output = sr.querySelector<HTMLElement>('output')!;
    const minus = sr.querySelector<HTMLButtonElement>('[data-step="minus"]')!;
    const plus = sr.querySelector<HTMLButtonElement>('[data-step="plus"]')!;
    const pointer = sr.querySelector<SVGGElement>('[data-pointer]')!;
    const announcement = sr.querySelector<HTMLElement>('[data-announcement]')!;

    expect(output.getAttribute('aria-live')).toBe('off');
    expect(output.getAttribute('for')).toBe(range.id);
    expect(range.getAttribute('aria-valuetext')).toBe('50%');
    expect(pointer.getAttribute('transform')).toBe('rotate(0.00 60 60)');

    range.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(output.textContent).toBe('51%');
    expect(range.getAttribute('aria-valuetext')).toBe('51%');

    await userEvent.keyboard('{PageUp}');
    expect(output.textContent).toBe('61%');

    await userEvent.keyboard('{Home}');
    expect(output.textContent).toBe('0%');
    expect(minus.getAttribute('aria-disabled')).toBe('true');
    expect(minus.disabled).toBe(false);
    expect(pointer.getAttribute('transform')).toBe('rotate(-135.00 60 60)');

    await userEvent.keyboard('{End}');
    expect(output.textContent).toBe('100%');
    expect(plus.getAttribute('aria-disabled')).toBe('true');
    expect(pointer.getAttribute('transform')).toBe('rotate(135.00 60 60)');

    await userEvent.click(minus);
    expect(output.textContent).toBe('99%');
    expect(announcement.textContent).toBe('Dimmer level: 99%');

    const form = document.createElement('form');
    form.innerHTML = '<ag-dial label="Pan" name="pan" min="-10" max="10" step="1" value="0"></ag-dial><button type="reset">Reset</button>';
    document.querySelector('main')!.append(form);
    const customDial = form.querySelector<HTMLElement & { value: number }>('ag-dial')!;
    customDial.value = 5;
    await nextFrame();
    expect(new FormData(form).get('pan')).toBe('5');
    form.reset();
    await nextFrame();
    expect(customDial.value).toBe(0);
    customDial.setAttribute('read-only', '');
    await nextFrame();
    expect(customDial.shadowRoot!.querySelector('input[type="range"]')?.getAttribute('aria-readonly')).toBe('true');
    customDial.setAttribute('disabled', '');
    await nextFrame();
    expect(new FormData(form).get('pan')).toBeNull();
    await runAxe();
  });

  it('ag-dial omits boilerplate descriptions by default and supports description attribute, slot, and compact mode', async () => {
    const mounted = mountPage('dial');
    cleanup = mounted.dispose;
    await nextFrame();

    const host = document.createElement('ag-dial') as HTMLElement & { description: string };
    host.setAttribute('label', 'Resonance');
    host.setAttribute('min', '0');
    host.setAttribute('max', '100');
    host.setAttribute('value', '25');
    document.querySelector('main')!.append(host);
    await nextFrame();

    const sr = host.shadowRoot!;
    const range = sr.querySelector<HTMLInputElement>('input[type="range"]')!;
    const descEl = sr.querySelector<HTMLParagraphElement>('.dial-desc')!;

    // Default: no visible description and no aria-describedby
    expect(descEl.hidden).toBe(true);
    expect(range.getAttribute('aria-describedby')).toBeNull();

    // Setting description attribute shows paragraph and wires aria-describedby
    host.description = 'Emphasizes frequencies around the cutoff.';
    await nextFrame();
    expect(descEl.hidden).toBe(false);
    expect(descEl.textContent).toBe('Emphasizes frequencies around the cutoff.');
    expect(range.getAttribute('aria-describedby')).toBe(descEl.id);
    expect(descEl.getBoundingClientRect().height).toBeGreaterThan(1);

    // Compact mode visually hides the provided description while keeping aria-describedby
    host.setAttribute('compact', '');
    await nextFrame();
    expect(descEl.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(range.getAttribute('aria-describedby')).toBe(descEl.id);

    // Clearing description removes aria-describedby
    host.description = '';
    await nextFrame();
    expect(descEl.hidden).toBe(true);
    expect(range.getAttribute('aria-describedby')).toBeNull();

    // Named slot="description" provides contextual content and cleans up on removal
    host.removeAttribute('compact');
    const slotted = document.createElement('span');
    slotted.slot = 'description';
    slotted.textContent = 'Slotted dial guidance.';
    host.append(slotted);
    await nextFrame();
    expect(descEl.hidden).toBe(false);
    expect(range.getAttribute('aria-describedby')).toBe(descEl.id);

    slotted.remove();
    await nextFrame();
    expect(descEl.hidden).toBe(true);
    expect(range.getAttribute('aria-describedby')).toBeNull();
    await runAxe();
  });

  it('ag-dial commits exact numeric drafts, snaps and clamps, and synchronizes its form value', async () => {
    const mounted = mountPage('dial');
    cleanup = mounted.dispose;
    const form = document.createElement('form');
    form.innerHTML = '<ag-dial label="Pan" name="pan" min="-10" max="10" step="0.5" value="0"></ag-dial>';
    document.querySelector('main')!.append(form);
    await nextFrame();
    const dial = form.querySelector('ag-dial')!;
    const number = dial.shadowRoot!.querySelector<HTMLInputElement>('input[type="number"]')!;
    const range = dial.shadowRoot!.querySelector<HTMLInputElement>('input[type="range"]')!;
    const changes: string[] = [];
    dial.addEventListener('input', () => changes.push('input'));
    dial.addEventListener('change', () => changes.push('change'));

    await userEvent.fill(number, '-3.6');
    expect(dial.value).toBe(0); // Preserve the draft until committed.
    expect(changes).toEqual([]);
    await userEvent.keyboard('{Enter}');
    expect(number.value).toBe('-3.5');
    expect(range.value).toBe('-3.5');
    expect(new FormData(form).get('pan')).toBe('-3.5');
    expect(changes).toEqual(['input', 'change']);
    await userEvent.fill(number, '99');
    number.blur();
    expect(dial.value).toBe(10);
    await userEvent.clear(number);
    number.blur();
    expect(number.value).toBe('10');
    await userEvent.fill(number, '2');
    await userEvent.keyboard('{Escape}');
    expect(number.value).toBe('10');
    dial.value = 4;
    expect(number.value).toBe('4');
    form.reset();
    expect(number.value).toBe('0');
    dial.setAttribute('read-only', '');
    expect(number.readOnly).toBe(true);
    dial.setAttribute('disabled', '');
    expect(number.disabled).toBe(true);
    expect(new FormData(form).get('pan')).toBeNull();
    await runAxe();
  });

  it('ag-toggle keeps stable accessible name and updates aria-pressed and status', async () => {
    const mounted = mountPage('toggle');
    cleanup = mounted.dispose;
    await nextFrame();

    const button = document.querySelector<HTMLButtonElement>('ag-toggle button')!;
    const status = document.querySelector<HTMLElement>('ag-toggle [data-feedback]')!;

    expect(button.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(button);
    await nextFrame();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(status.textContent).toBe('Bookmark guide: pressed');
    await runAxe();

    await userEvent.keyboard(' ');
    await nextFrame();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(status.textContent).toBe('Bookmark guide: not pressed');
  });

  it('ag-segmented supports roving arrow keys and updates status', async () => {
    const mounted = mountPage('segmented');
    cleanup = mounted.dispose;
    await nextFrame();

    const status = document.querySelector<HTMLElement>('ag-segmented [data-feedback]')!;
    const spacious = page.getByRole('radio', { name: 'Spacious' });
    await spacious.click();
    await nextFrame();
    expect(status.textContent).toBe('Spacious selected');
    await runAxe();
  });

  it('ag-rating updates star score and passes axe', async () => {
    const mounted = mountPage('rating');
    cleanup = mounted.dispose;
    await nextFrame();

    const status = document.querySelector<HTMLElement>('ag-rating [data-feedback]')!;
    await page.getByRole('radio', { name: '5 stars' }).click();
    await nextFrame();
    expect(status.textContent).toBe('Rated 5 out of 5 stars');
    await runAxe();
  });

  it('ag-combobox filters options, selects by click, and passes axe while open', async () => {
    const mounted = mountPage('combobox');
    cleanup = mounted.dispose;
    await nextFrame();

    const status = document.querySelector<HTMLElement>('ag-combobox [data-feedback]')!;
    await page.getByRole('button', { name: 'Show time zones' }).click();
    await nextFrame();
    await runAxe();

    await page.getByRole('option', { name: 'Japan Standard Time (Tokyo)' }).click();
    await nextFrame();
    expect(status.textContent).toBe('Japan Standard Time (Tokyo) selected');
  });

  it('ag-otp accepts full 6-digit code and reports completion', async () => {
    const mounted = mountPage('otp');
    cleanup = mounted.dispose;
    await nextFrame();

    const input = document.querySelector<HTMLInputElement>('ag-otp input')!;
    const status = document.querySelector<HTMLElement>('ag-otp [data-feedback]')!;
    await userEvent.fill(input, '482910');
    await nextFrame();
    expect(status.textContent).toBe('Code complete (6 of 6 digits)');
    await runAxe();
  });

  it('ag-accordion toggles sections and updates aria-expanded and status', async () => {
    const mounted = mountPage('accordion');
    cleanup = mounted.dispose;
    await nextFrame();

    const status = document.querySelector<HTMLElement>('ag-accordion [data-feedback]')!;
    const motionBtn = page.getByRole('button', { name: 'Reduced motion support' });
    await motionBtn.click();
    await nextFrame();
    expect(status.textContent).toBe('Reduced motion support expanded');
    await runAxe();
  });

  it('ag-tabs switches panels via click and arrow keys', async () => {
    const mounted = mountPage('tabs');
    cleanup = mounted.dispose;
    await nextFrame();

    const status = document.querySelector<HTMLElement>('ag-tabs [data-feedback]')!;
    const smsTab = page.getByRole('tab', { name: 'SMS' });
    await smsTab.click();
    await nextFrame();
    expect(status.textContent).toBe('SMS tab selected');
    await userEvent.keyboard('{ArrowRight}');
    await nextFrame();
    expect(status.textContent).toBe('Push tab selected');
    await runAxe();
  });

  it('ag-dialog opens modal, passes axe while open, and restores focus on close', async () => {
    const mounted = mountPage('dialog');
    cleanup = mounted.dispose;
    await nextFrame();

    const trigger = document.querySelector<HTMLButtonElement>('ag-dialog ui-dialog-trigger button')!;
    const status = document.querySelector<HTMLElement>('ag-dialog [data-feedback]')!;
    await userEvent.click(trigger);
    await nextFrame();
    expect(status.textContent).toBe('Dialog open');
    await runAxe();

    const content = document.querySelector<HTMLElement>('ui-dialog-content')!;
    const header = content.shadowRoot!.querySelector('header')!;
    const body = document.createElement('p');
    body.style.height = '1500px';
    body.textContent = 'Long dialog content';
    content.append(body);
    await nextFrame();
    const top = header.getBoundingClientRect().top;
    content.scrollTop = 300;
    await nextFrame();
    expect(content.scrollTop).toBeGreaterThan(0);
    expect(Math.abs(header.getBoundingClientRect().top - top)).toBeLessThan(2);
    await page.getByRole('button', { name: 'Close dialog', exact: true }).click();
    await nextFrame();
    expect(status.textContent).toBe('Dialog closed');
    expect(document.activeElement).toBe(trigger);
    body.remove();
    await userEvent.click(trigger);
    await nextFrame();

    await page.getByRole('button', { name: 'Done' }).click();
    await nextFrame();
    expect(status.textContent).toBe('Dialog closed');
    expect(document.activeElement).toBe(trigger);
  });

  it('ag-dialog modes hide chrome while keeping a name and a visible way out', async () => {
    const mounted = mountPage('dialog');
    cleanup = mounted.dispose;
    await nextFrame();

    const host = document.querySelector<HTMLElement>('ag-dialog')!;
    const content = host.querySelector<HTMLElement>('ui-dialog-content')!;
    const close = content.querySelector<HTMLElement>('[slot="close"] button')!;
    const footer = content.querySelector<HTMLElement>('[slot="footer"]')!;
    const title = content.querySelector<HTMLElement>('ui-dialog-title')!;
    const open = () => userEvent.click(host.querySelector('ui-dialog-trigger button')!);
    const dialog = page.getByRole('dialog', { name: 'Export accessibility report' });

    host.setAttribute('mode', 'confirm');
    await open();
    await nextFrame();
    await expect.element(dialog).toBeVisible();
    expect(close.checkVisibility()).toBe(false);
    expect(footer.checkVisibility()).toBe(true);
    expect(document.activeElement?.textContent).toBe('Cancel');
    await runAxe();

    // Without footer actions the close button is the only way out, so it stays.
    footer.remove();
    await nextFrame();
    expect(close.checkVisibility()).toBe(true);
    content.append(footer);
    await nextFrame();
    expect(close.checkVisibility()).toBe(false);

    host.setAttribute('mode', 'bare');
    await nextFrame();
    await expect.element(dialog).toBeVisible();
    expect(title.parentElement).toBe(content);
    expect(content.shadowRoot!.querySelector('.title')!.getBoundingClientRect().width).toBe(1);
    expect(close.checkVisibility()).toBe(true);
    expect(footer.checkVisibility()).toBe(false);
    expect(content.getBoundingClientRect().right - close.getBoundingClientRect().right).toBeLessThan(16);
    await runAxe();

    host.removeAttribute('mode');
    await nextFrame();
    expect(close.checkVisibility()).toBe(true);
    expect(footer.checkVisibility()).toBe(true);
    await userEvent.click(close);
    await nextFrame();
    expect(content.checkVisibility()).toBe(false);
  });

  it('ag-figure supports configurable image locations, keyboard/button resizing, lightbox zoom, and smart alt resolution', async () => {
    const mounted = mountPage('figure');
    cleanup = mounted.dispose;
    await nextFrame();

    const primaryHost = document.querySelector<HTMLElement & { altStrategy: string; resolvedAlt: string; widthPercent: number }>('ag-figure')!;
    const primaryFig = primaryHost.querySelector('figure')!;
    const primaryImg = primaryHost.querySelector('img')!;
    const primaryCap = primaryHost.querySelector('figcaption')!;
    const status = primaryHost.querySelector<HTMLElement>('[data-feedback]')!;

    // Landmark & caption ARIA binding
    expect(primaryFig.getAttribute('role')).toBe('figure');
    expect(primaryCap.id).toBeTruthy();
    expect(primaryFig.getAttribute('aria-labelledby')).toBe(primaryCap.id);

    // Smart alt switches dynamically with Light/Dark <source data-alt>
    expect(primaryHost.altStrategy).toBe('author');
    expect(primaryImg.alt).toContain('Light-mode');

    await userEvent.click(document.querySelector<HTMLButtonElement>('.mode-fieldset [data-color-mode="dark"]')!);
    await nextFrame();
    expect(primaryHost.altStrategy).toBe('source');
    expect(primaryImg.alt).toContain('Dark-mode');

    await userEvent.click(document.querySelector<HTMLButtonElement>('.mode-fieldset [data-color-mode="light"]')!);
    await nextFrame();
    expect(primaryImg.alt).toContain('Light-mode');

    // Configurable image locations pass axe (including overlay placard & side-by-side start/end)
    for (const placement of ['bottom', 'start', 'end', 'overlay', 'inset', 'top'] as const) {
      await userEvent.click(document.querySelector<HTMLButtonElement>(`[data-figure-placement="${placement}"]`)!);
      await nextFrame();
      expect(primaryHost.getAttribute('placement')).toBe(placement);
      if (placement === 'overlay' || placement === 'start') {
        await runAxe();
      }
    }

    // Single-tap toolbar resizing + keyboard handle resizing + bounds
    const narrowerBtn = primaryHost.querySelector<HTMLButtonElement>('[data-figure-narrow]')!;
    const widerBtn = primaryHost.querySelector<HTMLButtonElement>('[data-figure-widen]')!;
    const resetBtn = primaryHost.querySelector<HTMLButtonElement>('[data-figure-reset]')!;
    const handle = primaryHost.querySelector<HTMLElement>('.figure-resize-handle')!;
    const readout = primaryHost.querySelector<HTMLElement>('.figure-size-readout')!;

    expect(widerBtn.getAttribute('aria-disabled')).toBe('true');
    await userEvent.click(narrowerBtn);
    await nextFrame();
    expect(primaryHost.widthPercent).toBe(90);
    expect(readout.textContent).toBe('90%');
    expect(status.textContent).toBe('Figure width: 90%');
    expect(widerBtn.getAttribute('aria-disabled')).toBe('false');

    handle.focus();
    await userEvent.keyboard('{Home}');
    await nextFrame();
    expect(primaryHost.widthPercent).toBe(40);
    expect(narrowerBtn.getAttribute('aria-disabled')).toBe('true');

    await userEvent.keyboard('{ArrowRight}');
    await nextFrame();
    expect(primaryHost.widthPercent).toBe(50);

    await userEvent.click(resetBtn);
    await nextFrame();
    expect(primaryHost.widthPercent).toBe(100);

    // Full-size native <dialog> lightbox opens, passes axe, and restores focus on close
    const zoomBtn = primaryHost.querySelector<HTMLButtonElement>('[data-figure-zoom]')!;
    await userEvent.click(zoomBtn);
    await nextFrame();
    const dialog = primaryHost.querySelector<HTMLDialogElement>('dialog.figure-lightbox')!;
    expect(dialog.open).toBe(true);
    expect(status.textContent).toBe('Full-size preview open');
    await runAxe();

    await userEvent.click(dialog.querySelector<HTMLButtonElement>('.figure-lightbox-close')!);
    await nextFrame();
    expect(dialog.open).toBe(false);
    expect(document.activeElement).toBe(zoomBtn);

    // Long description auto-linked via aria-describedby on editorial showcase figure
    const longDescDetails = document.querySelector<HTMLElement>('ag-figure details.figure-longdesc')!;
    const editorialFigure = longDescDetails.closest('ag-figure')!.querySelector('figure')!;
    expect(longDescDetails.id).toBeTruthy();
    expect(editorialFigure.getAttribute('aria-describedby')).toContain(longDescDetails.id);

    // Deduplicated alt showcase prevents redundant screen-reader speech
    const insetHost = document.querySelector<HTMLElement & { altStrategy: string }>('ag-figure[placement="inset"]')!;
    expect(insetHost.altStrategy).toBe('deduplicated');
    expect(insetHost.querySelector('img')!.alt).toBe('');

    // Decorative showcase marks picture aria-hidden and empties alt
    const decorativeHost = document.querySelector<HTMLElement & { altStrategy: string }>('ag-figure[decorative]')!;
    expect(decorativeHost.altStrategy).toBe('decorative');
    expect(decorativeHost.querySelector('img')!.alt).toBe('');
    expect(decorativeHost.querySelector('picture')!.getAttribute('aria-hidden')).toBe('true');

    // Smart synthesis: missing alt with caption -> synthesized-caption; missing alt & caption -> synthesized-filename; broken image fallback
    const synthCaptionHost = document.createElement('ag-figure') as HTMLElement & { altStrategy: string; resolvedAlt: string };
    synthCaptionHost.innerHTML = `<figure><picture><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" width="100" height="50"></picture><figcaption>Monthly accessibility audit trend</figcaption></figure>`;
    document.querySelector('main')!.append(synthCaptionHost);
    await nextFrame();
    expect(synthCaptionHost.altStrategy).toBe('synthesized-caption');
    expect(synthCaptionHost.querySelector('img')!.alt).toBe('Monthly accessibility audit trend');

    const synthFileHost = document.createElement('ag-figure') as HTMLElement & { altStrategy: string; resolvedAlt: string };
    synthFileHost.innerHTML = `<img src="/assets/solar-panel-array_2x.webp" width="100" height="50">`;
    document.querySelector('main')!.append(synthFileHost);
    await nextFrame();
    expect(synthFileHost.querySelector('figure > picture > img')).not.toBeNull();
    expect(synthFileHost.altStrategy).toBe('synthesized-filename');
    expect(synthFileHost.querySelector('img')!.alt).toBe('Solar panel array');

    // Broken image error event shows visible AAA fallback with resolved alt text
    synthFileHost.querySelector('img')!.dispatchEvent(new Event('error'));
    await nextFrame();
    expect(synthFileHost.dataset.loadState).toBe('error');
    expect(synthFileHost.querySelector('.figure-error-alt')!.textContent).toBe('Solar panel array');

    await runAxe();
  });

  it('ag-figure provides smart progressive image loading with native <progress>, fade-in, axe compliance while loading, and reduced-motion restraint', async () => {
    const mounted = mountPage('figure');
    cleanup = mounted.dispose;
    await nextFrame();

    const host = document.querySelector<
      HTMLElement & {
        loadState: string;
        loadProgress: number | null;
        reload: (opts?: { simulateMs?: number }) => Promise<void>;
      }
    >('ag-figure')!;
    const figure = host.querySelector('figure')!;
    const img = host.querySelector('img')!;
    const loader = host.querySelector<HTMLElement>('.figure-loader')!;
    const progress = host.querySelector<HTMLProgressElement>('progress.figure-progress')!;
    const status = host.querySelector<HTMLElement>('[data-feedback]')!;

    // Initially loaded cleanly with loader hidden and image visible
    expect(host.loadState).toBe('loaded');
    expect(loader.hidden).toBe(true);
    expect(figure.hasAttribute('aria-busy')).toBe(false);
    expect(parseFloat(getComputedStyle(img).opacity)).toBe(1);

    // Track progress updates during simulated progressive load
    const observedProgress: Array<number | null> = [];
    host.addEventListener('ag-loadprogress', (event: Event) => {
      observedProgress.push((event as CustomEvent<{ state: string; progress: number | null }>).detail.progress);
    });

    const loadPromise = host.reload({ simulateMs: 180 });
    await nextFrame();

    // While loading: aria-busy, visible <progress>, blurred/faded image, and zero axe violations
    expect(host.loadState).toBe('loading');
    expect(figure.getAttribute('aria-busy')).toBe('true');
    expect(loader.hidden).toBe(false);
    expect(progress.getAttribute('aria-labelledby')).toBeTruthy();
    expect(parseFloat(getComputedStyle(img).opacity)).toBe(0);
    await runAxe();

    await loadPromise;
    await nextFrame();

    // Loaded: loader hidden, aria-busy cleared, progress reached 100, status announced
    expect(host.loadState).toBe('loaded');
    expect(host.loadProgress).toBe(100);
    expect(loader.hidden).toBe(true);
    expect(figure.hasAttribute('aria-busy')).toBe(false);
    expect(status.textContent).toBe('Image loaded');
    expect(observedProgress.some(val => typeof val === 'number' && val > 0 && val < 100)).toBe(true);
    expect(observedProgress.at(-1)).toBe(100);

    // Under prefers-reduced-motion: reduce, blur and transition animations are disabled
    await commands.emulateMedia({ reducedMotion: 'reduce' });
    const reducedLoad = host.reload({ simulateMs: 60 });
    await nextFrame();
    expect(getComputedStyle(img).filter).toBe('none');
    expect(parseFloat(getComputedStyle(img).transitionDuration)).toBeLessThanOrEqual(0.01);
    await reducedLoad;
    await nextFrame();
    expect(parseFloat(getComputedStyle(img).opacity)).toBe(1);
    await runAxe();
  });
});
