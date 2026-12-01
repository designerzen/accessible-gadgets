import '@ui-sdk/web/password-input';
import '@ui-sdk/web/field';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const PASSWORD_STYLES = `@layer ag-components {
  ag-password ui-password-input {
    display: flex;
    gap: 8px;
    min-width: 0;
    max-width: 100%;
  }
  ag-password input {
    font: inherit;
    min-width: 0;
    flex: 1;
    min-height: max(44px, var(--ag-step-size, 46px));
    padding: 10px 13px;
    margin: 0;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    font-size: max(16px, var(--ag-control-font-size, 1rem));
  }
  ag-password input::placeholder {
    color: var(--ag-text-muted, currentColor);
    opacity: 1;
  }
  ag-password ui-password-input-toggle button {
    appearance: none;
    font: inherit;
    font-size: 0.8125rem;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    min-width: 68px;
    min-height: max(44px, var(--ag-step-size, 46px));
    padding: 10px 14px;
    margin: 0;
    flex-shrink: 0;
    cursor: pointer;
  }
  ag-password ui-password-input-toggle button:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-password ui-password-input-toggle button[aria-pressed="true"] {
    background: var(--ag-accent, Highlight);
    color: var(--ag-on-accent, HighlightText);
    border-color: var(--ag-accent, Highlight);
  }
  ag-password ui-password-input-toggle button[aria-pressed="true"]:hover {
    background: var(--ag-accent-hover, color-mix(in oklch, var(--ag-accent, Highlight) 90%, var(--ag-surface, Canvas)));
    color: var(--ag-on-accent, HighlightText);
  }
  ag-password .caps-lock-note {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--ag-text, currentColor);
    font-weight: 600;
    min-height: 0;
  }
  ag-password .caps-lock-note:empty {
    display: none;
  }
  @media (forced-colors: active) {
    ag-password ui-password-input-toggle button[aria-pressed="true"] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }
  }
}`;

defineFeedback('ag-password', host => {
  const control = host.querySelector('ui-password-input');
  if (!control) return;
  const capsLock = host.querySelector<HTMLElement>('[data-caps-lock]');
  const updateCapsLock = () => {
    if (!capsLock) return;
    const message = control.hasAttribute('data-capslock') ? 'Caps Lock is on' : '';
    if (capsLock.textContent !== message) capsLock.textContent = message;
  };
  updateCapsLock();
  if (capsLock) {
    const observer = new MutationObserver(updateCapsLock);
    observer.observe(control, { attributes: true, attributeFilter: ['data-capslock'] });
    host.signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
  host.listen(control, 'visiblechange', event => afterChange(event, () => {
    const visible = Boolean(event.detail.value);
    host.report(visible ? 'Password visible' : 'Password hidden');
    void audio.play(visible ? 'on' : 'off');
  }));
}, PASSWORD_STYLES);
