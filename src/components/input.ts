import '@ui-sdk/web/input';
import '@ui-sdk/web/field';
import { audio } from '../audio';
import { defineFeedback } from './feedback';

let nextFeedbackId = 0;

const INPUT_STYLES = `@layer ag-components {
  ag-input ui-input {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ag-input input {
    font: inherit;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    min-height: max(44px, var(--ag-step-size, 46px));
    padding: 10px 13px;
    margin: 0;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    font-size: max(16px, var(--ag-control-font-size, 1rem));
  }
  ag-input input::placeholder {
    color: var(--ag-text-muted, currentColor);
    opacity: 1;
  }
  ag-input input[aria-invalid="true"] {
    border-color: var(--ag-error, crimson);
    border-style: dashed;
    border-width: 2px;
  }
  ag-input input[type="color"] {
    height: 54px;
    padding: 5px;
    cursor: pointer;
  }
  ag-input.color-field ui-field {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px 12px;
    align-items: center;
  }
  ag-input.color-field [data-slot="field-label"],
  ag-input.color-field ui-field-label > label {
    grid-column: 1 / -1;
    margin: 0;
  }
  ag-input.color-field ui-input {
    grid-column: 1;
  }
  ag-input.color-field .color-value {
    grid-column: 2;
    font-family: var(--ag-font-mono, ui-monospace, monospace);
    font-size: 0.875rem;
    color: var(--ag-text, currentColor);
    white-space: nowrap;
  }
  ag-input.color-field [data-slot="field-description"],
  ag-input.color-field ui-field-description > p {
    grid-column: 1 / -1;
    margin: 0;
  }
}`;

// Works with native text, email, URL, tel, search, date, time and colour inputs.
defineFeedback('ag-input', host => {
  const input = host.querySelector('input');
  if (!input) return;
  const feedback = host.querySelector<HTMLElement>('[data-feedback]');
  if (feedback) {
    feedback.id ||= `ag-input-feedback-${++nextFeedbackId}`;
    const descriptions = new Set((input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    descriptions.add(feedback.id);
    input.setAttribute('aria-describedby', [...descriptions].join(' '));
  }
  let lastReport = '';
  let interacted = false;
  const report = (withSound = true) => {
    const valid = input.validity.valid;
    const message = !input.value ? (input.required ? 'A value is required' : 'Ready for input') : valid ? 'Value accepted' : input.validationMessage;
    const field = input.closest('ui-field');
    if (field) field.invalid = valid ? undefined : true;
    if (valid) input.removeAttribute('aria-invalid');
    else input.setAttribute('aria-invalid', 'true');
    if (lastReport === message) return;
    lastReport = message;
    host.report(message);
    if (withSound) void audio.play(valid ? 'select' : 'error');
  };
  host.listen(input, 'change', () => { interacted = true; report(); });
  host.listen(input, 'blur', () => {
    if (!interacted && !input.required && !input.value) return;
    report();
  });
  host.listen(input, 'invalid', () => { interacted = true; report(); });
  host.listen(input, 'input', () => {
    interacted = true;
    if (lastReport && input.getAttribute('aria-invalid') === 'true') report(false);
  });
}, INPUT_STYLES);
