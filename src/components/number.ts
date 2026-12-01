import '@ui-sdk/web/number-input';
import '@ui-sdk/web/field';
import '@ui-sdk/web/slider';
import { audio, pulse, valuePitch } from '../audio';
import { afterChange } from './feedback';
import { adoptComponentSheet, HOST_FLEX_SHADOW_CSS, sharedFeedbackCss } from './styles';

interface NumberSliderConfig {
  min: number;
  max: number;
  step: number;
  value: number;
  label: string;
  disabled: boolean;
  readOnly: boolean;
}

const NUMBER_SLIDER_STYLES = `
:host {
  display: block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  margin-top: 10px;
  padding-inline: 22px;
  box-sizing: border-box;
  color: var(--ag-text, currentColor);
  font-family: var(--ag-font-body, inherit);
}
*,
*::before,
*::after {
  box-sizing: border-box;
}
ui-slider {
  display: block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
ui-slider-control {
  display: flex;
  align-items: center;
  height: 44px;
  min-width: 0;
  width: 100%;
  cursor: pointer;
  /* Override the SDK's inline touch-action:none so vertical scrolling and pinch zoom work. */
  touch-action: pan-y pinch-zoom !important;
  position: relative;
}
ui-slider-track {
  display: block;
  position: relative;
  width: 100%;
  height: 6px;
  border-radius: var(--ag-radius-small, 3px);
  background: var(--ag-track, color-mix(in srgb, currentColor 22%, transparent));
  border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
}
ui-slider-indicator {
  position: absolute;
  height: 100%;
  background: var(--ag-accent, currentColor);
  border-radius: inherit;
}
ui-slider-thumb {
  display: block;
  position: absolute;
  width: 44px;
  height: 44px;
  top: 50%;
  border-radius: var(--ag-radius-round, 999px);
  background: transparent;
}
ui-slider-thumb::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 24px;
  height: 24px;
  border-radius: inherit;
  background: var(--ag-surface, var(--ag-background, Canvas));
  border: 6px solid var(--ag-accent, currentColor);
  box-shadow: 0 0 0 4px var(--ag-surface, transparent);
  pointer-events: none;
}
ui-slider-thumb[data-dragging]::before {
  border-color: var(--ag-accent-hover, var(--ag-accent, currentColor));
}
.slider-scale {
  position: relative;
  display: flex;
  justify-content: space-between;
  margin: 6px 0 0;
  padding-top: 10px;
  font-family: var(--ag-font-mono, ui-monospace, monospace);
  font-size: 0.75rem;
  color: var(--ag-text-muted, currentColor);
}
.slider-scale::before {
  content: '';
  position: absolute;
  inset-inline: 0;
  top: 0;
  height: 5px;
  pointer-events: none;
  background-image:
    linear-gradient(
      to left,
      var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent)) 0 1px,
      transparent 1px
    ),
    repeating-linear-gradient(
      to right,
      var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent)) 0 1px,
      transparent 1px calc(100% / var(--ag-tick-segments, 20))
    );
}
:focus-visible,
ui-slider-thumb:has(:focus-visible) {
  outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
  outline-offset: var(--ag-focus-offset, 3px);
}
ui-slider-thumb {
  scroll-margin-block: 20px;
}
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}
@media (forced-colors: active) {
  ui-slider-track,
  ui-slider-indicator,
  ui-slider-thumb {
    forced-color-adjust: none;
    background: Canvas;
    border: 1px solid ButtonText;
  }
  ui-slider-indicator {
    background: Highlight;
  }
  ui-slider-thumb {
    background: transparent;
    border: none;
  }
  ui-slider-thumb::before {
    forced-color-adjust: none;
    background: Canvas;
    border-color: ButtonText;
  }
  :focus-visible,
  ui-slider-thumb:has(:focus-visible) {
    outline-color: Highlight;
  }
}
`;

const NUMBER_STYLES = `@layer ag-components {
  ag-number ui-number-input {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ag-number ui-number-input-group {
    display: flex;
    gap: 8px;
    align-items: stretch;
  }
  ag-number ui-number-input-group button {
    appearance: none;
    font: inherit;
    font-size: 1.3125rem;
    line-height: 1;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    width: 44px;
    min-width: 44px;
    min-height: max(44px, var(--ag-step-size, 46px));
    padding: 0;
    margin: 0;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  ag-number ui-number-input-group button:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-number ui-number-input-group button:disabled {
    cursor: default;
    opacity: .55;
  }
  ag-number ui-number-input-control {
    min-width: 0;
    flex: 1;
  }
  ag-number input {
    font: inherit;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    min-height: max(44px, var(--ag-step-size, 46px));
    padding: 10px 12px;
    margin: 0;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    text-align: center;
    font-variant-numeric: tabular-nums;
    font-size: max(16px, var(--ag-control-font-size, 1rem));
  }
  ag-number ag-number-slider {
    display: block;
    width: 100%;
    min-width: 0;
    max-width: 100%;
  }
}`;

