import '@ui-sdk/web/slider';
import '@ui-sdk/web/field';
import { audio, pulse, valuePitch } from '../audio';
import { adoptComponentSheet } from './styles';
import './repeat-button';

let nextId = 0;

const SLIDER_STYLES = `
:host {
  display: block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  color: var(--ag-text, currentColor);
  font-family: var(--ag-font-body, inherit);
}
*,
*::before,
*::after {
  box-sizing: border-box;
}
ui-field {
  display: block;
  min-width: 0;
  max-width: 100%;
}
ui-slider {
  --step-button-size: max(44px, var(--ag-step-size, 46px));
  display: grid;
  /* The third column takes any readout width beyond the plus button, so the buttons never resize. */
  grid-template-columns: var(--step-button-size) minmax(0, 1fr) auto var(--step-button-size);
  column-gap: clamp(12px, 3vw, 28px);
  row-gap: 8px;
  align-items: center;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
ui-field-label[as-child] {
  display: contents;
}
label[data-slot="field-label"],
ui-field-label > label {
  grid-column: 1 / 3;
  grid-row: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 0.875rem;
  font-weight: 550;
  line-height: 1.4;
  margin: 0;
  cursor: pointer;
  color: var(--ag-text, currentColor);
}
.slider-output {
  grid-column: 3 / 5;
  grid-row: 1;
  justify-self: end;
  font-family: var(--ag-font-heading, inherit);
  font-size: clamp(1.25rem, 3.5vw, 2.25rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  white-space: nowrap;
  text-align: end;
  color: var(--ag-text, currentColor);
}
/* Invisible zeros hold the width of the longest value without adding visible or spoken text. */
.slider-output::after {
  content: attr(data-widest);
  display: block;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  white-space: pre;
}
.step-button {
  grid-row: 2;
  appearance: none;
  font: inherit;
  font-size: 1.5rem;
  line-height: 1;
  color: var(--ag-text, currentColor);
  background: var(--ag-surface-muted, color-mix(in srgb, currentColor 10%, transparent));
  border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
  border-radius: var(--ag-radius-control, 4px);
  width: var(--step-button-size);
  min-height: var(--step-button-size);
  padding: 0;
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}
ag-repeat-button {
  display: contents;
}
.step-button:hover:not(:disabled):not([aria-disabled="true"]) {
  background: var(--ag-accent-soft, color-mix(in srgb, currentColor 16%, transparent));
  border-color: var(--ag-accent, currentColor);
}
.step-button:disabled {
  cursor: default;
  opacity: 0.55;
}
.step-button[aria-disabled="true"] {
  cursor: default;
  opacity: 1;
  color: var(--ag-text-muted, color-mix(in srgb, currentColor 70%, transparent));
  background: var(--ag-surface-muted, color-mix(in srgb, currentColor 8%, transparent));
  border-style: dashed;
}
[data-step="minus"] {
  grid-column: 1;
}
[data-step="plus"] {
  grid-column: 4;
}
ui-slider-control {
  grid-column: 2 / 4;
  grid-row: 2;
  display: flex;
  align-items: center;
  height: 46px;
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
  grid-column: 2 / 4;
  grid-row: 3;
  position: relative;
  display: flex;
  justify-content: space-between;
  margin: 0;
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
.slider-zero {
  position: absolute;
  left: var(--ag-zero-position);
  top: 0;
  padding-top: 10px;
  transform: translateX(-50%);
  pointer-events: none;
}
.slider-zero::before {
  content: '';
  position: absolute;
  left: 50%;
  top: -5px;
  height: 10px;
  border-left: 2px solid currentColor;
  transform: translateX(-50%);
}
ui-field-description[as-child] {
  display: contents;
}
p[data-slot="field-description"],
ui-field-description > p {
  margin: 14px 0 0;
  font-size: 0.8125rem;
  line-height: 1.6;
  color: var(--ag-text-muted, currentColor);
}
:focus-visible,
ui-slider-thumb:has(:focus-visible) {
  outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
  outline-offset: var(--ag-focus-offset, 3px);
}
.step-button,
ui-slider-thumb {
  scroll-margin-block: 20px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  margin: 0;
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
  .step-button[aria-disabled="true"] {
    color: GrayText;
    border-style: dashed;
  }
  :focus-visible,
  ui-slider-thumb:has(:focus-visible) {
    outline-color: Highlight;
  }
}
`;

/** An encapsulated, form-associated Shadow DOM slider composed from UI SDK's slider. */
export class AccessibleSlider extends HTMLElement {
  static formAssociated = true;
  static observedAttributes = ['label', 'min', 'max', 'step', 'disabled', 'read-only', 'name', 'form', 'unit',
    'repeat-after', 'repeat-rate', 'shift-rate', 'alt-rate', 'ctrl-rate'];

