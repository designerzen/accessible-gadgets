import { audio } from './audio';

export function bindCollectionEvents(root: ParentNode, signal?: AbortSignal) {
  root.querySelectorAll<HTMLElement>('.slider-units-fieldset').forEach(fieldset => {
    const slider = fieldset.parentElement?.querySelector('ag-slider') as (HTMLElement & { units: string }) | null;
    if (!slider) return;
    const buttons = [...fieldset.querySelectorAll<HTMLButtonElement>('[data-slider-unit]')];
    const input = fieldset.querySelector<HTMLInputElement>('#slider-units-input');
    const syncPressed = () => {
      const current = slider.units;
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String((button.dataset.sliderUnit ?? '') === current));
      }
    };
    syncPressed();
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const next = button.dataset.sliderUnit ?? '';
        slider.units = next;
        if (input) input.value = next;
        syncPressed();
        void audio.play('select');
      }, { signal });
    }
    input?.addEventListener('input', () => {
      slider.units = input.value;
      syncPressed();
    }, { signal });
  });

  for (const option of ['slider', 'text'] as const) {
    root.querySelectorAll<HTMLButtonElement>(`[data-number-${option}-toggle]`).forEach(toggle => {
      const numberEl = toggle.parentElement?.querySelector('ag-number');
      if (!numberEl) return;
      const syncToggle = () => {
        toggle.setAttribute('aria-pressed', String(numberEl[option]));
        const stateText = toggle.querySelector('span');
        if (stateText) stateText.textContent = numberEl[option] ? 'On' : 'Off';
      };
      syncToggle();
      toggle.addEventListener('click', () => {
        numberEl[option] = !numberEl[option];
        syncToggle();
        void audio.play(numberEl[option] ? 'on' : 'off');
      }, { signal });
    });
  }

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

  root.querySelectorAll<HTMLElement>('.button-container-playground').forEach(playground => {
    const slider = playground.querySelector<HTMLInputElement>('#button-container-width');
    const readout = playground.querySelector<HTMLOutputElement>('.container-width-readout');
    const box = playground.querySelector<HTMLElement>('[data-button-resize-box]');
    if (!slider || !box) return;
    const syncWidth = () => {
      const px = `${slider.value}px`;
      box.style.width = px;
      if (readout) readout.textContent = px;
      slider.setAttribute('aria-valuetext', `${slider.value} pixels`);
    };
    syncWidth();
    slider.addEventListener('input', syncWidth, { signal });
  });

  root.querySelectorAll<HTMLElement>('.figure-configurator').forEach(configurator => {
    const figure = configurator.parentElement?.querySelector<
      HTMLElement & { altStrategy: string; resolvedAlt: string; reload: (opts?: { simulateMs?: number }) => Promise<void> }
    >('ag-figure');
    if (!figure) return;

    const placementBtns = [...configurator.querySelectorAll<HTMLButtonElement>('[data-figure-placement]')];
    const aspectBtns = [...configurator.querySelectorAll<HTMLButtonElement>('[data-figure-aspect]')];
    const fitBtns = [...configurator.querySelectorAll<HTMLButtonElement>('[data-figure-fit]')];
    const decorativeBtn = configurator.querySelector<HTMLButtonElement>('[data-figure-decorative]');
    const replayLoadBtn = configurator.querySelector<HTMLButtonElement>('[data-figure-replay-load]');
    const strategyEl = configurator.querySelector<HTMLElement>('[data-figure-alt-strategy]');
    const altOutput = configurator.querySelector<HTMLOutputElement>('[data-figure-alt-output]');

    const syncAltReadout = () => {
      if (strategyEl) strategyEl.textContent = figure.altStrategy || figure.dataset.altStrategy || 'author';
      if (altOutput) {
        altOutput.textContent = figure.resolvedAlt || '(empty — decorative or deduplicated with figcaption)';
      }
    };

    const syncButtons = () => {
      const placement = figure.getAttribute('placement') || 'top';
      const aspect = figure.getAttribute('aspect') || '16/9';
      const fit = figure.getAttribute('fit') || 'cover';
      const decorative = figure.hasAttribute('decorative');

      for (const btn of placementBtns) {
        btn.setAttribute('aria-pressed', String(btn.dataset.figurePlacement === placement));
      }
      for (const btn of aspectBtns) {
        btn.setAttribute('aria-pressed', String(btn.dataset.figureAspect === aspect));
      }
      for (const btn of fitBtns) {
        btn.setAttribute('aria-pressed', String(btn.dataset.figureFit === fit));
      }
      if (decorativeBtn) {
        decorativeBtn.setAttribute('aria-pressed', String(decorative));
        const span = decorativeBtn.querySelector('span');
        if (span) span.textContent = decorative ? 'On' : 'Off';
      }
      syncAltReadout();
    };

    for (const btn of placementBtns) {
      btn.addEventListener('click', () => {
        figure.setAttribute('placement', btn.dataset.figurePlacement || 'top');
        syncButtons();
        void audio.play('select');
      }, { signal });
    }
    for (const btn of aspectBtns) {
      btn.addEventListener('click', () => {
        figure.setAttribute('aspect', btn.dataset.figureAspect || '16/9');
        syncButtons();
        void audio.play('select');
      }, { signal });
    }
    for (const btn of fitBtns) {
      btn.addEventListener('click', () => {
        figure.setAttribute('fit', btn.dataset.figureFit || 'cover');
        syncButtons();
        void audio.play('select');
      }, { signal });
    }
    decorativeBtn?.addEventListener('click', () => {
      if (figure.hasAttribute('decorative')) figure.removeAttribute('decorative');
      else figure.setAttribute('decorative', '');
      syncButtons();
      void audio.play(figure.hasAttribute('decorative') ? 'on' : 'off');
    }, { signal });
    replayLoadBtn?.addEventListener('click', () => {
      void figure.reload({ simulateMs: 900 });
    }, { signal });

    figure.addEventListener('altchange', syncAltReadout, { signal });
    syncButtons();
  });
}
