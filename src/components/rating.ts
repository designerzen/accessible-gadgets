import '@ui-sdk/web/rating';
import '@ui-sdk/web/field';
import { audio, valuePitch } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const RATING_STYLES = `@layer ag-components {
  ag-rating ui-rating {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }
  ag-rating ui-rating-item {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: max(44px, var(--ag-target-size, 44px));
    min-height: max(44px, var(--ag-target-size, 44px));
    border-radius: var(--ag-radius-control, 4px);
    color: var(--ag-control-border, color-mix(in srgb, currentColor 60%, transparent));
    cursor: pointer;
  }
  ag-rating ui-rating-item svg {
    width: 28px;
    height: 28px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linejoin: round;
    pointer-events: none;
  }
  ag-rating ui-rating-item[data-filled],
  ag-rating ui-rating-item[data-highlighted] {
    color: var(--ag-accent, Highlight);
  }
  ag-rating ui-rating-item[data-filled] svg {
    fill: currentColor;
  }
  ag-rating ui-rating-item:has(:focus-visible),
  ag-rating ui-rating-item:focus-visible {
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: 2px;
  }
  @media (forced-colors: active) {
    ag-rating ui-rating-item {
      color: ButtonText;
    }
    ag-rating ui-rating-item[data-filled] {
      forced-color-adjust: none;
      color: Highlight;
    }
  }
}`;

defineFeedback('ag-rating', host => {
  const control = host.querySelector('ui-rating');
  if (!control) return;
  host.listen(control, 'valuechange', event => afterChange(event, () => {
    const max = Number(control.getAttribute('max') ?? 5) || 5;
    const val = event.detail.value;
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      host.report(`Rated ${val} out of ${max} stars`);
      void audio.play('tick', valuePitch(val, 1, max));
    } else {
      host.report('Rating cleared');
      void audio.play('off');
    }
  }));
}, RATING_STYLES);
