import '@ui-sdk/web/tabs';
import { audio, valuePitch } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const TABS_STYLES = `@layer ag-components {
  ag-tabs ui-tabs {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ag-tabs ui-tabs-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    border-bottom: 1px solid var(--ag-border, color-mix(in srgb, currentColor 20%, transparent));
    margin-bottom: 12px;
  }
  ag-tabs ui-tabs-tab {
    display: contents;
  }
  ag-tabs ui-tabs-tab > button {
    appearance: none;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text-muted, currentColor);
    background: transparent;
    border: 0;
    border-bottom: 3px solid transparent;
    border-radius: var(--ag-radius-small, 3px) var(--ag-radius-small, 3px) 0 0;
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 10px 16px;
    margin: 0 0 -1px;
    cursor: pointer;
    white-space: normal;
  }
  ag-tabs ui-tabs-tab > button:hover:not(:disabled) {
    color: var(--ag-text, currentColor);
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
  }
  ag-tabs ui-tabs-tab > button[aria-selected="true"] {
    color: var(--ag-accent, currentColor);
    border-bottom-color: var(--ag-accent, currentColor);
    font-weight: 650;
  }
  ag-tabs ui-tabs-panel {
    display: block;
    padding: 4px 0;
  }
  ag-tabs ui-tabs-panel p {
    margin: 0;
    font-size: 0.875rem;
    line-height: 1.65;
    color: var(--ag-text, currentColor);
  }
  @media (forced-colors: active) {
    ag-tabs ui-tabs-tab > button[aria-selected="true"] {
      forced-color-adjust: none;
      border-bottom-color: Highlight;
      color: Highlight;
    }
  }
}`;

defineFeedback('ag-tabs', host => {
  const tabs = host.querySelector('ui-tabs');
  if (!tabs) return;
  host.listen(tabs, 'valuechange', event => afterChange(event, () => {
    const items = [...tabs.querySelectorAll('ui-tabs-tab')];
    const index = items.findIndex(tab => tab.getAttribute('value') === event.detail.value);
    const label = index >= 0 ? items[index]?.textContent?.trim() : undefined;
    host.report(label ? `${label} tab selected` : 'No tab selected');
    if (index >= 0) void audio.play('tick', valuePitch(index, 0, Math.max(1, items.length - 1)));
    else void audio.play('off');
  }));
}, TABS_STYLES);