function escapeAttr(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 8 }).format(value);
}

/** Encapsulated Shadow DOM slider companion synced with an outer `ag-number`. */
class AccessibleNumberSlider extends HTMLElement {
  private root = this.attachShadow({ mode: 'open' });
  private built = false;
  private syncing = false;
  private events?: AbortController;
  private sliderEl!: HTMLElementTagNameMap['ui-slider'];
  private thumbEl!: HTMLElement;
  private scaleEl!: HTMLElement;
  private minBound = 0;
  private maxBound = 100;
  private currentConfig: NumberSliderConfig = {
    min: 0,
    max: 100,
    step: 1,
    value: 0,
    label: 'Value',
    disabled: false,
    readOnly: false,
  };

  connectedCallback() {
    if (!this.built) this.build(this.currentConfig);
    this.events?.abort();
    this.events = new AbortController();
    this.sliderEl.addEventListener('valuechange', event => {
      if (event.defaultPrevented || this.syncing) return;
      const next = Number(event.detail.value);
      if (!Number.isFinite(next)) return;
      queueMicrotask(() => {
        if (event.defaultPrevented || !this.isConnected || this.syncing) return;
        this.dispatchEvent(new CustomEvent('numbersliderchange', { detail: { value: next }, bubbles: true }));
      });
    }, { signal: this.events.signal });
  }

  disconnectedCallback() {
    this.events?.abort();
  }

  configure(config: NumberSliderConfig) {
    this.currentConfig = config;
    this.minBound = config.min;
    this.maxBound = config.max;
    if (!this.built) {
      this.build(config);
      return;
    }

    this.syncing = true;
    try {
      this.sliderEl.setAttribute('min', String(config.min));
      this.sliderEl.setAttribute('max', String(config.max));
      this.sliderEl.setAttribute('step', String(config.step));
      if (config.disabled) this.sliderEl.setAttribute('disabled', '');
      else this.sliderEl.removeAttribute('disabled');
      if (config.readOnly) this.sliderEl.setAttribute('read-only', '');
      else this.sliderEl.removeAttribute('read-only');

      this.applyAccessibleName(config.label);
      this.sliderEl.format = formatNumber;

      this.root.querySelector('[data-min]')!.textContent = formatNumber(config.min);
      this.root.querySelector('[data-max]')!.textContent = formatNumber(config.max);
      const segments = Math.min(20, Math.max(1, Math.floor((config.max - config.min) / config.step)));
      this.scaleEl.style.setProperty('--ag-tick-segments', String(segments));

      const clamped = Math.min(config.max, Math.max(config.min, config.value));
      if (Number(this.sliderEl.value) !== clamped) {
        if (this.sliderEl.api) this.sliderEl.api.setValue(clamped);
        else this.sliderEl.value = clamped;
      }
    } finally {
      this.syncing = false;
    }
  }

  setValueSilent(value: number) {
    const clamped = Math.min(this.maxBound, Math.max(this.minBound, value));
    this.currentConfig = { ...this.currentConfig, value: clamped };
    if (!this.built) return;
    if (Number(this.sliderEl.value) === clamped) return;
    this.syncing = true;
    try {
      if (this.sliderEl.api) this.sliderEl.api.setValue(clamped);
      else this.sliderEl.value = clamped;
    } finally {
      this.syncing = false;
    }
  }

  private applyAccessibleName(label: string) {
    this.sliderEl.setAttribute('aria-label', label);
    this.thumbEl.setAttribute('aria-label', label);
    const rangeInput = this.root.querySelector<HTMLInputElement>('input[type="range"]');
    if (rangeInput && rangeInput.getAttribute('aria-label') !== label) {
      rangeInput.setAttribute('aria-label', label);
    }
  }

