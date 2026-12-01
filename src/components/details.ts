import '@ui-sdk/web/collapsible';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';
import { decorativeIconCss, ICON_PLUS } from './styles';

const DETAILS_STYLES = `@layer ag-components {
  ag-details ui-collapsible {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ag-details .disclosure-trigger {
    appearance: none;
    font: inherit;
    font-size: 0.875rem;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    width: 100%;
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 10px 16px;
    margin: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-align: start;
    gap: 15px;
    cursor: pointer;
    white-space: normal;
  }
  ag-details .disclosure-trigger::after {
    ${decorativeIconCss(ICON_PLUS, '1.125rem')}
    transition: transform 150ms ease;
  }
  ag-details .disclosure-trigger[aria-expanded="true"]::after {
    transform: rotate(45deg);
  }
  ag-details .disclosure-trigger:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-details ui-collapsible-panel {
    display: block;
    padding-top: 10px;
  }
  ag-details ui-collapsible-panel p {
    margin: 0;
    font-size: 0.8125rem;
    line-height: 1.7;
    color: var(--ag-text-muted, currentColor);
    padding: 0 8px;
  }
}`;

defineFeedback('ag-details', host => {
  const control = host.querySelector('ui-collapsible');
  if (!control) return;
  host.listen(control, 'openchange', event => afterChange(event, () => {
    host.report(event.detail.value ? 'Details expanded' : 'Details collapsed');
    void audio.play(event.detail.value ? 'on' : 'off');
  }));
}, DETAILS_STYLES);
