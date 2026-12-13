import { audio, pulse, valuePitch } from '../audio';
import { adoptComponentSheet } from './styles';
import './repeat-button';

const INLINE_UNIT_MAX_LENGTH = 2;
const TIGHT_UNIT_RE = /^[%°′″]/;
const DIAL_ARC_PATH = 'M 27.47 92.53 A 46 46 0 1 1 92.53 92.53';

let nextId = 0;

function buildTicksSvg(): string {
  const ticks: string[] = [];
  const count = 11;
  for (let i = 0; i < count; i++) {
    const deg = -135 + (i / (count - 1)) * 270;
    const rad = ((deg - 90) * Math.PI) / 180;
    const inner = i === 0 || i === count - 1 || i === Math.floor(count / 2) ? 51.5 : 53;
    const outer = 57;
    const x1 = (60 + inner * Math.cos(rad)).toFixed(2);
    const y1 = (60 + inner * Math.sin(rad)).toFixed(2);
    const x2 = (60 + outer * Math.cos(rad)).toFixed(2);
    const y2 = (60 + outer * Math.sin(rad)).toFixed(2);
    const major = i === 0 || i === count - 1 || i === Math.floor(count / 2) ? ' class="dial-tick dial-tick-major"' : ' class="dial-tick"';
    ticks.push(`<line${major} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`);
  }
  return ticks.join('');
}

const DIAL_TICKS_SVG = buildTicksSvg();

const DIAL_STYLES = `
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
.dial-root {
  --step-button-size: max(44px, var(--ag-step-size, 46px));
  display: grid;
  grid-template-columns: var(--step-button-size) minmax(0, 1fr) var(--step-button-size);
  column-gap: clamp(12px, 3vw, 24px);
  row-gap: 10px;
  align-items: center;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
.dial-header {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 16px;
  min-width: 0;
}
.dial-label {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 0.875rem;
  font-weight: 550;
  line-height: 1.4;
  margin: 0;
  cursor: pointer;
  color: var(--ag-text, currentColor);
}
.dial-output {
  display: inline-flex;
  align-items: baseline;
  justify-content: flex-end;
  column-gap: 0.18em;
  min-width: 0;
  max-width: 100%;
  font-family: var(--ag-font-heading, inherit);
  font-size: clamp(1.25rem, 3.5vw, 2.25rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  color: var(--ag-text, currentColor);
}
.dial-output[data-unit-tight] {
  column-gap: 0;
}
.dial-output[data-unit-layout="below"] {
  flex-direction: column;
  align-items: flex-end;
  row-gap: 4px;
}
.dial-value {
  display: block;
  white-space: nowrap;
  text-align: end;
}
.dial-value::after {
  content: attr(data-widest);
  display: block;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  white-space: pre;
}
.dial-unit {
  font-family: var(--ag-font-body, inherit);
  font-size: 0.55em;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.15;
  color: var(--ag-text-muted, currentColor);
  white-space: nowrap;
}
.dial-output[data-unit-tight] .dial-unit {
  font-family: inherit;
  font-size: 1em;
  font-weight: inherit;
  letter-spacing: inherit;
  line-height: 1;
  color: inherit;
}
.dial-output[data-unit-layout="below"] .dial-unit {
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
  grid-column: 3;
}
.dial-stage {
  grid-column: 2;
  grid-row: 2;
  justify-self: center;
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 124px;
  height: 124px;
  border-radius: 999px;
  touch-action: none;
  user-select: none;
}
.dial-stage[data-disabled] {
  opacity: 0.55;
}
.dial-svg {
  width: 100%;
  height: 100%;
  display: block;
  overflow: visible;
  pointer-events: none;
}
.dial-track {
  fill: none;
  stroke: var(--ag-track, color-mix(in srgb, currentColor 22%, transparent));
  stroke-width: 8;
  stroke-linecap: round;
}
.dial-track-outline {
  fill: none;
  stroke: var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
  stroke-width: 10;
  stroke-linecap: round;
}
.dial-arc {
  fill: none;
  stroke: var(--ag-accent, currentColor);
  stroke-width: 8;
  stroke-linecap: round;
}
.dial-tick {
  stroke: var(--ag-control-border, color-mix(in srgb, currentColor 55%, transparent));
  stroke-width: 1.5;
  stroke-linecap: round;
}
.dial-tick-major {
  stroke: var(--ag-text-muted, currentColor);
  stroke-width: 2;
}
.dial-knob {
  fill: var(--ag-surface, Canvas);
  stroke: var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
  stroke-width: 2.5;
}
.dial-stage[data-dragging] .dial-knob {
  stroke: var(--ag-accent, currentColor);
}
.dial-pointer {
  stroke: var(--ag-accent, currentColor);
  stroke-width: 4;
  stroke-linecap: round;
}
.dial-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: grab;
  -webkit-appearance: none;
  appearance: none;
}
.dial-stage[data-dragging] .dial-input {
  cursor: grabbing;
}
.dial-stage[data-disabled] .dial-input,
.dial-stage[data-readonly] .dial-input {
  cursor: default;
}
.dial-stage:has(:focus-visible) {
  outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
  outline-offset: var(--ag-focus-offset, 3px);
}
.dial-scale {
  grid-column: 1 / -1;
  grid-row: 3;
  display: flex;
  justify-content: space-between;
  margin: 0;
  font-family: var(--ag-font-mono, ui-monospace, monospace);
  font-size: 0.75rem;
  color: var(--ag-text-muted, currentColor);
}
.dial-desc {
  margin: 12px 0 0;
  font-size: 0.8125rem;
  line-height: 1.6;
  color: var(--ag-text-muted, currentColor);
}
:host([compact]) .dial-desc {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.dial-exact {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  font-size: 0.875rem;
}
.dial-number {
  width: 9ch;
  max-width: 100%;
  min-width: 44px;
  min-height: max(44px, var(--ag-target-size, 44px));
  padding: 8px;
  font: inherit;
  font-size: max(1rem, 16px);
  color: var(--ag-text, CanvasText);
  background: var(--ag-surface, Canvas);
  border: 1px solid var(--ag-control-border, currentColor);
  border-radius: var(--ag-radius-control, 4px);
  scroll-margin-block: 20px;
}
:focus-visible {
  outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
  outline-offset: var(--ag-focus-offset, 3px);
}
.step-button,
.dial-input {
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
  .dial-track-outline {
    stroke: ButtonText;
  }
  .dial-track {
    stroke: Canvas;
  }
  .dial-arc,
  .dial-pointer {
    stroke: Highlight;
  }
  .dial-knob {
    fill: Canvas;
    stroke: ButtonText;
  }
  .dial-tick,
  .dial-tick-major {
    stroke: ButtonText;
  }
  .step-button[aria-disabled="true"] {
    color: GrayText;
    border-style: dashed;
  }
  :focus-visible,
  .dial-stage:has(:focus-visible) {
    outline-color: Highlight;
  }
}
`;

