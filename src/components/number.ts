import '@ui-sdk/web/slider';
import { audio, pulse, valuePitch } from '../audio';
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
  ag-number {
    --step-button-size: max(44px, var(--ag-step-size, 46px));
    display: grid;
    grid-template-columns: var(--step-button-size) minmax(0, 1fr) var(--step-button-size);
    gap: 8px;
  }
  ag-number > * {
    grid-column: 1 / -1;
    min-width: 0;
  }
  ag-number > label {
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text, currentColor);
    cursor: pointer;
  }
  ag-number > p:not([data-feedback]) {
    margin: 0;
    font-size: 0.8125rem;
    line-height: 1.55;
    color: var(--ag-text-muted, currentColor);
  }
  ag-number > button {
    grid-column: auto;
    appearance: none;
    font: inherit;
    font-size: 1.3125rem;
    line-height: 1;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    min-height: var(--step-button-size);
    padding: 0;
    margin: 0;
    cursor: pointer;
  }
  ag-number > button:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-number > button:disabled {
    cursor: default;
    opacity: .55;
  }
  ag-number > button[aria-disabled="true"]:not(:disabled) {
    cursor: default;
    color: var(--ag-text-muted, currentColor);
    border-style: dashed;
  }
  ag-number > input {
    grid-column: auto;
    appearance: textfield;
    font: inherit;
    width: 100%;
    min-height: var(--step-button-size);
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
  /* The step buttons replace the browser's small built-in spinner. */
  ag-number > input::-webkit-inner-spin-button,
  ag-number > input::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  ag-number > input[aria-invalid="true"] {
    border: 2px dashed var(--ag-error, crimson);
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

/**
 * Enhances a native `<input type="number">` with step buttons, feedback and an optional range slider.
 * The `text` attribute switches to `type="text"`, which the browser never changes on scroll or
 * silently empties, and adds the spinbutton semantics a number input otherwise provides itself.
 */
export class AccessibleNumber extends HTMLElement {
  static observedAttributes = ['slider', 'text'];

  private events?: AbortController;
  private observer?: MutationObserver;
  private status?: HTMLElement;
  private input?: HTMLInputElement;
  private sliderEl?: AccessibleNumberSlider;
  private shadow: ShadowRoot;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });
    adoptComponentSheet(this.shadow, HOST_FLEX_SHADOW_CSS);
    this.shadow.innerHTML = '<slot></slot>';
  }

  get slider(): boolean { return this.hasAttribute('slider'); }
  set slider(enabled: boolean) { this.toggleAttribute('slider', Boolean(enabled)); }
  get text(): boolean { return this.hasAttribute('text'); }
  set text(enabled: boolean) { this.toggleAttribute('text', Boolean(enabled)); }

  connectedCallback() {
    const rootNode = this.getRootNode();
    const styleRoot = rootNode instanceof ShadowRoot ? rootNode : this.ownerDocument;
    adoptComponentSheet(styleRoot, `${sharedFeedbackCss('ag-number')}\n${NUMBER_STYLES}`);

    this.events?.abort();
    this.events = new AbortController();
    this.status = this.querySelector<HTMLElement>('[data-feedback]') ?? undefined;
    const input = this.querySelector<HTMLInputElement>(':scope > input') ?? undefined;
    this.input = input;

    const options = { signal: this.events.signal };
    this.addEventListener('focusin', (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return;
      void audio.play('focus');
    }, options);

    if (!input) return;

    this.syncType();
    this.syncSliderMount();

    this.addEventListener('click', event => {
      const button = (event.target as Element).closest<HTMLButtonElement>('button[data-step]');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      this.step(Number(button.dataset.step));
    }, options);

    input.addEventListener('keydown', event => {
      // A number input handles its own keys.
      if (!this.text || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const { min, max } = this.bounds();
      const action = {
        ArrowUp: () => this.step(1),
        ArrowDown: () => this.step(-1),
        Home: Number.isFinite(min) ? () => this.commit(min) : undefined,
        End: Number.isFinite(max) ? () => this.commit(max) : undefined,
      }[event.key];
      if (!action) return;
      event.preventDefault();
      if (!this.isBlocked()) action();
    }, options);

    input.addEventListener('input', () => this.sync(), options);

    input.addEventListener('change', () => {
      const value = this.value;
      const invalid = input.validity.badInput || (value === null && input.value.trim() !== '');
      if (invalid) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
      if (value !== null) {
        const { min, max } = this.bounds();
        const clamped = Math.min(max, Math.max(min, value));
        if (clamped !== value) input.value = String(clamped);
        const range = this.sliderBounds();
        void audio.play('tick', valuePitch(clamped, range.min, range.max));
      }
      this.sync();
      this.report(invalid ? 'Enter a number' : value === null ? 'No value' : `${this.label}: ${input.value}`);
    }, options);

    this.addEventListener('numbersliderchange', (event: Event) => {
      const next = (event as CustomEvent<{ value: number }>).detail?.value;
      if (!Number.isFinite(next) || this.isBlocked() || this.value === next) return;
      this.commit(next);
    }, options);

    input.form?.addEventListener('reset', () => {
      queueMicrotask(() => {
        if (!this.isConnected) return;
        input.removeAttribute('aria-invalid');
        this.sync();
      });
    }, options);

    this.observer?.disconnect();
    this.observer = new MutationObserver(() => this.sync());
    this.observer.observe(input, { attributeFilter: ['min', 'max', 'step', 'disabled', 'readonly'] });

    // The slider's range input only exists once the SDK has upgraded it.
    queueMicrotask(() => { if (this.isConnected) this.sync(); });
  }

  disconnectedCallback() {
    this.events?.abort();
    this.observer?.disconnect();
    this.observer = undefined;
  }

  attributeChangedCallback(name: string) {
    if (!this.isConnected || !this.input) return;
    if (name === 'slider') this.syncSliderMount();
    else this.syncType();
  }

  private get label(): string {
    return this.input?.labels?.[0]?.textContent?.trim() || this.input?.getAttribute('aria-label')?.trim() || 'Value';
  }

  /** The typed number, or null when the field is empty or not a number. */
  private get value(): number | null {
    const raw = this.input?.value.trim() ?? '';
    const value = Number(raw);
    return raw !== '' && Number.isFinite(value) ? value : null;
  }

  private isBlocked(): boolean {
    return !this.input || this.input.readOnly || this.input.matches(':disabled');
  }

  private attributeNumber(name: string, fallback: number): number {
    const raw = this.input?.getAttribute(name);
    const value = raw ? Number(raw) : NaN;
    return Number.isFinite(value) ? value : fallback;
  }

  private bounds() {
    const step = this.attributeNumber('step', 1);
    return {
      min: this.attributeNumber('min', -Infinity),
      max: this.attributeNumber('max', Infinity),
      step: step > 0 ? step : 1,
    };
  }

  /** Finite limits for the range slider and the pitch of the audio cue. */
  private sliderBounds() {
    const { min, max, step } = this.bounds();
    const low = Number.isFinite(min) ? min : 0;
    return { min: low, max: Number.isFinite(max) && max > low ? max : low + 100, step };
  }

  private step(direction: number) {
    if (this.isBlocked()) return;
    const { min, step } = this.bounds();
    const value = this.value;
    const next = value === null ? (Number.isFinite(min) ? min : 0) : value + direction * step;
    this.commit(Number(next.toFixed(10)));
  }

  /** Set a value the user chose through a control, announcing it the way typing would. */
  private commit(value: number) {
    const input = this.input!;
    const { min, max } = this.bounds();
    const next = String(Math.min(max, Math.max(min, value)));
    if (input.value === next) return;
    input.value = next;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  private syncType() {
    const input = this.input!;
    const { min, step } = this.bounds();
    input.type = this.text ? 'text' : 'number';
    if (this.text) {
      input.setAttribute('role', 'spinbutton');
      // Mobile numeric keypads have no minus key, so keep the full keyboard for negative ranges.
      if (min >= 0) input.inputMode = Number.isInteger(step) ? 'numeric' : 'decimal';
      else input.removeAttribute('inputmode');
    } else {
      for (const name of ['role', 'inputmode', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow']) input.removeAttribute(name);
    }
    this.sync();
  }

  /** Bring the step buttons, text-mode semantics and slider in line with the input. */
  private sync() {
    const input = this.input;
    if (!input) return;
    const { min, max } = this.bounds();
    const value = this.value;

    if (this.text) {
      const state = { 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value };
      for (const [name, number] of Object.entries(state)) {
        if (number !== null && Number.isFinite(number)) input.setAttribute(name, String(number));
        else input.removeAttribute(name);
      }
    }

    const blocked = this.isBlocked();
    this.querySelectorAll<HTMLButtonElement>(':scope > button[data-step]').forEach(button => {
      const atBound = value !== null && (Number(button.dataset.step) < 0 ? value <= min : value >= max);
      button.disabled = blocked;
      // aria-disabled keeps focus on a button that has just reached a limit.
      button.setAttribute('aria-disabled', String(blocked || atBound));
    });

    const range = this.sliderBounds();
    this.sliderEl?.configure({
      ...range,
      value: value ?? range.min,
      label: this.label,
      disabled: input.matches(':disabled'),
      readOnly: input.readOnly,
    });
  }

  private syncSliderMount() {
    if (!this.slider) {
      this.sliderEl?.remove();
      this.sliderEl = undefined;
      return;
    }
    this.sliderEl ??= this.querySelector<AccessibleNumberSlider>('ag-number-slider')
      ?? document.createElement('ag-number-slider') as AccessibleNumberSlider;
    this.sync();
    const anchor = this.querySelector(':scope > button[data-step="1"]') ?? this.input!;
    if (this.sliderEl.previousElementSibling !== anchor) anchor.after(this.sliderEl);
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
