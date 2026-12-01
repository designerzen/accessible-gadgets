import '@ui-sdk/web/switch';
import '@ui-sdk/web/field';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const SWITCH_STYLES = `@layer ag-components {
  ag-switch .choice-label,
  ag-switch label {
    display: flex;
    gap: 14px;
    align-items: center;
    justify-content: space-between;
    min-height: max(44px, var(--ag-target-size, 44px));
    font-size: 0.875rem;
    color: var(--ag-text, currentColor);
    cursor: pointer;
  }
  ag-switch ui-switch {
    width: 48px;
    height: 28px;
    background: var(--ag-track, color-mix(in srgb, currentColor 20%, transparent));
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-round, 999px);
    display: inline-flex;
    align-items: center;
    padding: 3px;
    position: relative;
    flex-shrink: 0;
    cursor: pointer;
  }
  ag-switch ui-switch-thumb {
    display: block;
    width: 20px;
    height: 20px;
    border-radius: var(--ag-radius-round, 999px);
    background: var(--ag-surface, Canvas);
    border: 2px solid var(--ag-text, currentColor);
    box-shadow: 0 1px 3px var(--ag-shadow, transparent);
  }
  ag-switch ui-switch[data-checked],
  ag-switch ui-switch[data-state="checked"] {
    background: var(--ag-accent, Highlight);
    border-color: var(--ag-accent, Highlight);
  }
  ag-switch ui-switch[data-checked] ui-switch-thumb,
  ag-switch ui-switch[data-state="checked"] ui-switch-thumb {
    transform: translateX(20px);
    border-color: var(--ag-on-accent, Canvas);
  }
  :dir(rtl) ag-switch ui-switch[data-checked] ui-switch-thumb,
  :dir(rtl) ag-switch ui-switch[data-state="checked"] ui-switch-thumb,
  [dir="rtl"] ag-switch ui-switch[data-checked] ui-switch-thumb,
  [dir="rtl"] ag-switch ui-switch[data-state="checked"] ui-switch-thumb {
    transform: translateX(-20px);
  }
  ag-switch ui-switch:has(:focus-visible) {
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: 4px;
  }
  @media (forced-colors: active) {
    ag-switch ui-switch {
      border-color: ButtonText;
    }
    ag-switch ui-switch[data-checked],
    ag-switch ui-switch[data-state="checked"] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
    ag-switch ui-switch-thumb {
      forced-color-adjust: none;
      background: ButtonText;
      border: 1px solid Canvas;
    }
  }
}`;

defineFeedback('ag-switch', host => {
  const control = host.querySelector('ui-switch');
  if (!control) return;
  host.listen(control, 'checkedchange', event => afterChange(event, () => {
    host.report(event.detail.value ? 'On' : 'Off');
    void audio.play(event.detail.value ? 'on' : 'off');
  }));
}, SWITCH_STYLES);