  private build(config: NumberSliderConfig) {
    this.minBound = config.min;
    this.maxBound = config.max;
    const clamped = Math.min(config.max, Math.max(config.min, config.value));
    const safeLabel = escapeAttr(config.label);
    const segments = Math.min(20, Math.max(1, Math.floor((config.max - config.min) / config.step)));

    adoptComponentSheet(this.root, NUMBER_SLIDER_STYLES);
    this.root.innerHTML = `
      <ui-slider default-value="${clamped}" min="${config.min}" max="${config.max}" step="${config.step}" aria-label="${safeLabel}"${config.disabled ? ' disabled' : ''}${config.readOnly ? ' read-only' : ''}>
        <ui-slider-control>
          <ui-slider-track>
            <ui-slider-indicator></ui-slider-indicator>
            <ui-slider-thumb aria-label="${safeLabel}"></ui-slider-thumb>
          </ui-slider-track>
        </ui-slider-control>
      </ui-slider>
      <p class="slider-scale" aria-hidden="true"><span data-min></span><span data-max></span></p>`;

    this.sliderEl = this.root.querySelector('ui-slider')!;
    this.thumbEl = this.root.querySelector('ui-slider-thumb')!;
    this.scaleEl = this.root.querySelector('.slider-scale')!;
    this.sliderEl.format = formatNumber;
    this.root.querySelector('[data-min]')!.textContent = formatNumber(config.min);
    this.root.querySelector('[data-max]')!.textContent = formatNumber(config.max);
    this.scaleEl.style.setProperty('--ag-tick-segments', String(segments));
    this.built = true;

    queueMicrotask(() => {
      if (this.isConnected) this.applyAccessibleName(this.currentConfig.label);
    });
  }
}

if (!customElements.get('ag-number-slider')) {
  customElements.define('ag-number-slider', AccessibleNumberSlider);
}

/** Accessible number input wrapper with optional Shadow DOM range slider sync. */
export class AccessibleNumber extends HTMLElement {
  static observedAttributes = ['slider'];

