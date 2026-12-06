import '@ui-sdk/web/dialog';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const DIALOG_STYLES = `@layer ag-components {
  ag-dialog ui-dialog {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ag-dialog ui-dialog-trigger {
    display: contents;
  }
  ag-dialog ui-dialog-trigger > button,
  ag-dialog ui-dialog-close > button {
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
    cursor: pointer;
    white-space: normal;
  }
  ag-dialog ui-dialog-trigger > button:hover:not(:disabled),
  ag-dialog ui-dialog-close > button:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-dialog ui-dialog-close > button.primary-button {
    background: var(--ag-accent, Highlight);
    color: var(--ag-on-accent, HighlightText);
    border-color: var(--ag-accent, Highlight);
  }
  ag-dialog ui-dialog-backdrop {
    position: fixed;
    inset: 0;
    background: color-mix(in oklch, var(--ag-text, #000) 45%, transparent);
    z-index: 40;
  }
  ag-dialog ui-dialog-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 50;
    width: min(440px, calc(100vw - 32px));
    max-height: calc(100vh - 32px);
    overflow: auto;
    padding: 24px;
    background: var(--ag-surface, Canvas);
    color: var(--ag-text, CanvasText);
    border: 1px solid var(--ag-control-border, ButtonText);
    border-radius: var(--ag-radius-card, 6px);
    box-shadow: 0 20px 50px var(--ag-shadow, rgba(0, 0, 0, 0.25));
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  ag-dialog ui-dialog-title {
    display: block;
    font-family: var(--ag-font-heading, inherit);
    font-size: 1.125rem;
    font-weight: 650;
    color: var(--ag-text, currentColor);
    margin: 0;
  }
  ag-dialog ui-dialog-description {
    display: block;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--ag-text-muted, currentColor);
    margin: 0;
  }
  ag-dialog .dialog-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 10px;
    margin: 6px 0 0;
    padding: 0;
    list-style: none;
  }
}`;

defineFeedback('ag-dialog', host => {
  const dialog = host.querySelector('ui-dialog');
  if (!dialog) return;
  host.listen(dialog, 'openchange', event => afterChange(event, () => {
    host.report(event.detail.value ? 'Dialog open' : 'Dialog closed');
    void audio.play(event.detail.value ? 'on' : 'off');
  }));
}, DIALOG_STYLES);
