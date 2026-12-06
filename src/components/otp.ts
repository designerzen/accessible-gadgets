import '@ui-sdk/web/otp-input';
import '@ui-sdk/web/field';
import { audio, valuePitch } from '../audio';
import { afterChange, defineFeedback } from './feedback';

const OTP_STYLES = `@layer ag-components {
  ag-otp ui-otp-input {
    position: relative;
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    max-width: 100%;
  }
  ag-otp ui-otp-input-group {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  ag-otp ui-otp-input-slot {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: max(46px, var(--ag-step-size, 46px));
    font-family: var(--ag-font-mono, ui-monospace, monospace);
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
  }
  ag-otp ui-otp-input-slot[data-active] {
    border-color: var(--ag-accent, Highlight);
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: 2px;
  }
  ag-otp ui-otp-input-separator {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--ag-text-muted, currentColor);
    font-weight: 600;
    padding: 0 2px;
    user-select: none;
  }
  @media (forced-colors: active) {
    ag-otp ui-otp-input-slot {
      border-color: ButtonText;
    }
    ag-otp ui-otp-input-slot[data-active] {
      border-color: Highlight;
      outline-color: Highlight;
    }
  }
}`;

defineFeedback('ag-otp', host => {
  const otp = host.querySelector('ui-otp-input');
  if (!otp) return;
  host.listen(otp, 'valuechange', event => afterChange(event, () => {
    const value = String(event.detail.value ?? '');
    const maxLength = Number(otp.getAttribute('max-length') ?? 6) || 6;
    if (value.length === 0) {
      host.report(`0 of ${maxLength} digits entered`);
      void audio.play('off');
    } else if (value.length >= maxLength) {
      host.report(`Code complete (${maxLength} of ${maxLength} digits)`);
      void audio.play('success');
    } else {
      host.report(`${value.length} of ${maxLength} digits entered`);
      void audio.play('tick', valuePitch(value.length, 1, maxLength));
    }
  }));
}, OTP_STYLES);
