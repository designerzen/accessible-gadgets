import '@ui-sdk/web/slider';
import '@ui-sdk/web/field';
import { audio, pulse, valuePitch } from '../audio';
import { adoptComponentSheet } from './styles';
import './repeat-button';

const INLINE_UNIT_MAX_LENGTH = 2;
const TIGHT_UNIT_RE = /^[%°′″]/;
/** Value changes that come from code or a form rather than from the person. */
const SILENT_REASONS = new Set(['imperative', 'reset', 'restore']);

let nextId = 0;

const SLIDER_STYLES = `
:host {
  display: block;
  width: 100%;
  /* The readout and compact layout size to the slider, not the viewport. */
  container: ag-slider / inline-size;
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
.slider-panel {
  min-inline-size: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.slider-heading { display: none; }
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
  display: inline-flex;
  align-items: baseline;
  justify-content: flex-end;
  column-gap: 0.18em;
  min-width: 0;
  max-width: 100%;
  font-family: var(--ag-font-heading, inherit);
  font-size: clamp(1.25rem, 6cqi, 2.25rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  color: var(--ag-text, currentColor);
}
.slider-output[data-unit-tight] {
  column-gap: 0;
}
.slider-output[data-unit-layout="below"] {
  flex-direction: column;
  align-items: flex-end;
  row-gap: 4px;
}
.slider-value {
  display: block;
  white-space: nowrap;
  text-align: end;
}
/* Invisible zeros hold the width of the longest number without adding visible or spoken text. */
.slider-value::after {
  content: attr(data-widest);
  display: block;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  white-space: pre;
}
.slider-unit {
  font-family: var(--ag-font-body, inherit);
  font-size: 0.55em;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.15;
  color: var(--ag-text-muted, currentColor);
  white-space: nowrap;
}
.slider-output[data-unit-tight] .slider-unit {
  font-family: inherit;
  font-size: 1em;
  font-weight: inherit;
  letter-spacing: inherit;
  line-height: 1;
  color: inherit;
}
.slider-output[data-unit-layout="below"] .slider-unit {
  font-family: var(--ag-font-mono, ui-monospace, monospace);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.2;
  white-space: normal;
  text-align: end;
  overflow-wrap: anywhere;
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
  /* The thumb is centred on the track's ends, so inset the track by its radius (24px ring plus
     4px halo) to keep it off the step buttons at the minimum and maximum. */
  padding-inline: var(--ag-thumb-inset, 16px);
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
  margin: 0 var(--ag-thumb-inset, 16px);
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
/* Vertical faders keep their full hit targets while occupying a narrow channel strip. */
:host([orientation="vertical"]) {
  width: var(--ag-slider-width, 180px);
}
:host([orientation="vertical"]) .slider-panel {
  padding: 12px;
  border: 2px groove var(--ag-control-border, currentColor);
}
:host([orientation="vertical"]) .slider-heading {
  display: block;
  max-width: 100%;
  padding-inline: 4px;
  overflow-wrap: anywhere;
  font-family: var(--ag-font-heading, inherit);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.3;
}
:host([orientation="vertical"]) ui-slider {
  grid-template-columns: repeat(2, minmax(44px, 1fr));
  column-gap: 10px;
  row-gap: 14px;
}
:host([orientation="vertical"]) ui-slider-control {
  grid-column: 1 / -1;
  grid-row: 1;
  justify-content: center;
  height: var(--ag-slider-height, 360px);
  padding-block: 22px;
  padding-inline: 0;
  touch-action: pan-x pinch-zoom !important;
}
:host([orientation="vertical"]) ui-slider-control::before,
:host([orientation="vertical"]) ui-slider-control::after {
  content: '';
  position: absolute;
  top: 22px;
  bottom: 22px;
  width: 32%;
  pointer-events: none;
  background: repeating-linear-gradient(to bottom,
    var(--ag-control-border, currentColor) 0 2px,
    transparent 2px calc((100% - 2px) / 9));
}
:host([orientation="vertical"]) ui-slider-control::before { left: 0; }
:host([orientation="vertical"]) ui-slider-control::after { right: 0; }
:host([orientation="vertical"]) ui-slider-track {
  z-index: 1;
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 0;
  background: transparent;
}
:host([orientation="vertical"]) ui-slider-track::before {
  content: '';
  position: absolute;
  inset-block: 0;
  left: 50%;
  width: 4px;
  transform: translateX(-50%);
  background: var(--ag-control-border, currentColor);
}
:host([orientation="vertical"]) ui-slider-indicator { display: none; }
:host([orientation="vertical"]) ui-slider-thumb {
  top: auto;
  width: var(--ag-fader-thumb-width, 88px);
  max-width: 100%;
  height: 44px;
  border-radius: 1px;
}
:host([orientation="vertical"]) ui-slider-thumb::before {
  width: 100%;
  height: 100%;
  border: 2px solid var(--ag-fader-thumb-border, var(--ag-control-border, currentColor));
  background: var(--ag-fader-thumb-background, var(--ag-surface-muted, Canvas));
  box-shadow: none;
}
:host([orientation="vertical"]) ui-slider-thumb::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 2px;
  right: 2px;
  border-top: 2px solid var(--ag-fader-thumb-border, var(--ag-control-border, currentColor));
  pointer-events: none;
}
:host([orientation="vertical"]) .step-button {
  grid-row: 2;
  width: 100%;
}
:host([orientation="vertical"]) [data-step="minus"] { grid-column: 1; }
:host([orientation="vertical"]) [data-step="plus"] { grid-column: 2; }
:host([orientation="vertical"]) label[data-slot="field-label"],
:host([orientation="vertical"]) ui-field-label > label {
  grid-column: 1 / -1;
  grid-row: 3;
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
}
:host([orientation="vertical"]) .slider-output {
  grid-column: 1 / -1;
  grid-row: 4;
  justify-self: center;
  justify-content: center;
  font-size: 1.5rem;
}
:host([orientation="vertical"]) .slider-output[data-unit-layout="below"] { align-items: center; }
:host([orientation="vertical"]) .slider-scale { display: none; }
:host([compact][orientation="vertical"]) {
  width: var(--ag-slider-width, 144px);
}
:host([compact][orientation="vertical"]) ui-slider-control {
  height: var(--ag-slider-height, 300px);
}
/* Compact horizontal: one row of label, −, track, +, readout, as tall as a step button. */
:host([compact]:not([orientation="vertical"])) ui-slider {
  grid-template-columns: auto var(--step-button-size) minmax(4rem, 1fr) var(--step-button-size) auto;
  column-gap: 8px;
  row-gap: 4px;
}
:host([compact]:not([orientation="vertical"])) label[data-slot="field-label"],
:host([compact]:not([orientation="vertical"])) ui-field-label > label {
  grid-column: 1;
  grid-row: 1;
  white-space: nowrap;
}
:host([compact]:not([orientation="vertical"])) .step-button { grid-row: 1; }
:host([compact]:not([orientation="vertical"])) [data-step="minus"] { grid-column: 2; }
:host([compact]:not([orientation="vertical"])) [data-step="plus"] { grid-column: 4; }
:host([compact]:not([orientation="vertical"])) ui-slider-control {
  grid-column: 3;
  grid-row: 1;
  height: var(--step-button-size);
}
:host([compact]:not([orientation="vertical"])) .slider-output {
  grid-column: 5;
  grid-row: 1;
  font-family: var(--ag-font-body, inherit);
  font-size: 1rem;
  font-weight: 650;
  letter-spacing: 0;
}
:host([compact]:not([orientation="vertical"])) .slider-output[data-unit-layout="below"] {
  flex-direction: row;
  align-items: baseline;
}
:host([compact]:not([orientation="vertical"])) .slider-output[data-unit-layout="below"] .slider-unit {
  font-family: var(--ag-font-body, inherit);
  font-size: 0.75em;
  white-space: nowrap;
}
:host([compact]:not([orientation="vertical"])) .slider-scale { display: none; }
/* Too narrow for one row: the label and readout share a row above the buttons and track. */
@container ag-slider (inline-size < 22rem) {
  :host([compact]:not([orientation="vertical"])) ui-slider {
    grid-template-columns: var(--step-button-size) minmax(0, 1fr) auto var(--step-button-size);
  }
  :host([compact]:not([orientation="vertical"])) label[data-slot="field-label"],
  :host([compact]:not([orientation="vertical"])) ui-field-label > label {
    grid-column: 1 / 3;
  }
  :host([compact]:not([orientation="vertical"])) .slider-output { grid-column: 3 / 5; }
  :host([compact]:not([orientation="vertical"])) .step-button,
  :host([compact]:not([orientation="vertical"])) ui-slider-control { grid-row: 2; }
  :host([compact]:not([orientation="vertical"])) [data-step="minus"] { grid-column: 1; }
  :host([compact]:not([orientation="vertical"])) ui-slider-control { grid-column: 2 / 4; }
  :host([compact]:not([orientation="vertical"])) [data-step="plus"] { grid-column: 4; }
}
:host([compact]) p[data-slot="field-description"],
:host([compact]) ui-field-description > p {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
[hidden] {
  display: none !important;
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
  :host([orientation="vertical"]) ui-slider-track::before,
  :host([orientation="vertical"]) ui-slider-control::before,
  :host([orientation="vertical"]) ui-slider-control::after {
    forced-color-adjust: none;
    --ag-control-border: ButtonText;
  }
  :host([orientation="vertical"]) ui-slider-thumb::before {
    background: Canvas;
    border-color: ButtonText;
  }
  :host([orientation="vertical"]) ui-slider-thumb::after { border-color: ButtonText; }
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
  static observedAttributes = ['label', 'description', 'min', 'max', 'step', 'disabled', 'read-only', 'name', 'form', 'units', 'unit',
    'repeat-after', 'repeat-rate', 'shift-rate', 'alt-rate', 'ctrl-rate', 'orientation', 'compact', 'heading', 'button-step'];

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
  private valueEl!: HTMLElement;
  private unitEl!: HTMLElement;
  private unitSep = document.createTextNode('');
  private minus!: HTMLButtonElement;
  private plus!: HTMLButtonElement;
  private scale!: HTMLElement;
  private descWrapper!: HTMLElement;
  private descEl!: HTMLParagraphElement;
  private descSlot!: HTMLSlotElement;
  private descFallback = document.createTextNode('');
  private announcement!: HTMLElement;

  connectedCallback() {
    if (!this.built) this.build();
    this.events = new AbortController();
    const options = { signal: this.events.signal };
    this.slider.addEventListener('valuechange', event => {
      if (event.defaultPrevented) return;
      const value = Number(event.detail.value);
      // Like a native range, a value written by code is shown but not announced, heard or reported.
      const person = this.buttonChange || !SILENT_REASONS.has(event.detail.reason);
      // SDK events are cancellable requests. Wait for other listeners before feedback.
      queueMicrotask(() => {
        if (event.defaultPrevented || !this.isConnected) return;
        const changed = value !== this.current;
        this.current = value;
        this.refresh();
        if (changed && person) {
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
    this.descSlot.addEventListener('slotchange', () => this.syncDescription(), options);
    this.syncDescription();
    this.refresh();
  }

  disconnectedCallback() { this.events?.abort(); }
  attributeChangedCallback() { if (this.built) this.configure(); }

  formResetCallback() {
    if (!this.built) return;
    this.slider.value = this.initialValue;
    this.current = Number(this.slider.value);
    this.syncDescription();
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
  get description(): string { return (this.getAttribute('description') ?? '').trim(); }
  set description(value: string | null) {
    const normalized = value?.trim() ?? '';
    if (normalized) this.setAttribute('description', normalized);
    else this.removeAttribute('description');
  }
  get orientation(): 'horizontal' | 'vertical' { return this.getAttribute('orientation') === 'vertical' ? 'vertical' : 'horizontal'; }
  set orientation(value: 'horizontal' | 'vertical') { this.setAttribute('orientation', value); }
  get min() { const value = Number(this.getAttribute('min') ?? 0); return Number.isFinite(value) ? value : 0; }
  set min(value: number) { this.setAttribute('min', String(value)); }
  get max() { const value = Number(this.getAttribute('max') ?? 100); return Number.isFinite(value) && value > this.min ? value : this.min + 100; }
  set max(value: number) { this.setAttribute('max', String(value)); }
  get step() { const value = Number(this.getAttribute('step') ?? 1); return Number.isFinite(value) && value > 0 ? value : 1; }
  set step(value: number) { this.setAttribute('step', String(value)); }
  /** How far each −/+ press moves the value: a whole number of steps, one step by default. */
  get buttonStep() {
    const value = Number(this.getAttribute('button-step'));
    return this.hasAttribute('button-step') && Number.isFinite(value) && value > 0
      ? Math.max(1, Math.round(value / this.step)) * this.step
      : this.step;
  }
  set buttonStep(value: number) { this.setAttribute('button-step', String(value)); }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(value: boolean) { this.toggleAttribute('disabled', Boolean(value)); }
  get readOnly() { return this.hasAttribute('read-only'); }
  set readOnly(value: boolean) { this.toggleAttribute('read-only', Boolean(value)); }
  get units(): string { return (this.getAttribute('units') ?? this.getAttribute('unit') ?? '').trim(); }
  set units(value: string | null) {
    const normalized = value?.trim() ?? '';
    if (normalized) {
      this.setAttribute('units', normalized);
    } else {
      this.removeAttribute('units');
      this.removeAttribute('unit');
    }
  }
  get value() { return this.built ? Number(this.slider.value) : Number(this.getAttribute('value') ?? 50); }
  set value(value: number) {
    if (!Number.isFinite(value)) return;
    if (!this.built) { this.setAttribute('value', String(value)); return; }
    this.slider.api.setValue(value);
  }
  private formatNumber(value: number, minimumFractionDigits = 0) {
    return new Intl.NumberFormat(undefined, { minimumFractionDigits, maximumFractionDigits: 8 }).format(value);
  }
  private formatValue(value: number, minimumFractionDigits = 0) {
    const num = this.formatNumber(value, minimumFractionDigits);
    const units = this.units;
    if (!units) return num;
    return TIGHT_UNIT_RE.test(units) ? `${num}${units}` : `${num} ${units}`;
  }
  /** Both limits at the finest step precision, with every digit as a zero, one per line. */
  private get widestNumber() {
    const decimals = Math.max(...[this.min, this.max, this.step].map(value => {
      const fraction = value.toFixed(8).replace(/0+$/, '').split('.')[1];
      return fraction.length;
    }));
    return [this.min, this.max]
      .map(value => this.formatNumber(value, decimals).replace(/\p{Nd}/gu, new Intl.NumberFormat().format(0)))
      .join('\n');
  }
  private get formatted() { return this.formatValue(this.current); }

  private build() {
    const id = `ag-slider-${++nextId}`;
    const rawInitial = Number(this.getAttribute('value') ?? 50);
    this.initialValue = Number.isFinite(rawInitial) ? rawInitial : 50;
    adoptComponentSheet(this.root, SLIDER_STYLES);
    this.root.innerHTML = `
      <fieldset class="slider-panel">
      <legend class="slider-heading" aria-hidden="true"></legend>
      <ui-field>
        <ui-slider default-value="${this.initialValue}" min="${this.min}" max="${this.max}" step="${this.step}" aria-labelledby="${id}-label">
          <ui-field-label as-child><label id="${id}-label" part="label"></label></ui-field-label>
          <output class="slider-output" id="${id}-output" aria-live="off" part="output"><span class="slider-value" data-value part="value"></span><span class="slider-unit" data-unit part="unit" hidden></span></output>
          <ag-repeat-button><button type="button" class="step-button" data-step="minus" part="step-button decrement"><span aria-hidden="true">−</span></button></ag-repeat-button>
          <ui-slider-control part="control">
            <ui-slider-track part="track">
              <ui-slider-indicator part="indicator"></ui-slider-indicator>
              <ui-slider-thumb part="thumb"></ui-slider-thumb>
            </ui-slider-track>
          </ui-slider-control>
          <ag-repeat-button><button type="button" class="step-button" data-step="plus" part="step-button increment"><span aria-hidden="true">+</span></button></ag-repeat-button>
          <p class="slider-scale" aria-hidden="true" part="scale"><span data-min></span><span class="slider-zero" hidden>0</span><span data-max></span></p>
        </ui-slider>
        <p id="${id}-desc" hidden><slot name="description"></slot></p>
        <p class="sr-only" role="status" aria-live="polite" aria-atomic="true" data-announcement></p>
      </ui-field>
      </fieldset>`;
    this.slider = this.root.querySelector('ui-slider')!;
    this.labelEl = this.root.querySelector<HTMLLabelElement>(`#${id}-label`)!;
    this.output = this.root.querySelector<HTMLOutputElement>('output')!;
    this.valueEl = this.output.querySelector<HTMLElement>('[data-value]')!;
    this.unitEl = this.output.querySelector<HTMLElement>('[data-unit]')!;
    this.valueEl.after(this.unitSep);
    this.minus = this.root.querySelector('[data-step="minus"]')!;
    this.plus = this.root.querySelector('[data-step="plus"]')!;
    this.scale = this.root.querySelector('.slider-scale')!;
    this.descEl = this.root.querySelector<HTMLParagraphElement>(`#${id}-desc`)!;
    this.descSlot = this.descEl.querySelector<HTMLSlotElement>('slot[name="description"]')!;
    this.descSlot.append(this.descFallback);
    this.descWrapper = document.createElement('ui-field-description');
    this.descWrapper.setAttribute('as-child', '');
    this.announcement = this.root.querySelector('[data-announcement]')!;
    this.current = Number(this.slider.value);
    this.built = true;
    this.configure();
    queueMicrotask(() => {
      if (!this.isConnected) return;
      this.syncOutputFor();
    });
  }

  private hasSlottedDescription(): boolean {
    return this.descSlot.assignedNodes({ flatten: false }).some(node =>
      (node.textContent?.trim().length ?? 0) > 0
    );
  }

  private syncDescription() {
    const text = this.description;
    this.descFallback.data = text;
    const hasDescription = text.length > 0 || this.hasSlottedDescription();
    if (hasDescription) {
      this.descEl.hidden = false;
      if (this.descEl.parentElement !== this.descWrapper) {
        this.descWrapper.append(this.descEl);
      }
      if (!this.descWrapper.isConnected) {
        this.slider.after(this.descWrapper);
      }
    } else {
      this.descEl.hidden = true;
      if (this.descEl.parentElement === this.descWrapper) {
        this.slider.after(this.descEl);
      }
      if (this.descWrapper.isConnected) {
        this.descWrapper.remove();
      }
    }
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
    this.slider.setAttribute('orientation', this.orientation);
    this.root.querySelector('.slider-heading')!.textContent = this.getAttribute('heading') || this.label;
    const control = this.root.querySelector('ui-slider-control')!;
    if (this.orientation === 'vertical') {
      if (this.slider.firstElementChild !== control) this.slider.prepend(control);
    } else if (control.nextElementSibling !== this.plus.parentElement) {
      this.plus.parentElement!.before(control);
    }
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

    const units = this.units;
    const isLong = [...units].length > INLINE_UNIT_MAX_LENGTH;
    const isTight = Boolean(units) && TIGHT_UNIT_RE.test(units);

    this.labelEl.textContent = this.label;
    this.slider.format = value => this.formatValue(value);
    this.valueEl.dataset.widest = this.widestNumber;
    this.unitEl.textContent = units;
    this.unitEl.hidden = !units;
    this.unitSep.data = units && !isTight ? ' ' : '';
    if (!units) {
      delete this.output.dataset.unitLayout;
      this.output.removeAttribute('data-unit-tight');
    } else {
      this.output.dataset.unitLayout = isLong ? 'below' : 'inline';
      this.output.toggleAttribute('data-unit-tight', isTight && !isLong);
    }

    this.minus.setAttribute('aria-label', `Decrease ${this.label.toLowerCase()}`);
    this.plus.setAttribute('aria-label', `Increase ${this.label.toLowerCase()}`);
    this.root.querySelector('[data-min]')!.textContent = isLong ? this.formatNumber(this.min) : this.formatValue(this.min);
    this.root.querySelector('[data-max]')!.textContent = isLong ? this.formatNumber(this.max) : this.formatValue(this.max);
    const segments = Math.min(20, Math.max(1, Math.floor((this.max - this.min) / this.step)));
    this.scale.style.setProperty('--ag-tick-segments', String(segments));
    const zero = this.scale.querySelector<HTMLElement>('.slider-zero')!;
    zero.hidden = !(this.min < 0 && this.max > 0);
    this.scale.style.setProperty('--ag-zero-position', `${-this.min / (this.max - this.min) * 100}%`);
    this.current = Number(this.slider.value);
    this.syncDescription();
    this.refresh();
  }

  private refresh() {
    this.valueEl.textContent = this.formatNumber(this.current);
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
    const target = Math.min(this.max, Math.max(this.min, before + direction * this.buttonStep));
    const accepted = this.slider.api.setValue(Number(target.toFixed(10)));
    if (!accepted) this.buttonChange = false;
    queueMicrotask(() => {
      if (accepted && this.value !== before) this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    });
  }
}

customElements.define('ag-slider', AccessibleSlider);
declare global { interface HTMLElementTagNameMap { 'ag-slider': AccessibleSlider } }
