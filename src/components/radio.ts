import '@ui-sdk/web/radio';
import '@ui-sdk/web/field';
import { audio, valuePitch } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const RADIO_STYLES = `@layer ag-components {
  ag-radio fieldset {
    border: 0;
    margin: 0;
    padding: 0;
    min-inline-size: 0;
    max-width: 100%;
  }
  ag-radio legend {
    padding: 0;
    margin: 0 0 6px;
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text, currentColor);
  }
  ag-radio ui-radio-group {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 20px;
    margin-top: 10px;
  }
  ag-radio .radio-choice {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: max(44px, var(--ag-target-size, 44px));
    min-width: 44px;
    font-size: 0.875rem;
    color: var(--ag-text, currentColor);
    cursor: pointer;
  }
  ag-radio ui-radio {
    width: 21px;
    height: 21px;
    flex-shrink: 0;
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    background: var(--ag-surface, Canvas);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    border-radius: var(--ag-radius-round, 999px);
    cursor: pointer;
  }
  ag-radio ui-radio-indicator {
    width: 11px;
    height: 11px;
    border-radius: var(--ag-radius-round, 999px);
    background: var(--ag-accent, currentColor);
  }
  ag-radio ui-radio:has(:focus-visible) {
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: 4px;
  }
  @media (forced-colors: active) {
    ag-radio ui-radio {
      border-color: ButtonText;
    }
    ag-radio ui-radio-indicator {
      forced-color-adjust: none;
      background: Highlight;
    }
  }
}`;

defineFeedback('ag-radio', host => {
  const group = host.querySelector('ui-radio-group');
  if (!group) return;
  host.listen(group, 'valuechange', event => afterChange(event, () => {
    const radios = [...group.querySelectorAll('ui-radio')];
    const index = radios.findIndex(radio => radio.getAttribute('value') === event.detail.value);
    const label = index >= 0 ? radios[index]?.closest('label')?.textContent?.trim() : undefined;
    host.report(label ? `${label} selected` : 'No selection');
    if (index >= 0) void audio.play('tick', valuePitch(index, 0, radios.length - 1));
    else void audio.play('off');
  }));
}, RADIO_STYLES);
