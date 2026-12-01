import '@ui-sdk/web/meter';
import { audio, valuePitch } from '../audio';
import { defineFeedback } from './feedback';

const METER_STYLES = `@layer ag-components {
  ag-meter ui-meter {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 12px;
    row-gap: 12px;
    align-items: baseline;
    min-width: 0;
    max-width: 100%;
  }
  ag-meter [data-slot="meter-label"],
  ag-meter ui-meter-label > p,
  ag-meter ui-meter-label:not([as-child]) {
    grid-column: 1;
    margin: 0;
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text, currentColor);
  }
  ag-meter ui-meter-value {
    grid-column: 2;
    font-family: var(--ag-font-mono, ui-monospace, monospace);
    font-variant-numeric: tabular-nums;
    font-size: 0.8125rem;
    color: var(--ag-text-muted, currentColor);
  }
  ag-meter ui-meter-track {
    grid-column: 1 / -1;
    display: block;
    height: 10px;
    width: 100%;
    background: var(--ag-track, color-mix(in srgb, currentColor 20%, transparent));
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    overflow: hidden;
  }
  ag-meter ui-meter-indicator {
    display: block;
    height: 100%;
    background: var(--ag-accent, currentColor);
    border-radius: inherit;
  }
  ag-meter button {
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
    align-self: flex-start;
    cursor: pointer;
    white-space: normal;
  }
  ag-meter button:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  @media (forced-colors: active) {
    ag-meter ui-meter-track {
      border-color: ButtonText;
    }
    ag-meter ui-meter-indicator {
      forced-color-adjust: none;
      background: Highlight;
    }
  }
}`;

defineFeedback('ag-meter', host => {
  const control = host.querySelector('ui-meter');
  if (!control) return;
  host.listen(host, 'announce', () => {
    const value = Number(control.getAttribute('value') ?? 0);
    const minAttr = Number(control.getAttribute('min') ?? 0);
    const maxAttr = Number(control.getAttribute('max') ?? 100);
    const min = Number.isFinite(minAttr) ? minAttr : 0;
    const max = Number.isFinite(maxAttr) && maxAttr > min ? maxAttr : min + 100;
    const percent = Math.round(Math.max(0, Math.min(1, (value - min) / (max - min))) * 100);
    host.report(`${percent}% used`);
    void audio.play('tick', valuePitch(value, min, max));
  });
}, METER_STYLES);