/** An encapsulated, form-associated Shadow DOM rotary dial with pointer drag, steppers, keyboard, and audio pitch feedback. */
export class AccessibleDial extends HTMLElement {
  static formAssociated = true;
  static observedAttributes = [
    'label', 'description', 'compact', 'min', 'max', 'step', 'disabled', 'read-only', 'name', 'form', 'units', 'unit',
    'repeat-after', 'repeat-rate', 'shift-rate', 'alt-rate', 'ctrl-rate',
  ];

  private internals = this.attachInternals();
  private root = this.attachShadow({ mode: 'open' });
  private events?: AbortController;
  private built = false;
  private current = 50;
  private initialValue = 50;
  private formDisabled = false;
  private dragging = false;
  private dragPointerId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartValue = 50;
  private dragChanged = false;

  private labelEl!: HTMLLabelElement;
  private output!: HTMLOutputElement;
  private valueEl!: HTMLElement;
  private unitEl!: HTMLElement;
  private unitSep = document.createTextNode('');
  private stage!: HTMLElement;
  private input!: HTMLInputElement;
  private numberInput!: HTMLInputElement;
  private arc!: SVGPathElement;
  private pointerGroup!: SVGGElement;
  private minus!: HTMLButtonElement;
  private plus!: HTMLButtonElement;
  private descEl!: HTMLParagraphElement;
  private descSlot!: HTMLSlotElement;
  private descFallback = document.createTextNode('');
  private descId = '';
  private announcement!: HTMLElement;

