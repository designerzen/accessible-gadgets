import '@ui-sdk/web/button';
import { audio } from '../audio';
import { defineFeedback } from './feedback';
import { decorativeIconCss, ICON_ARROW_UP_RIGHT } from './styles';

const BUTTON_STYLES = `@layer ag-components {
  ag-button button {
    appearance: none;
    font: inherit;
    font-size: 0.875rem;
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
    gap: 12px;
    cursor: pointer;
    white-space: normal;
    text-align: start;
  }
  ag-button button:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-button button:disabled {
    cursor: default;
    opacity: .55;
  }
  ag-button button[aria-disabled="true"] {
    cursor: default;
    opacity: 1;
    color: var(--ag-text-muted, currentColor);
    background: var(--ag-surface-muted, transparent);
    border-style: dashed;
  }
  ag-button .primary-button {
    background: var(--ag-accent, ButtonText);
    border-color: var(--ag-accent, ButtonText);
    color: var(--ag-on-accent, Canvas);
    min-width: 0;
    max-width: 100%;
    justify-content: space-between;
    align-self: flex-start;
  }
  ag-button .primary-button::after {
    ${decorativeIconCss(ICON_ARROW_UP_RIGHT)}
  }
  ag-button .primary-button:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--ag-accent-hover, color-mix(in oklch, var(--ag-accent, ButtonText) 90%, var(--ag-surface, Canvas)));
    color: var(--ag-on-accent, Canvas);
  }
}`;

defineFeedback('ag-button', host => {
  const button = host.querySelector('ui-button');
  if (!button) return;
  let count = 0;
  host.listen(button, 'action', () => {
    count += 1;
    host.report(count === 1 ? 'Activated' : `Activated (${count})`);
    void audio.play('press');
  });
}, BUTTON_STYLES);
