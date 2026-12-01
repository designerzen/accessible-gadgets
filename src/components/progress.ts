import '@ui-sdk/web/progress';
import { audio, valuePitch } from '../audio';
import { defineFeedback } from './feedback';

const PROGRESS_STYLES = `@layer ag-components {
  ag-progress ui-progress {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 12px;
    row-gap: 12px;
    align-items: baseline;
    min-width: 0;
    max-width: 100%;
  }
  ag-progress [data-slot="progress-label"],
  ag-progress ui-progress-label > p,
  ag-progress ui-progress-label:not([as-child]) {
    grid-column: 1;
    margin: 0;
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text, currentColor);
  }
  ag-progress ui-progress-value {
    grid-column: 2;
    font-family: var(--ag-font-mono, ui-monospace, monospace);
    font-variant-numeric: tabular-nums;
    font-size: 0.8125rem;
    color: var(--ag-text-muted, currentColor);
  }
  ag-progress ui-progress-track {
    grid-column: 1 / -1;
    display: block;
    height: 10px;
    width: 100%;
    background: var(--ag-track, color-mix(in srgb, currentColor 20%, transparent));
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    overflow: hidden;
  }
  ag-progress ui-progress-indicator {
    display: block;
    height: 100%;
    background: var(--ag-accent, currentColor);
    border-radius: inherit;
  }
  ag-progress menu.inline-actions {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  ag-progress button {
    appearance: none;
    font: inherit;
    font-size: 0.8125rem;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 10px 16px;
    margin: 0;
    cursor: pointer;
    white-space: normal;
  }
  ag-progress button:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-progress button[aria-disabled="true"] {
    cursor: default;
    opacity: 1;
    color: var(--ag-text-muted, currentColor);
    background: var(--ag-surface-muted, transparent);
    border-style: dashed;
  }
  @media (forced-colors: active) {
    ag-progress ui-progress-track {
      border-color: ButtonText;
    }
    ag-progress ui-progress-indicator {
      forced-color-adjust: none;
      background: Highlight;
    }
  }
}`;

defineFeedback('ag-progress', host => {
  const control = host.querySelector('ui-progress');
  if (!control) return;
  // Passive progress must not make unsolicited noise. Sound only after opting in
  // with an explicit, user-generated `announce` event on the wrapper.
  host.listen(host, 'announce', () => {
    const raw = control.getAttribute('value');
    const minAttr = Number(control.getAttribute('min') ?? 0);
    const maxAttr = Number(control.getAttribute('max') ?? 100);
    const min = Number.isFinite(minAttr) ? minAttr : 0;
    const max = Number.isFinite(maxAttr) && maxAttr > min ? maxAttr : min + 100;
    if (raw === null) {
      host.report('In progress');
      void audio.play('tick', 0);
      return;
    }
    const num = Number(raw);
    const percent = Math.round(Math.max(0, Math.min(1, (num - min) / (max - min))) * 100);
    host.report(num >= max ? 'Complete' : `${percent}% complete`);
    void audio.play(num >= max ? 'success' : 'tick', valuePitch(num, min, max));
  });
}, PROGRESS_STYLES);
