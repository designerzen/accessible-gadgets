import { audio } from './audio';
import { bindCollectionEvents } from './collection';
import { renderPageBodyWithSkipLink, renderWidgetCard } from './page-markup';
import { componentPages } from './pages';
import { colorModes, theme, themes, type ColorMode, type ThemeId } from './theme';

let currentEvents: AbortController | undefined;

export function hydrateApp(root: HTMLElement, slug?: string) {
  currentEvents?.abort();
  currentEvents = new AbortController();
  const { signal } = currentEvents;

  theme.apply();

  const index = slug ? componentPages.findIndex(page => page.slug === slug) : -1;
  const componentPage = index >= 0 ? componentPages[index] : undefined;

  const preferencesForm = root.querySelector<HTMLFormElement>('form.preferences-bar');
  preferencesForm?.addEventListener('submit', event => event.preventDefault(), { signal });

  const themeSelect = root.querySelector<HTMLSelectElement>('#theme-select')!;
  const modeButtonEls = [...root.querySelectorAll<HTMLButtonElement>('[data-color-mode]')];
  const themeStatus = root.querySelector<HTMLElement>('#theme-status')!;

  themeSelect.value = theme.themeId;
  for (const button of modeButtonEls) {
    button.setAttribute('aria-pressed', String(button.dataset.colorMode === theme.colorMode));
  }

  themeSelect.addEventListener('change', () => {
    const nextTheme = themeSelect.value as ThemeId;
    theme.setTheme(nextTheme);
    const label = themes.find(entry => entry.id === nextTheme)?.label ?? nextTheme;
    themeStatus.textContent = `${label} theme selected.`;
  }, { signal });

  for (const button of modeButtonEls) {
    button.addEventListener('click', () => {
      const nextMode = button.dataset.colorMode as ColorMode;
      theme.setColorMode(nextMode);
      for (const peer of modeButtonEls) {
        peer.setAttribute('aria-pressed', String(peer.dataset.colorMode === nextMode));
      }
      const label = colorModes.find(mode => mode.id === nextMode)?.label ?? nextMode;
      themeStatus.textContent = `${label} color mode selected.`;
    }, { signal });
  }

  const copyButton = root.querySelector<HTMLButtonElement>('[data-copy-code]');
  const codeSource = root.querySelector<HTMLElement>('[data-code-source]');
  const copyStatus = root.querySelector<HTMLElement>('[data-copy-status]');
  copyButton?.addEventListener('click', async () => {
    const text = codeSource?.textContent ?? '';
    try {
      await navigator.clipboard?.writeText(text);
      if (copyStatus) copyStatus.textContent = 'Code copied to clipboard.';
      copyButton.textContent = 'Copied';
      setTimeout(() => {
        if (!signal.aborted) copyButton.textContent = 'Copy code';
      }, 2000);
    } catch {
      if (copyStatus) copyStatus.textContent = 'Copy unavailable; select code manually.';
    }
  }, { signal });

  const volume = root.querySelector<HTMLInputElement>('#cue-volume')!;
  const volumeReadout = root.querySelector<HTMLOutputElement>('.volume-readout')!;
  const soundToggle = root.querySelector<HTMLButtonElement>('#sound-toggle')!;
  const audioStatus = root.querySelector<HTMLElement>('#audio-status')!;

  const syncAudio = (announce = false) => {
    const percent = `${Math.round(audio.volume * 100)}%`;
    volume.value = String(audio.volume);
    volumeReadout.textContent = percent;
    volume.setAttribute('aria-valuetext', percent);
    soundToggle.setAttribute('aria-pressed', String(audio.enabled));
    soundToggle.querySelector('span')!.textContent = audio.enabled ? 'On' : 'Off';

    if (audio.unavailable) {
      audioStatus.textContent = audio.enabled
        ? 'Sound cues requested, but Web Audio API is unavailable; visual feedback remains active.'
        : 'Sound cues off.';
    } else if (announce) {
      audioStatus.textContent = audio.enabled ? `Sound cues on at ${percent} volume.` : 'Sound cues off.';
    }
  };

  syncAudio(false);
  audio.addEventListener('settingschange', () => syncAudio(false), { signal });

  volume.addEventListener('input', () => {
    audio.setVolume(Number(volume.value));
  }, { signal });
  volume.addEventListener('change', () => {
    syncAudio(true);
    if (audio.enabled) void audio.play('tick', 0);
  }, { signal });

  soundToggle.addEventListener('click', () => {
    audio.setEnabled(!audio.enabled);
    syncAudio(true);
    if (audio.enabled) void audio.play('success');
  }, { signal });

  const playground = root.querySelector<HTMLElement>('#playground');
  let collectionEvents: AbortController | undefined;
  const bindPlayground = () => {
    collectionEvents?.abort();
    collectionEvents = new AbortController();
    signal.addEventListener('abort', () => collectionEvents?.abort(), { once: true });
    if (playground) bindCollectionEvents(playground, collectionEvents.signal);
  };
  bindPlayground();

  root.querySelector('#reset-example')?.addEventListener('click', () => {
    if (!componentPage || !playground) return;
    const oldCard = playground.querySelector('.widget-card');
    if (oldCard) {
      oldCard.outerHTML = renderWidgetCard(componentPage.slug, true, '../');
    }
    bindPlayground();
    root.querySelector<HTMLElement>('#reset-example')?.focus();
  }, { signal });

  const skipLink = root.querySelector<HTMLAnchorElement>('.skip-link') ?? document.querySelector<HTMLAnchorElement>('.skip-link');
  if (skipLink && playground) {
    playground.tabIndex = -1;
    skipLink.addEventListener('click', () => {
      queueMicrotask(() => playground.focus());
    }, { signal });
  }

  return {
    dispose: () => currentEvents?.abort(),
  };
}

export function renderApp(root: HTMLElement, slug?: string) {
  const index = slug ? componentPages.findIndex(page => page.slug === slug) : -1;
  const componentPage = index >= 0 ? componentPages[index] : undefined;
  theme.apply();
  root.innerHTML = renderPageBodyWithSkipLink(slug, {
    themeId: theme.themeId,
    colorMode: theme.colorMode,
  });
  document.title = componentPage
    ? `${componentPage.title} test — Accessible Gadgets`
    : 'Accessible Gadgets — Accessible Web Components';
  return hydrateApp(root, slug);
}
