import '@ui-sdk/web/select';
import { audio, valuePitch } from '../audio';
import { afterChange, defineFeedback } from './feedback';
import { decorativeIconCss, ICON_CHEVRON_DOWN } from './styles';

const SELECT_STYLES = `@layer ag-components {
  ag-select ui-select {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ag-select [data-slot="select-label"],
  ag-select ui-select-label > label,
  ag-select ui-select-label:not([as-child]) {
    display: block;
    font-size: 0.875rem;
    font-weight: 550;
    margin: 0 0 9px;
    color: var(--ag-text, currentColor);
    cursor: pointer;
  }
  ag-select .select-trigger {
    appearance: none;
    font: inherit;
    font-size: max(16px, var(--ag-control-font-size, 1rem));
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-width: 44px;
    min-height: max(44px, var(--ag-step-size, 46px));
    padding: 10px 14px;
    margin: 0;
    cursor: pointer;
    text-align: start;
    white-space: normal;
  }
  ag-select .select-trigger::after {
    ${decorativeIconCss(ICON_CHEVRON_DOWN)}
  }
  ag-select .select-trigger:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-select ui-select-content {
    background: var(--ag-surface, Canvas);
    color: var(--ag-text, CanvasText);
    border: 1px solid var(--ag-control-border, ButtonText);
    border-radius: var(--ag-radius-control, 4px);
    padding: 6px;
    box-shadow: 0 12px 30px var(--ag-shadow, transparent);
    min-width: 240px;
    max-width: calc(100vw - 32px);
    z-index: 5;
  }
  ag-select ui-select-item {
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
  ag-select ui-select-item[data-highlighted],
  ag-select ui-select-item:focus {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: -3px;
  }
  ag-select ui-select-item[data-selected] {
    font-weight: 650;
  }
  ag-select ui-select-item-indicator {
    flex-shrink: 0;
    font-weight: 700;
  }
  ag-select .field-hint {
    margin: 8px 0 0;
    font-size: 0.8125rem;
    line-height: 1.55;
    color: var(--ag-text-muted, currentColor);
  }
  @media (forced-colors: active) {
    ag-select ui-select-item[data-selected] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
}`;

defineFeedback('ag-select', host => {
  const select = host.querySelector('ui-select');
  if (!select) return;
  host.listen(select, 'valuechange', event => afterChange(event, () => {
    const items = [...select.querySelectorAll('ui-select-item')];
    const index = items.findIndex(item => item.getAttribute('value') === event.detail.value);
    const item = index >= 0 ? items[index] : undefined;
    const label = item?.getAttribute('label')
      || item?.querySelector('ui-select-item-text')?.textContent?.trim()
      || item?.textContent?.trim();
    host.report(label ? `${label} selected` : 'No option selected');
    if (index >= 0) void audio.play('tick', valuePitch(index, 0, items.length - 1));
    else void audio.play('off');
  }));
}, SELECT_STYLES);
