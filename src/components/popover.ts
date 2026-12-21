import '@ui-sdk/web/popover';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';

/**
 * A non-modal popover: a trigger button that opens a panel of related controls beside it, such as
 * the settings behind a toolbar readout. The rest of the page stays usable; Escape, an outside
 * press, or focus leaving the panel closes it and returns focus to the trigger.
 */
const POPOVER_STYLES = `@layer ag-components {
  ag-popover {
    display: inline-flex;
    min-width: 0;
    max-width: 100%;
  }
  ag-popover[hidden] {
    display: none;
  }
  ag-popover ui-popover {
    display: contents;
  }
  ag-popover ui-popover-trigger {
    display: contents;
  }
  ag-popover ui-popover-trigger > button {
    appearance: none;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    min-width: max(44px, var(--ag-target-size, 44px));
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 6px 12px;
    margin: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  ag-popover ui-popover-trigger > button::after {
    content: "";
    flex: none;
    width: 0.4em;
    height: 0.4em;
    border-inline-end: 2px solid currentColor;
    border-block-end: 2px solid currentColor;
    transform: translateY(-25%) rotate(45deg);
    transition: transform 150ms ease;
  }
  ag-popover[no-caret] ui-popover-trigger > button::after {
    display: none;
  }
  ag-popover ui-popover-trigger > button[aria-expanded="true"]::after {
    transform: translateY(25%) rotate(-135deg);
  }
  ag-popover ui-popover-trigger > button:hover:not(:disabled),
  ag-popover ui-popover-trigger > button[aria-expanded="true"] {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-popover ui-popover-trigger > button:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  ag-popover ui-popover-content {
    z-index: var(--ag-popover-layer, 50);
    box-sizing: border-box;
    inline-size: var(--ag-popover-width, min(24rem, calc(100vw - 16px)));
    max-inline-size: min(var(--available-width, 100vw), calc(100vw - 16px));
    max-block-size: min(var(--available-height, 80vh), 80vh);
    overflow: auto;
    overscroll-behavior: contain;
    padding: 16px;
    background: var(--ag-surface, Canvas);
    color: var(--ag-text, CanvasText);
    border: 1px solid var(--ag-control-border, ButtonText);
    border-radius: var(--ag-radius-card, 6px);
    box-shadow: 0 16px 40px var(--ag-shadow, rgba(0, 0, 0, 0.2));
    display: flex;
    flex-direction: column;
    gap: 12px;
    transform-origin: var(--transform-origin, top);
  }
  ag-popover ui-popover-content[hidden] {
    display: none;
  }
  ag-popover ui-popover-title {
    font-family: var(--ag-font-heading, inherit);
    font-size: 1rem;
    font-weight: 650;
    margin: 0;
  }
  ag-popover ui-popover-description {
    font-size: 0.8125rem;
    line-height: 1.5;
    color: var(--ag-text-muted, currentColor);
    margin: 0;
  }
  @media (prefers-reduced-motion: no-preference) {
    ag-popover ui-popover-content[data-open] {
      animation: ag-popover-in 120ms ease-out;
    }
  }
  @keyframes ag-popover-in {
    from { opacity: 0; scale: 0.97; }
  }
  @media (forced-colors: active) {
    ag-popover ui-popover-content {
      border-color: CanvasText;
    }
  }
}`;

defineFeedback('ag-popover', host => {
  const popover = host.querySelector('ui-popover');
  if (!popover) return;
  host.listen(popover, 'openchange', event => afterChange(event, () => {
    const open = event.detail.value === true;
    const name = host.getAttribute('label') ?? 'Panel';
    host.report(open ? `${name} open` : `${name} closed`);
    void audio.play(open ? 'on' : 'off');
  }));
}, POPOVER_STYLES);