  private internals = this.attachInternals();
  private root = this.attachShadow({ mode: 'open' });
  private events?: AbortController;
  private built = false;
  private current = 0;
  private initialValue = 50;
  private formDisabled = false;
  private buttonChange = false;
  private slider!: HTMLElementTagNameMap['ui-slider'];
  private labelEl!: HTMLLabelElement;
  private output!: HTMLOutputElement;
  private minus!: HTMLButtonElement;
  private plus!: HTMLButtonElement;
  private scale!: HTMLElement;
  private announcement!: HTMLElement;

  connectedCallback() {
    if (!this.built) this.build();
    this.events = new AbortController();
    const options = { signal: this.events.signal };
    this.slider.addEventListener('valuechange', event => {
      if (event.defaultPrevented) return;
      const value = Number(event.detail.value);
      // SDK events are cancellable requests. Wait for other listeners before feedback.
      queueMicrotask(() => {
        if (event.defaultPrevented || !this.isConnected) return;
        const changed = value !== this.current;
        this.current = value;
        this.refresh();
        if (changed && event.detail.reason !== 'reset') {
          pulse(this.output);
          void audio.play('tick', valuePitch(value, this.min, this.max));
          this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        }
        if (this.buttonChange) this.announcement.textContent = `${this.label}: ${this.formatted}`;
        this.buttonChange = false;
      });
    }, options);
    this.slider.addEventListener('valuecommit', () => {
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }, options);
    this.root.addEventListener('focusin', (event: Event) => {
      const focusEvent = event as FocusEvent;
      if (
        focusEvent.relatedTarget instanceof Node
        && (this.contains(focusEvent.relatedTarget) || this.root.contains(focusEvent.relatedTarget))
      ) return;
      void audio.play('focus');
    }, options);
    this.minus.addEventListener('action', () => this.nudge(-1), options);
    this.plus.addEventListener('action', () => this.nudge(1), options);
    this.refresh();
  }

  disconnectedCallback() { this.events?.abort(); }
  attributeChangedCallback() { if (this.built) this.configure(); }

  formResetCallback() {
    if (!this.built) return;
    this.slider.value = this.initialValue;
    this.current = Number(this.slider.value);
    this.refresh();
  }

  formDisabledCallback(disabled: boolean) {
    this.formDisabled = disabled;
    if (this.built) this.configure();
  }

  override focus(options?: FocusOptions) {
    this.root.querySelector<HTMLElement>('input[type="range"]')?.focus(options);
  }

  get label() { return this.getAttribute('label') || 'Value'; }
  get min() { const value = Number(this.getAttribute('min') ?? 0); return Number.isFinite(value) ? value : 0; }
  get max() { const value = Number(this.getAttribute('max') ?? 100); return Number.isFinite(value) && value > this.min ? value : this.min + 100; }
  get step() { const value = Number(this.getAttribute('step') ?? 1); return Number.isFinite(value) && value > 0 ? value : 1; }
  get value() { return this.built ? Number(this.slider.value) : Number(this.getAttribute('value') ?? 50); }
  set value(value: number) {
    if (!Number.isFinite(value)) return;
    if (!this.built) { this.setAttribute('value', String(value)); return; }
    this.slider.api.setValue(value);
  }
  private formatValue(value: number, minimumFractionDigits = 0) {
    return `${new Intl.NumberFormat(undefined, { minimumFractionDigits, maximumFractionDigits: 8 }).format(value)}${this.getAttribute('unit') || ''}`;
  }
  /** Both limits at the finest step precision, with every digit as a zero, one per line. */
  private get widestValue() {
    const decimals = Math.max(...[this.min, this.max, this.step].map(value => {
      const fraction = value.toFixed(8).replace(/0+$/, '').split('.')[1];
      return fraction.length;
    }));
    return [this.min, this.max]
      .map(value => this.formatValue(value, decimals).replace(/\p{Nd}/gu, new Intl.NumberFormat().format(0)))
      .join('\n');
  }
  private get formatted() { return this.formatValue(this.current); }

  private build() {
    const id = `ag-slider-${++nextId}`;
    const rawInitial = Number(this.getAttribute('value') ?? 50);
    this.initialValue = Number.isFinite(rawInitial) ? rawInitial : 50;
    adoptComponentSheet(this.root, SLIDER_STYLES);
    this.root.innerHTML = `
      <ui-field>
        <ui-slider default-value="${this.initialValue}" min="${this.min}" max="${this.max}" step="${this.step}" aria-labelledby="${id}-label">
          <ui-field-label as-child><label id="${id}-label"></label></ui-field-label>
          <output class="slider-output" id="${id}-output" aria-live="off"></output>
          <ag-repeat-button><button type="button" class="step-button" data-step="minus"><span aria-hidden="true">−</span></button></ag-repeat-button>
          <ui-slider-control>
            <ui-slider-track>
              <ui-slider-indicator></ui-slider-indicator>
              <ui-slider-thumb></ui-slider-thumb>
            </ui-slider-track>
          </ui-slider-control>
          <ag-repeat-button><button type="button" class="step-button" data-step="plus"><span aria-hidden="true">+</span></button></ag-repeat-button>
          <p class="slider-scale" aria-hidden="true"><span data-min></span><span class="slider-zero" hidden>0</span><span data-max></span></p>
        </ui-slider>
        <ui-field-description as-child><p id="${id}-desc">Drag the handle, use the minus and plus buttons, or press the arrow keys. Hold a button to repeat; Shift or Alt slows repetition and Ctrl speeds it up. Home and End jump to the limits.</p></ui-field-description>
        <p class="sr-only" role="status" aria-live="polite" aria-atomic="true" data-announcement></p>
      </ui-field>`;
    this.slider = this.root.querySelector('ui-slider')!;
    this.labelEl = this.root.querySelector<HTMLLabelElement>(`#${id}-label`)!;
    this.output = this.root.querySelector<HTMLOutputElement>('output')!;
    this.minus = this.root.querySelector('[data-step="minus"]')!;
    this.plus = this.root.querySelector('[data-step="plus"]')!;
    this.scale = this.root.querySelector('.slider-scale')!;
    this.announcement = this.root.querySelector('[data-announcement]')!;
    this.current = Number(this.slider.value);
    this.built = true;
    this.configure();
    queueMicrotask(() => {
      if (!this.isConnected) return;
      this.syncOutputFor();
    });
  }

