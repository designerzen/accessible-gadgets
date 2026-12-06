import '@ui-sdk/web/combobox';
import { audio, valuePitch } from '../audio';
import { afterChange, defineFeedback } from './feedback';
import { decorativeIconCss, ICON_CHEVRON_DOWN } from './styles';

const COMBOBOX_STYLES = `@layer ag-components {
  ag-combobox ui-combobox {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ag-combobox [data-slot="combobox-label"],
  ag-combobox ui-combobox-label > label,
  ag-combobox ui-combobox-label:not([as-child]) {
    display: block;
    font-size: 0.875rem;
    font-weight: 550;
    margin: 0 0 8px;
    color: var(--ag-text, currentColor);
    cursor: pointer;
  }
  ag-combobox .combobox-row {
    display: flex;
    align-items: stretch;
    gap: 6px;
    min-width: 0;
    max-width: 100%;
  }
  ag-combobox ui-combobox-input {
    flex: 1 1 auto;
    min-width: 0;
    display: block;
  }
  ag-combobox ui-combobox-input > input {
    width: 100%;
    min-width: 0;
    min-height: max(44px, var(--ag-step-size, 46px));
    padding: 10px 14px;
    font: inherit;
    font-size: max(16px, var(--ag-control-font-size, 1rem));
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
  }
  ag-combobox ui-combobox-trigger {
    display: contents;
  }
  ag-combobox ui-combobox-trigger > button {
    appearance: none;
    flex-shrink: 0;
    min-width: max(44px, var(--ag-step-size, 46px));
    min-height: max(44px, var(--ag-step-size, 46px));
    padding: 0;
    margin: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    cursor: pointer;
  }
  ag-combobox ui-combobox-trigger > button::after {
    ${decorativeIconCss(ICON_CHEVRON_DOWN, '1rem')}
  }
  ag-combobox ui-combobox-trigger > button:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-combobox ui-combobox-content {
    background: var(--ag-surface, Canvas);
    color: var(--ag-text, CanvasText);
    border: 1px solid var(--ag-control-border, ButtonText);
    border-radius: var(--ag-radius-control, 4px);
    padding: 6px;
    box-shadow: 0 12px 30px var(--ag-shadow, transparent);
    min-width: 240px;
    max-width: calc(100vw - 32px);
    z-index: 10;
  }
  ag-combobox ui-combobox-list {
    display: block;
  }
  ag-combobox ui-combobox-empty {
    display: block;
    padding: 10px 12px;
    font-size: 0.875rem;
    color: var(--ag-text-muted, currentColor);
  }
  ag-combobox ui-combobox-item {
    display: flex;
    min-height: max(44px, var(--ag-target-size, 44px));
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border-radius: var(--ag-radius-small, 3px);
    font-size: 0.875rem;
    cursor: pointer;
  }
  ag-combobox ui-combobox-item[data-highlighted],
  ag-combobox ui-combobox-item:focus {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: -3px;
  }
  ag-combobox ui-combobox-item[data-selected] {
    font-weight: 650;
  }
  ag-combobox ui-combobox-item-indicator {
    flex-shrink: 0;
    font-weight: 700;
  }
  ag-combobox .field-hint {
    margin: 8px 0 0;
    font-size: 0.8125rem;
    line-height: 1.55;
    color: var(--ag-text-muted, currentColor);
  }
  @media (forced-colors: active) {
    ag-combobox ui-combobox-item[data-selected] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
}`;

defineFeedback('ag-combobox', host => {
  const combobox = host.querySelector('ui-combobox');
  if (!combobox) return;
  host.listen(combobox, 'valuechange', event => afterChange(event, () => {
    const items = [...combobox.querySelectorAll('ui-combobox-item')];
    const value = typeof event.detail.value === 'string' ? event.detail.value : '';
    const index = items.findIndex(item => item.getAttribute('value') === value);
    const item = index >= 0 ? items[index] : undefined;
    const label = item?.getAttribute('label') || item?.textContent?.replace('✓', '').trim();
    host.report(label ? `${label} selected` : 'No option selected');
    if (index >= 0) void audio.play('tick', valuePitch(index, 0, Math.max(1, items.length - 1)));
    else void audio.play('off');
  }));
}, COMBOBOX_STYLES);