  private events?: AbortController;
  private observer?: MutationObserver;
  private status?: HTMLElement;
  private control?: HTMLElementTagNameMap['ui-number-input'];
  private input?: HTMLInputElement;
  private sliderEl?: AccessibleNumberSlider;
  private shadow: ShadowRoot;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });
    adoptComponentSheet(this.shadow, HOST_FLEX_SHADOW_CSS);
    this.shadow.innerHTML = '<slot></slot>';
  }

  get slider(): boolean {
    return this.hasAttribute('slider');
  }

  set slider(enabled: boolean) {
    this.toggleAttribute('slider', Boolean(enabled));
  }

  connectedCallback() {
    const rootNode = this.getRootNode();
    const styleRoot = rootNode instanceof ShadowRoot ? rootNode : this.ownerDocument;
    adoptComponentSheet(styleRoot, `${sharedFeedbackCss('ag-number')}\n${NUMBER_STYLES}`);

    this.events?.abort();
    this.events = new AbortController();
    this.observer?.disconnect();
    this.observer = undefined;

    this.status = this.querySelector<HTMLElement>('[data-feedback]') ?? undefined;
    const control = this.querySelector('ui-number-input');
    this.control = control ?? undefined;
    this.input = control?.querySelector('input') ?? undefined;

    const options = { signal: this.events.signal };
    this.addEventListener('focusin', (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return;
      void audio.play('focus');
    }, options);

    if (!control) return;

    this.syncSpinbuttonFromControl();
    this.syncSliderMount();

    control.addEventListener('valuechange', event => afterChange(event, () => {
      const value = event.detail.value;
      this.syncSpinbutton(value);
      if (value !== null && Number.isFinite(value)) {
        this.sliderEl?.setValueSilent(value);
      }
      const label = this.getLabelText();
      this.report(value === null ? 'No value' : `${label}: ${value}`);
      if (value !== null) {
        const { min, max } = this.getNumericBounds();
        void audio.play('tick', valuePitch(value, min, max));
      }
    }), options);

    this.addEventListener('numbersliderchange', (event: Event) => {
      const next = (event as CustomEvent<{ value: number }>).detail?.value;
      if (!Number.isFinite(next) || this.isBlocked()) return;
      if (control.value === next) return;
      if (control.api) control.api.setValue(next);
      else control.value = next;
    }, options);

    const form = this.closest('form');
    form?.addEventListener('reset', () => {
      queueMicrotask(() => {
        if (!this.isConnected) return;
        this.syncSpinbuttonFromControl();
        this.syncSliderProps();
      });
    }, options);

    const field = control.closest('ui-field');
    this.observer = new MutationObserver(() => {
      this.syncSpinbuttonFromControl();
      this.syncSliderProps();
    });
    this.observer.observe(control, {
      attributes: true,
      attributeFilter: ['min', 'max', 'step', 'disabled', 'read-only'],
    });
    if (field) {
      this.observer.observe(field, {
        attributes: true,
        attributeFilter: ['disabled'],
      });
    }

    queueMicrotask(() => {
      if (!this.isConnected) return;
      this.syncSpinbuttonFromControl();
      this.syncSliderProps();
    });
  }

  disconnectedCallback() {
    this.events?.abort();
    this.observer?.disconnect();
    this.observer = undefined;
  }

  attributeChangedCallback(name: string) {
    if (name === 'slider' && this.isConnected) {
      this.syncSliderMount();
    }
  }

  private getLabelText(): string {
    return this.querySelector('ui-field-label > label, ui-field-label, label')?.textContent?.trim()
      || this.input?.getAttribute('aria-label')?.trim()
      || 'Value';
  }

  private isBlocked(): boolean {
    const control = this.control;
    if (!control) return false;
    const field = control.closest('ui-field');
    return control.hasAttribute('disabled')
      || control.hasAttribute('read-only')
      || Boolean(field?.hasAttribute('disabled'))
      || control.matches(':disabled');
  }

  private getNumericBounds() {
    const control = this.control;
    const rawMin = Number(control?.getAttribute('min'));
    const min = control?.hasAttribute('min') && Number.isFinite(rawMin) ? rawMin : 0;
    const rawMax = Number(control?.getAttribute('max'));
    const max = control?.hasAttribute('max') && Number.isFinite(rawMax) && rawMax > min ? rawMax : min + 100;
    const rawStep = Number(control?.getAttribute('step'));
    const step = control?.hasAttribute('step') && Number.isFinite(rawStep) && rawStep > 0 ? rawStep : 1;
    return { min, max, step };
  }

  private getCurrentValue(min: number): number {
    const control = this.control;
    if (!control) return min;
    const sdkValue = control.value;
    if (sdkValue !== undefined && sdkValue !== null && Number.isFinite(Number(sdkValue))) {
      return Number(sdkValue);
    }
    const attrValue = control.getAttribute('value') ?? control.getAttribute('default-value') ?? this.input?.value;
    const parsed = attrValue !== null && attrValue !== undefined && attrValue !== '' ? Number(attrValue) : min;
    return Number.isFinite(parsed) ? parsed : min;
  }

  private syncSpinbuttonFromControl() {
    const control = this.control;
    if (!control) return;
    const raw = control.value !== undefined
      ? control.value
      : (() => {
        const attr = control.getAttribute('value') ?? control.getAttribute('default-value');
        return attr !== null && attr !== '' ? Number(attr) : null;
      })();
    this.syncSpinbutton(raw !== null && Number.isFinite(Number(raw)) ? Number(raw) : null);
  }

  private syncSpinbutton(value: number | null) {
    const input = this.input;
    const control = this.control;
    if (!input || !control) return;
    input.setAttribute('role', 'spinbutton');
    const min = control.getAttribute('min');
    const max = control.getAttribute('max');
    if (min !== null) input.setAttribute('aria-valuemin', min);
    else input.removeAttribute('aria-valuemin');
    if (max !== null) input.setAttribute('aria-valuemax', max);
    else input.removeAttribute('aria-valuemax');
    if (value === null || !Number.isFinite(value)) input.removeAttribute('aria-valuenow');
    else input.setAttribute('aria-valuenow', String(value));
  }

  private syncSliderMount() {
    const control = this.control;
    if (!control) return;

    if (!this.slider) {
      this.sliderEl?.remove();
      this.sliderEl = undefined;
      return;
    }

    let sliderEl = this.sliderEl ?? this.querySelector<AccessibleNumberSlider>('ag-number-slider') ?? undefined;
    if (!sliderEl) {
      sliderEl = document.createElement('ag-number-slider') as AccessibleNumberSlider;
    }
    this.sliderEl = sliderEl;
    this.syncSliderProps();
    if (sliderEl.previousElementSibling !== control) {
      control.insertAdjacentElement('afterend', sliderEl);
    }
  }

  private syncSliderProps() {
    const control = this.control;
    if (!control || !this.sliderEl) return;
    const { min, max, step } = this.getNumericBounds();
    const field = control.closest('ui-field');
    const disabled = control.hasAttribute('disabled') || Boolean(field?.hasAttribute('disabled')) || control.matches(':disabled');
    const readOnly = control.hasAttribute('read-only');
    this.sliderEl.configure({
      min,
      max,
      step,
      value: this.getCurrentValue(min),
      label: this.getLabelText(),
      disabled,
      readOnly,
    });
  }

  private report(text: string) {
    if (this.status) this.status.textContent = text;
    pulse(this);
    this.dispatchEvent(new CustomEvent('feedback', { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get('ag-number')) {
  customElements.define('ag-number', AccessibleNumber);
}

declare global {
  interface HTMLElementTagNameMap {
    'ag-number': AccessibleNumber;
  }
}
