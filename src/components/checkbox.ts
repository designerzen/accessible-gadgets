import '@ui-sdk/web/checkbox';
import '@ui-sdk/web/field';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const CHECKBOX_STYLES = `@layer ag-components {
  ag-checkbox .choice-label,
  ag-checkbox label {
    display: flex;
    gap: 14px;
    align-items: center;
    min-height: max(44px, var(--ag-target-size, 44px));
    font-size: 0.875rem;
    color: var(--ag-text, currentColor);
    cursor: pointer;
  }
  ag-checkbox ui-checkbox {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    background: var(--ag-surface, Canvas);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    border-radius: var(--ag-radius-small, 3px);
    cursor: pointer;
  }
  ag-checkbox ui-checkbox[data-checked],
  ag-checkbox ui-checkbox[data-state="checked"] {
    background: var(--ag-accent, Highlight);
    border-color: var(--ag-accent, Highlight);
    color: var(--ag-on-accent, HighlightText);
  }
  ag-checkbox ui-checkbox-indicator {
    line-height: 1;
    font-size: 1.0625rem;
  }
  ag-checkbox ui-checkbox:has(:focus-visible) {
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: 4px;
  }
  @media (forced-colors: active) {
    ag-checkbox ui-checkbox {
      border-color: ButtonText;
    }
    ag-checkbox ui-checkbox[data-checked],
    ag-checkbox ui-checkbox[data-state="checked"] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
}`;

defineFeedback('ag-checkbox', host => {
  const checkbox = host.querySelector('ui-checkbox');
  if (!checkbox) return;
  host.listen(checkbox, 'checkedchange', event => afterChange(event, () => {
    const checked = event.detail.value;
    const mixed = checked === 'indeterminate' || checked === 'mixed';
    host.report(mixed ? 'Partially selected' : checked ? 'Selected' : 'Not selected');
    void audio.play(mixed ? 'select' : checked ? 'on' : 'off');
  }));
}, CHECKBOX_STYLES);
