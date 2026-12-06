import '@ui-sdk/web/toggle';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const TOGGLE_STYLES = `@layer ag-components {
  ag-toggle ui-toggle {
    display: inline-block;
    max-width: 100%;
  }
  ag-toggle ui-toggle > button {
    appearance: none;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 10px 18px;
    margin: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    cursor: pointer;
    white-space: normal;
  }
  ag-toggle ui-toggle > button:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-toggle ui-toggle[data-pressed] > button,
  ag-toggle ui-toggle > button[aria-pressed="true"] {
    background: var(--ag-accent, Highlight);
    color: var(--ag-on-accent, HighlightText);
    border-color: var(--ag-accent, Highlight);
  }
  ag-toggle ui-toggle[data-pressed] > button:hover:not(:disabled),
  ag-toggle ui-toggle > button[aria-pressed="true"]:hover:not(:disabled) {
    background: var(--ag-accent-hover, var(--ag-accent, Highlight));
    border-color: var(--ag-accent-hover, var(--ag-accent, Highlight));
  }
  ag-toggle ui-toggle-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.125rem;
    height: 1.125rem;
    flex-shrink: 0;
  }
  ag-toggle ui-toggle-icon svg {
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
  ag-toggle ui-toggle[data-pressed] ui-toggle-icon svg,
  ag-toggle ui-toggle > button[aria-pressed="true"] ui-toggle-icon svg {
    fill: currentColor;
  }
  @media (forced-colors: active) {
    ag-toggle ui-toggle[data-pressed] > button,
    ag-toggle ui-toggle > button[aria-pressed="true"] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }
  }
}`;

defineFeedback('ag-toggle', host => {
  const control = host.querySelector('ui-toggle');
  if (!control) return;
  host.listen(control, 'pressedchange', event => afterChange(event, () => {
    const label = control.querySelector('button')?.textContent?.trim() || 'Toggle';
    host.report(event.detail.value ? `${label}: pressed` : `${label}: not pressed`);
    void audio.play(event.detail.value ? 'on' : 'off');
  }));
}, TOGGLE_STYLES);
