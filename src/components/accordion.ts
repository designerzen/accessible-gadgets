import '@ui-sdk/web/accordion';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';
import { decorativeIconCss, ICON_CHEVRON_DOWN } from './styles';

const ACCORDION_STYLES = `@layer ag-components {
  ag-accordion ui-accordion {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    max-width: 100%;
  }
  ag-accordion ui-accordion-item {
    display: block;
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 45%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    background: var(--ag-surface, Canvas);
  }
  ag-accordion ui-accordion-header {
    display: block;
  }
  ag-accordion ui-accordion-header > h3 {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 550;
  }
  ag-accordion ui-accordion-trigger {
    display: contents;
  }
  ag-accordion ui-accordion-trigger > button {
    appearance: none;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text, currentColor);
    background: transparent;
    border: 0;
    border-radius: var(--ag-radius-control, 4px);
    width: 100%;
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 10px 14px;
    margin: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-align: start;
    gap: 12px;
    cursor: pointer;
    white-space: normal;
  }
  ag-accordion ui-accordion-trigger > button:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
  }
  ag-accordion ui-accordion-trigger > button::after {
    ${decorativeIconCss(ICON_CHEVRON_DOWN, '1rem')}
    transition: transform 150ms ease;
  }
  ag-accordion ui-accordion-trigger > button[aria-expanded="true"]::after {
    transform: rotate(180deg);
  }
  ag-accordion ui-accordion-panel {
    display: block;
    padding: 0 14px 12px;
    border-top: 1px solid var(--ag-border, color-mix(in srgb, currentColor 18%, transparent));
  }
  ag-accordion ui-accordion-panel p {
    margin: 10px 0 0;
    font-size: 0.8125rem;
    line-height: 1.65;
    color: var(--ag-text-muted, currentColor);
  }
}`;

defineFeedback('ag-accordion', host => {
  const accordion = host.querySelector('ui-accordion');
  if (!accordion) return;
  host.listen(accordion, 'valuechange', event => afterChange(event, () => {
    const openValues: string[] = Array.isArray(event.detail.value) ? event.detail.value : [];
    if (openValues.length === 0) {
      host.report('All sections collapsed');
      void audio.play('off');
      return;
    }
    const labels = openValues
      .map(val => accordion.querySelector(`ui-accordion-item[value="${CSS.escape(val)}"] ui-accordion-trigger button`)?.textContent?.trim())
      .filter(Boolean);
    host.report(labels.length ? `${labels.join(', ')} expanded` : `${openValues.length} section expanded`);
    void audio.play('on');
  }));
}, ACCORDION_STYLES);
