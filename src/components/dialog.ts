import '@ui-sdk/web/dialog';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';
import { adoptComponentSheet } from './styles';

/**
 * `mode` on ag-dialog chooses how much chrome surrounds the content:
 * - standard: sticky title bar with close button, body and footer
 * - confirm: title in the flow and no close button, so the footer actions carry the decision
 * - bare: edge-to-edge body with a floating close button; the title is only exposed to assistive tech
 */
export type AgDialogMode = 'standard' | 'confirm' | 'bare';
const DIALOG_MODES: readonly AgDialogMode[] = ['standard', 'confirm', 'bare'];

const DIALOG_STYLES = `@layer ag-components {
  ag-dialog ui-dialog {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ag-dialog ui-dialog-trigger {
    display: contents;
  }
  ag-dialog ui-dialog-trigger > button,
  ag-dialog ui-dialog-close > button {
    appearance: none;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 550;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 10px 18px;
    margin: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    white-space: normal;
  }
  ag-dialog ui-dialog-trigger > button:hover:not(:disabled),
  ag-dialog ui-dialog-close > button:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-dialog ui-dialog-close > button.primary-button {
    background: var(--ag-accent, Highlight);
    color: var(--ag-on-accent, HighlightText);
    border-color: var(--ag-accent, Highlight);
  }
  ag-dialog ui-dialog-backdrop {
    position: fixed;
    inset: 0;
    background: color-mix(in oklch, var(--ag-text, #000) 45%, transparent);
    z-index: 40;
  }
  ag-dialog ui-dialog-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 50;
    width: min(440px, calc(100vw - 32px));
    max-height: calc(100vh - 32px);
    max-height: calc(100dvh - 32px);
    overflow: auto;
    overscroll-behavior: contain;
    scroll-padding-block-start: 80px;
    padding: 0;
    background: var(--ag-surface, Canvas);
    color: var(--ag-text, CanvasText);
    border: 1px solid var(--ag-control-border, ButtonText);
    border-radius: var(--ag-radius-card, 6px);
    box-shadow: 0 20px 50px var(--ag-shadow, rgba(0, 0, 0, 0.25));
    display: flex;
    flex-direction: column;
  }
  ag-dialog ui-dialog-title {
    display: block;
    font-family: var(--ag-font-heading, inherit);
    font-size: 1.125rem;
    font-weight: 650;
    color: var(--ag-text, currentColor);
    margin: 0;
  }
  ag-dialog ui-dialog-description {
    display: block;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--ag-text-muted, currentColor);
    margin: 0;
  }
  ag-dialog ui-dialog-content > img {
    display: block;
    width: 100%;
    height: auto;
  }
  ag-dialog .dialog-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
}`;

const CHROME_STYLES = `
[hidden] { display: none !important; }
header {
  position: sticky;
  inset-block-start: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 24px;
  background: var(--ag-surface, Canvas);
  border-block-end: 1px solid var(--ag-control-border, ButtonText);
}
.title { display: block; min-width: 0; overflow-wrap: anywhere; }
.close { display: block; flex: none; margin-inline-start: auto; }
section {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 24px;
  overflow-wrap: anywhere;
}
footer { padding: 0 24px 24px; }
:host([data-mode="confirm"]) header {
  position: static;
  padding-block-end: 0;
  padding-block-start: 24px;
  border: 0;
}
:host([data-mode="confirm"]) section { padding-block-start: 14px; }
:host([data-mode="bare"]) header {
  block-size: 0;
  align-items: flex-start;
  padding: 0;
  border: 0;
}
:host([data-mode="bare"]) .close { margin-block: 12px; margin-inline: auto 12px; }
:host([data-mode="bare"]) .title {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
:host([data-mode="bare"]) section { padding: 0; }
:host([data-mode="bare"]) footer { padding: 24px; }
`;

/** Give the SDK's content element title, close, body and footer slots; it keeps the modal semantics. */
function attachChrome(content: HTMLElement): (mode: AgDialogMode) => void {
  let root = content.shadowRoot;
  if (!root) {
    root = content.attachShadow({ mode: 'open' });
    adoptComponentSheet(root, CHROME_STYLES);
    root.innerHTML = `<header part="header"><slot name="title" class="title"></slot><slot name="close" class="close"></slot></header>
      <section part="body"><slot></slot></section><footer part="footer"><slot name="footer"></slot></footer>`;
  }
  const header = root.querySelector('header')!;
  const close = root.querySelector<HTMLElement>('.close')!;
  const footer = root.querySelector('footer')!;
  const filled = (name: string) => content.querySelector(`:scope > [slot="${name}"]`) !== null;

  return mode => {
    content.dataset.mode = mode;
    // Never hide the only visible way out: Escape alone does not serve touch users.
    const otherClose = [...content.querySelectorAll('ui-dialog-close')].some(el => !el.closest('[slot="close"]'));
    close.hidden = !filled('close') || (mode === 'confirm' && otherClose);
    footer.hidden = !filled('footer') || (mode === 'bare' && filled('close'));
    header.hidden = !filled('title') && close.hidden;
  };
}

defineFeedback('ag-dialog', host => {
  const dialog = host.querySelector('ui-dialog');
  if (!dialog) return;
  const content = dialog.querySelector<HTMLElement>('ui-dialog-content');
  if (content) {
    const applyMode = attachChrome(content);
    const sync = () => {
      const mode = host.getAttribute('mode') as AgDialogMode;
      applyMode(DIALOG_MODES.includes(mode) ? mode : 'standard');
    };
    sync();
    host.listen(content.shadowRoot!, 'slotchange', sync);
    const observer = new MutationObserver(sync);
    observer.observe(host, { attributes: true, attributeFilter: ['mode'] });
    host.signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
  host.listen(dialog, 'openchange', event => afterChange(event, () => {
    host.report(event.detail.value ? 'Dialog open' : 'Dialog closed');
    void audio.play(event.detail.value ? 'on' : 'off');
  }));
}, DIALOG_STYLES);
