import '@ui-sdk/web/segmented-control';
import '@ui-sdk/web/field';
import { audio, valuePitch } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const SEGMENTED_STYLES = `@layer ag-components {
  ag-segmented ui-segmented-control {
    position: relative;
    display: inline-flex;
    flex-wrap: wrap;
    isolation: isolate;
    gap: 4px;
    padding: 4px;
    max-width: 100%;
    background: var(--ag-surface-muted, color-mix(in srgb, currentColor 8%, transparent));
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
  }
  ag-segmented ui-segmented-control-indicator {
    position: absolute;
    z-index: -1;
    top: var(--segmented-control-indicator-top, 0);
    left: var(--segmented-control-indicator-left, 0);
    width: var(--segmented-control-indicator-width, 0);
    height: var(--segmented-control-indicator-height, 0);
    background: var(--ag-accent, Highlight);
    border-radius: var(--ag-radius-small, 3px);
    transition: top 160ms ease, left 160ms ease, width 160ms ease, height 160ms ease;
  }
  ag-segmented ui-segmented-control-indicator[data-activation-direction="none"] {
    transition: none;
  }
  ag-segmented ui-segmented-control-item {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 8px 16px;
    border-radius: var(--ag-radius-small, 3px);
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text, currentColor);
    cursor: pointer;
    user-select: none;
    white-space: normal;
    text-align: center;
  }
  ag-segmented ui-segmented-control-item:hover:not([data-checked]):not([data-disabled]) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
  }
  ag-segmented ui-segmented-control-item[data-checked],
  ag-segmented ui-segmented-control-item[aria-checked="true"] {
    background: var(--ag-accent, Highlight);
    color: var(--ag-on-accent, HighlightText);
    font-weight: 650;
  }
  ag-segmented ui-segmented-control-item:focus-visible,
  ag-segmented ui-segmented-control-item:has(:focus-visible) {
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: 2px;
  }
  @media (forced-colors: active) {
    ag-segmented ui-segmented-control {
      border-color: ButtonText;
    }
    ag-segmented ui-segmented-control-indicator {
      forced-color-adjust: none;
      background: Highlight;
    }
    ag-segmented ui-segmented-control-item[data-checked],
    ag-segmented ui-segmented-control-item[aria-checked="true"] {
      forced-color-adjust: none;
      color: HighlightText;
    }
  }
}`;

defineFeedback('ag-segmented', host => {
  const control = host.querySelector('ui-segmented-control');
  if (!control) return;
  host.listen(control, 'valuechange', event => afterChange(event, () => {
    const items = [...control.querySelectorAll('ui-segmented-control-item')];
    const index = items.findIndex(item => item.getAttribute('value') === event.detail.value);
    const label = index >= 0 ? items[index]?.textContent?.trim() : undefined;
    host.report(label ? `${label} selected` : 'No selection');
    if (index >= 0) void audio.play('tick', valuePitch(index, 0, Math.max(1, items.length - 1)));
    else void audio.play('off');
  }));
}, SEGMENTED_STYLES);