  connectedCallback() {
    if (!this.built) this.build();
    this.events = new AbortController();
    const options = { signal: this.events.signal };

    // Keep incomplete drafts (such as a minus sign or decimal point) editable.
    // Commit once on Enter or blur rather than snapping every keystroke.
    this.numberInput.addEventListener('input', event => event.stopPropagation(), options);
    this.numberInput.addEventListener('change', event => {
      event.stopPropagation();
      this.commitNumber();
    }, options);
    this.numberInput.addEventListener('blur', () => this.commitNumber(), options);
    this.numberInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.commitNumber();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        this.numberInput.value = String(this.current);
      }
    }, options);

    this.input.addEventListener('input', () => {
      if (this.isBlocked) {
        this.input.value = String(this.current);
        return;
      }
      const next = this.clampAndSnap(Number(this.input.value));
      this.commitValue(next, { emitInput: true, emitChange: false, announce: false });
    }, options);

    this.input.addEventListener('change', () => {
      if (this.isBlocked) {
        this.input.value = String(this.current);
        return;
      }
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }, options);

    this.input.addEventListener('keydown', (event: KeyboardEvent) => {
      if (this.isBlocked) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) {
          event.preventDefault();
        }
        return;
      }
      const range = this.max - this.min;
      const largeStep = Math.max(this.step, this.snapDelta(range / 10));
      let next: number | null = null;
      if (event.key === 'PageUp') next = this.current + largeStep;
      else if (event.key === 'PageDown') next = this.current - largeStep;
      else if (event.key === 'Home') next = this.min;
      else if (event.key === 'End') next = this.max;
      else if (event.shiftKey && (event.key === 'ArrowRight' || event.key === 'ArrowUp')) next = this.current + largeStep;
      else if (event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowDown')) next = this.current - largeStep;

      if (next !== null) {
        event.preventDefault();
        const clamped = this.clampAndSnap(next);
        this.commitValue(clamped, { emitInput: true, emitChange: true, announce: false });
      }
    }, options);

    this.stage.addEventListener('pointerdown', (event: PointerEvent) => {
      if (event.button !== 0 || this.isBlocked) return;
      event.preventDefault();
      this.input.focus();
      this.dragging = true;
      this.dragPointerId = event.pointerId;
      this.dragStartX = event.clientX;
      this.dragStartY = event.clientY;
      this.dragStartValue = this.current;
      this.dragChanged = false;
      this.stage.setAttribute('data-dragging', '');
      this.stage.setPointerCapture?.(event.pointerId);
    }, options);

    this.stage.addEventListener('pointermove', (event: PointerEvent) => {
      if (!this.dragging || event.pointerId !== this.dragPointerId) return;
      const dx = event.clientX - this.dragStartX;
      const dy = this.dragStartY - event.clientY; // Up increases
      const sensitivity = event.shiftKey ? 400 : 140;
      const deltaRatio = (dx + dy) / sensitivity;
      const raw = this.dragStartValue + deltaRatio * (this.max - this.min);
      const next = this.clampAndSnap(raw);
      if (next !== this.current) {
        this.dragChanged = true;
        this.commitValue(next, { emitInput: true, emitChange: false, announce: false });
      }
    }, options);

    const endDrag = (event: PointerEvent) => {
      if (!this.dragging || event.pointerId !== this.dragPointerId) return;
      this.dragging = false;
      this.dragPointerId = null;
      this.stage.removeAttribute('data-dragging');
      if (this.stage.hasPointerCapture?.(event.pointerId)) {
        this.stage.releasePointerCapture(event.pointerId);
      }
      if (this.dragChanged) {
        this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      }
    };
    this.stage.addEventListener('pointerup', endDrag, options);
    this.stage.addEventListener('pointercancel', endDrag, options);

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
    this.current = this.clampAndSnap(this.initialValue);
    this.refresh();
  }

  formDisabledCallback(disabled: boolean) {
    this.formDisabled = disabled;
    if (this.built) this.configure();
  }

  override focus(options?: FocusOptions) {
    this.input?.focus(options);
  }

  get label() { return this.getAttribute('label') || 'Dial'; }
  get description(): string { return (this.getAttribute('description') ?? '').trim(); }
  set description(value: string | null) {
    const normalized = value?.trim() ?? '';
    if (normalized) this.setAttribute('description', normalized);
    else this.removeAttribute('description');
  }
  get min() { const value = Number(this.getAttribute('min') ?? 0); return Number.isFinite(value) ? value : 0; }
  get max() { const value = Number(this.getAttribute('max') ?? 100); return Number.isFinite(value) && value > this.min ? value : this.min + 100; }
  get step() { const value = Number(this.getAttribute('step') ?? 1); return Number.isFinite(value) && value > 0 ? value : 1; }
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
  get value() { return this.built ? this.current : Number(this.getAttribute('value') ?? 50); }
  set value(value: number) {
    if (!Number.isFinite(value)) return;
    if (!this.built) { this.setAttribute('value', String(value)); return; }
    const next = this.clampAndSnap(value);
    this.current = next;
    this.refresh();
  }

  private get isDisabled() {
    return this.hasAttribute('disabled') || this.formDisabled || this.matches(':disabled');
  }

  private get isReadOnly() {
    return this.hasAttribute('read-only');
  }

  private get isBlocked() {
    return this.isDisabled || this.isReadOnly;
  }

  private snapDelta(delta: number) {
    return Math.round(delta / this.step) * this.step;
  }

  private clampAndSnap(value: number): number {
    const min = this.min;
    const max = this.max;
    const step = this.step;
    const clamped = Math.max(min, Math.min(max, value));
    const steps = Math.round((clamped - min) / step);
    const snapped = Number((min + steps * step).toFixed(10));
    return Math.max(min, Math.min(max, snapped));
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
    const id = `ag-dial-${++nextId}`;
    const rawInitial = Number(this.getAttribute('value') ?? 50);
    this.initialValue = Number.isFinite(rawInitial) ? rawInitial : 50;
    this.current = this.clampAndSnap(this.initialValue);
    adoptComponentSheet(this.root, DIAL_STYLES);
    this.root.innerHTML = `
      <section class="dial-root" aria-labelledby="${id}-label">
        <header class="dial-header">
          <label class="dial-label" id="${id}-label" for="${id}-input"></label>
          <output class="dial-output" id="${id}-output" for="${id}-input" aria-live="off"><span class="dial-value" data-value></span><span class="dial-unit" data-unit hidden></span></output>
        </header>
        <ag-repeat-button><button type="button" class="step-button" data-step="minus"><span aria-hidden="true">−</span></button></ag-repeat-button>
        <span class="dial-stage">
          <svg class="dial-svg" viewBox="0 0 120 120" aria-hidden="true">
            ${DIAL_TICKS_SVG}
            <path class="dial-track-outline" d="${DIAL_ARC_PATH}" />
            <path class="dial-track" d="${DIAL_ARC_PATH}" />
            <path class="dial-arc" d="${DIAL_ARC_PATH}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="50" data-arc />
            <circle class="dial-knob" cx="60" cy="60" r="32" />
            <g data-pointer transform="rotate(0 60 60)">
              <line class="dial-pointer" x1="60" y1="34" x2="60" y2="45" />
            </g>
          </svg>
          <input class="dial-input" id="${id}-input" type="range" />
        </span>
        <ag-repeat-button><button type="button" class="step-button" data-step="plus"><span aria-hidden="true">+</span></button></ag-repeat-button>
        <p class="dial-scale" aria-hidden="true"><span data-min></span><span data-max></span></p>
        <label class="dial-exact"><span data-exact-label></span><input class="dial-number" type="number" inputmode="decimal" /></label>
      </section>
      <p class="dial-desc" id="${id}-desc" hidden><slot name="description"></slot></p>
      <p class="sr-only" role="status" aria-live="polite" aria-atomic="true" data-announcement></p>`;

    this.descId = `${id}-desc`;
    this.labelEl = this.root.querySelector<HTMLLabelElement>(`#${id}-label`)!;
    this.output = this.root.querySelector<HTMLOutputElement>(`#${id}-output`)!;
    this.valueEl = this.output.querySelector<HTMLElement>('[data-value]')!;
    this.unitEl = this.output.querySelector<HTMLElement>('[data-unit]')!;
    this.valueEl.after(this.unitSep);
    this.stage = this.root.querySelector<HTMLElement>('.dial-stage')!;
    this.input = this.root.querySelector<HTMLInputElement>(`#${id}-input`)!;
    this.numberInput = this.root.querySelector<HTMLInputElement>('.dial-number')!;
    this.arc = this.root.querySelector<SVGPathElement>('[data-arc]')!;
    this.pointerGroup = this.root.querySelector<SVGGElement>('[data-pointer]')!;
    this.minus = this.root.querySelector<HTMLButtonElement>('[data-step="minus"]')!;
    this.plus = this.root.querySelector<HTMLButtonElement>('[data-step="plus"]')!;
    this.descEl = this.root.querySelector<HTMLParagraphElement>(`#${id}-desc`)!;
    this.descSlot = this.descEl.querySelector<HTMLSlotElement>('slot[name="description"]')!;
    this.descSlot.append(this.descFallback);
    this.announcement = this.root.querySelector<HTMLElement>('[data-announcement]')!;
    this.built = true;
    this.configure();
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
    this.descEl.hidden = !hasDescription;
    if (hasDescription) this.input.setAttribute('aria-describedby', this.descId);
    else this.input.removeAttribute('aria-describedby');
  }

  private configure() {
    for (const button of this.root.querySelectorAll('ag-repeat-button')) {
      for (const attribute of ['repeat-after', 'repeat-rate', 'shift-rate', 'alt-rate', 'ctrl-rate']) {
        const value = this.getAttribute(attribute);
        if (value === null) button.removeAttribute(attribute);
        else button.setAttribute(attribute, value);
      }
    }

    this.input.min = String(this.min);
    this.input.max = String(this.max);
    this.input.step = String(this.step);
    this.input.disabled = this.isDisabled;
    this.numberInput.min = String(this.min);
    this.numberInput.max = String(this.max);
    this.numberInput.step = String(this.step);
    this.numberInput.disabled = this.isDisabled;
    this.numberInput.readOnly = this.isReadOnly;
    this.root.querySelector('[data-exact-label]')!.textContent = `Set ${this.label.toLowerCase()}${this.units ? ` (${this.units})` : ''}`;
    if (this.isReadOnly) this.input.setAttribute('aria-readonly', 'true');
    else this.input.removeAttribute('aria-readonly');
    this.stage.toggleAttribute('data-disabled', this.isDisabled);
    this.stage.toggleAttribute('data-readonly', this.isReadOnly);

    const units = this.units;
    const isLong = [...units].length > INLINE_UNIT_MAX_LENGTH;
    const isTight = Boolean(units) && TIGHT_UNIT_RE.test(units);

    this.labelEl.textContent = this.label;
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
    this.current = this.clampAndSnap(this.current);
    this.syncDescription();
    this.refresh();
  }

  private refresh() {
    const ratio = this.max > this.min ? Math.max(0, Math.min(1, (this.current - this.min) / (this.max - this.min))) : 0;
    const angle = -135 + ratio * 270;

    this.input.value = String(this.current);
    this.numberInput.value = String(this.current);
    this.input.setAttribute('aria-valuetext', this.formatted);
    this.valueEl.textContent = this.formatNumber(this.current);
    this.arc.setAttribute('stroke-dashoffset', String(Number((100 - ratio * 100).toFixed(2))));
    this.pointerGroup.setAttribute('transform', `rotate(${angle.toFixed(2)} 60 60)`);

    const blocked = this.isBlocked;
    const lastStep = this.min + Math.floor((this.max - this.min) / this.step + 1e-9) * this.step;
    this.minus.setAttribute('aria-disabled', String(blocked || this.current <= this.min));
    this.plus.setAttribute('aria-disabled', String(blocked || this.current >= lastStep - 1e-9));
    this.minus.disabled = blocked;
    this.plus.disabled = blocked;
    this.internals.setFormValue(this.isDisabled ? null : String(this.current));
  }

  private commitValue(next: number, options: { emitInput: boolean; emitChange: boolean; announce: boolean }) {
    const changed = next !== this.current;
    this.current = next;
    this.refresh();
    if (changed) {
      pulse(this.output);
      void audio.play('tick', valuePitch(next, this.min, this.max));
      if (options.emitInput) this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      if (options.emitChange) this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      if (options.announce) this.announcement.textContent = `${this.label}: ${this.formatted}`;
    }
  }

  private nudge(direction: number) {
    if (this.isBlocked) return;
    const button = direction < 0 ? this.minus : this.plus;
    if (button.getAttribute('aria-disabled') === 'true') return;
    const next = this.clampAndSnap(this.current + direction * this.step);
    this.commitValue(next, { emitInput: true, emitChange: true, announce: true });
  }

  private commitNumber() {
    const value = this.numberInput.valueAsNumber;
    if (this.isBlocked || !Number.isFinite(value)) {
      this.numberInput.value = String(this.current);
      return;
    }
    this.commitValue(this.clampAndSnap(value), { emitInput: true, emitChange: true, announce: false });
  }
}

customElements.define('ag-dial', AccessibleDial);
declare global { interface HTMLElementTagNameMap { 'ag-dial': AccessibleDial } }
