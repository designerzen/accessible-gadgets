import { audio } from './audio';

export function bindCollectionEvents(root: ParentNode, signal?: AbortSignal) {
  root.querySelectorAll<HTMLButtonElement>('[data-number-slider-toggle]').forEach(toggle => {
    const numberEl = toggle.previousElementSibling as (HTMLElement & { slider: boolean }) | null;
    if (!numberEl || numberEl.localName !== 'ag-number') return;
    const syncToggle = () => {
      const enabled = numberEl.slider;
      toggle.setAttribute('aria-pressed', String(enabled));
      const stateText = toggle.querySelector('span');
      if (stateText) stateText.textContent = enabled ? 'On' : 'Off';
    };
    syncToggle();
    toggle.addEventListener('click', () => {
      numberEl.slider = !numberEl.slider;
      syncToggle();
      void audio.play(numberEl.slider ? 'on' : 'off');
    }, { signal });
  });

  const progress = root.querySelector('ag-progress');
  const progressBar = progress?.querySelector('ui-progress');
  const progressStep = root.querySelector<HTMLButtonElement>('[data-progress-step]');
  const progressFeedback = progress?.querySelector<HTMLElement>('[data-feedback]');
  progressStep?.addEventListener('click', () => {
    if (!progress || !progressBar || progressStep.getAttribute('aria-disabled') === 'true') return;
    const next = Math.min(100, Number(progressBar.getAttribute('value') ?? 0) + 25);
    progressBar.setAttribute('value', String(next));
    progressStep.setAttribute('aria-disabled', String(next >= 100));
    progress.dispatchEvent(new Event('announce'));
  }, { signal });

  root.querySelector('[data-progress-reset]')?.addEventListener('click', () => {
    if (!progress || !progressBar) return;
    progressBar.setAttribute('value', '0');
    progressStep?.removeAttribute('aria-disabled');
    if (progressFeedback) progressFeedback.textContent = 'Ready to begin';
  }, { signal });

  root.querySelector('[data-meter-listen]')?.addEventListener('click', () => {
    root.querySelector('ag-meter')?.dispatchEvent(new Event('announce'));
  }, { signal });

  root.querySelectorAll<HTMLInputElement>('input[type="color"]').forEach(input => {
    const readout = input.closest('ui-field')?.querySelector<HTMLOutputElement>('[data-color-value]');
    const syncColor = () => { if (readout) readout.textContent = input.value; };
    syncColor();
    input.addEventListener('input', syncColor, { signal });
    input.addEventListener('change', syncColor, { signal });
  });
}
