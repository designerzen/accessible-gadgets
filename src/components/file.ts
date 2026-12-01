import '@ui-sdk/web/file-input';
import '@ui-sdk/web/field';
import { audio } from '../audio';
import { afterChange, defineFeedback } from './feedback';
import { decorativeIconCss, ICON_ARROW_UP } from './styles';

const FILE_STYLES = `@layer ag-components {
  ag-file ui-file-input {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ag-file ui-file-input-dropzone {
    border: 1px dashed var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    background: var(--ag-surface-muted, color-mix(in srgb, currentColor 5%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    padding: 20px 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: center;
    text-align: center;
    font-size: 0.8125rem;
    color: var(--ag-text-muted, currentColor);
  }
  ag-file ui-file-input-dropzone::before {
    ${decorativeIconCss(ICON_ARROW_UP, '1.5rem')}
    display: block;
    background-color: var(--ag-accent, currentColor);
  }
  ag-file ui-file-input-dropzone p {
    margin: 0;
  }
  ag-file ui-file-input-dropzone[data-dragging] {
    border-style: solid;
    border-width: 2px;
    border-color: var(--ag-accent, currentColor);
  }
  ag-file ui-file-input-dropzone[data-drag-reject] {
    border-style: dashed;
    border-width: 2px;
    border-color: var(--ag-error, crimson);
  }
  ag-file ui-file-input-trigger button,
  ag-file ui-file-input-item button {
    appearance: none;
    font: inherit;
    font-size: 0.8125rem;
    color: var(--ag-text, currentColor);
    background: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, color-mix(in srgb, currentColor 65%, transparent));
    border-radius: var(--ag-radius-control, 4px);
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 8px 14px;
    margin: 0;
    cursor: pointer;
  }
  ag-file ui-file-input-trigger button:hover:not(:disabled),
  ag-file ui-file-input-item button:hover:not(:disabled) {
    background: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 6%, transparent));
    border-color: var(--ag-accent, currentColor);
  }
  ag-file ui-file-input-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    font-size: 0.8125rem;
    margin-top: 12px;
    overflow-wrap: anywhere;
  }
  @media (forced-colors: active) {
    ag-file ui-file-input-dropzone::before {
      background-color: CanvasText;
    }
  }
}`;

defineFeedback('ag-file', host => {
  const control = host.querySelector('ui-file-input');
  if (!control) return;
  const cleanupHiddenFileInput = () => {
    if (!host.isConnected) return;
    const hiddenInput = control.querySelector<HTMLInputElement>(':scope > input[type="file"][aria-hidden="true"]');
    const triggerButton = control.querySelector<HTMLElement>('ui-file-input-trigger button, [data-slot="file-input-trigger"]');
    if (!hiddenInput || !triggerButton) return;
    if (hiddenInput.id && (hiddenInput.id === triggerButton.id || hiddenInput.id.endsWith('-control'))) {
      hiddenInput.removeAttribute('id');
    }
    hiddenInput.removeAttribute('aria-labelledby');
    hiddenInput.removeAttribute('aria-describedby');
  };
  queueMicrotask(cleanupHiddenFileInput);
  if (host.querySelector('[data-feedback]')) {
    // Avoid duplicating status updates from the SDK's internal live region.
    (control as HTMLElement & { announcement?: () => null }).announcement = () => null;
  }
  host.listen(control, 'valuechange', event => afterChange(event, () => {
    host.report(`${event.detail.value.length} file${event.detail.value.length === 1 ? '' : 's'} selected`);
    void audio.play(event.detail.value.length ? 'success' : 'off');
  }));
  host.listen(control, 'reject', (event: CustomEvent<{ value?: Array<{ reasons?: string[] }> }>) => {
    const reasons = new Set((event.detail?.value ?? []).flatMap(item => item.reasons ?? []));
    const reasonText = reasons.has('file-too-large')
      ? 'file is larger than 1 MB'
      : reasons.has('file-type')
        ? 'unsupported file type'
        : reasons.has('file-too-small')
          ? 'file is too small'
          : reasons.has('too-many-files')
            ? 'too many files selected'
            : '';
    host.report(reasonText
      ? `File not accepted: ${reasonText}. Choose a text file under 1 MB.`
      : 'File not accepted. Choose a text file under 1 MB.');
    void audio.play('error');
  });
}, FILE_STYLES);