  private syncOutputFor() {
    const rangeInput = this.root.querySelector<HTMLInputElement>('input[type="range"]');
    if (rangeInput?.id && this.output.getAttribute('for') !== rangeInput.id) {
      this.output.setAttribute('for', rangeInput.id);
    }
  }

  private syncFormValue() {
    const isDisabled = this.hasAttribute('disabled') || this.formDisabled || this.matches(':disabled');
    this.internals.setFormValue(isDisabled ? null : String(this.current));
  }

  private configure() {
    for (const button of this.root.querySelectorAll('ag-repeat-button')) {
      for (const attribute of ['repeat-after', 'repeat-rate', 'shift-rate', 'alt-rate', 'ctrl-rate']) {
        const value = this.getAttribute(attribute);
        if (value === null) button.removeAttribute(attribute);
        else button.setAttribute(attribute, value);
      }
    }
    for (const attribute of ['min', 'max', 'step', 'read-only']) {
      const value = this.getAttribute(attribute);
      if (value === null) this.slider.removeAttribute(attribute);
      else this.slider.setAttribute(attribute, value);
    }
    const disabled = this.hasAttribute('disabled') || this.formDisabled;
    if (disabled) this.slider.setAttribute('disabled', '');
    else this.slider.removeAttribute('disabled');

    this.labelEl.textContent = this.label;
    this.slider.format = value => this.formatValue(value);
    this.output.dataset.widest = this.widestValue;
    this.minus.setAttribute('aria-label', `Decrease ${this.label.toLowerCase()}`);
    this.plus.setAttribute('aria-label', `Increase ${this.label.toLowerCase()}`);
    this.root.querySelector('[data-min]')!.textContent = `${this.min}${this.getAttribute('unit') || ''}`;
    this.root.querySelector('[data-max]')!.textContent = `${this.max}${this.getAttribute('unit') || ''}`;
    const segments = Math.min(20, Math.max(1, Math.floor((this.max - this.min) / this.step)));
    this.scale.style.setProperty('--ag-tick-segments', String(segments));
    const zero = this.scale.querySelector<HTMLElement>('.slider-zero')!;
    zero.hidden = !(this.min < 0 && this.max > 0);
    this.scale.style.setProperty('--ag-zero-position', `${-this.min / (this.max - this.min) * 100}%`);
    this.current = Number(this.slider.value);
    this.refresh();
  }

  private refresh() {
    this.output.textContent = this.formatted;
    this.syncOutputFor();
    const blocked = this.hasAttribute('disabled') || this.formDisabled || this.hasAttribute('read-only') || this.matches(':disabled') || this.slider.matches(':disabled');
    const lastStep = this.min + Math.floor((this.max - this.min) / this.step + 1e-9) * this.step;
    // aria-disabled retains focus at bounds and the click handler enforces it.
    this.minus.setAttribute('aria-disabled', String(blocked || this.current <= this.min));
    this.plus.setAttribute('aria-disabled', String(blocked || this.current >= lastStep - 1e-9));
    this.minus.disabled = blocked;
    this.plus.disabled = blocked;
    this.syncFormValue();
  }

  private nudge(direction: number) {
    if (this.slider.matches(':disabled') || this.hasAttribute('disabled') || this.formDisabled || this.hasAttribute('read-only')) return;
    const button = direction < 0 ? this.minus : this.plus;
    if (button.getAttribute('aria-disabled') === 'true') return;
    const before = this.value;
    this.buttonChange = true;
    const accepted = this.slider.api.setValue(Number((before + direction * this.step).toFixed(10)));
    if (!accepted) this.buttonChange = false;
    queueMicrotask(() => {
      if (accepted && this.value !== before) this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    });
  }
}

customElements.define('ag-slider', AccessibleSlider);
declare global { interface HTMLElementTagNameMap { 'ag-slider': AccessibleSlider } }
