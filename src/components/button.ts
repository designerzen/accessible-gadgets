import '@ui-sdk/web/button';
import { audio } from '../audio';
import { defineFeedback } from './feedback';
import { ICON_ARROW_UP_RIGHT, NAMED_ICONS } from './styles';

const BUTTON_STYLES = `@layer ag-components {
  ag-button {
    container: ag-button / inline-size;
  }
  ag-button ui-button {
    display: inline-flex;
    align-self: flex-start;
    max-width: 100%;
  }
  ag-button[full-width] ui-button,
  ag-button[full-width] button {
    width: 100%;
  }
  ag-button button {
    --ag-button-unit: clamp(0.625rem, 0.5rem + 1cqi, 0.8rem);
    --ag-button-padding-block: var(--ag-button-unit);
    --ag-button-padding-inline: calc((1lh - 1cap) / 2 + var(--ag-button-padding-block) + 0.35rem);
    --ag-button-gap: clamp(0.5rem, 0.4rem + 1cqi, 0.8rem);
    --ag-button-font-size: clamp(0.875rem, 0.84rem + 0.3cqi, 0.95rem);
    --ag-button-radius: var(--ag-radius-control, 2px);
    --ag-button-border-width: var(--ag-border-width, 1.5px);
    --ag-button-depth: var(--ag-depth, 2px);
    --ag-button-gradient-angle: 180deg;

    /* Lea Verou icon tokens: customize icon size/color/glyph without touching pseudo-elements */
    --ag-button-icon-size: var(--ag-icon-style-size, clamp(1rem, 0.88rem + 1.2cqi, 1.15rem));
    --ag-button-icon-color: var(--ag-icon-style-color, currentColor);
    --ag-button-text-track: minmax(0, auto);

    /* Default (secondary) surface tokens derived from theme */
    --ag-button-bg: var(--ag-surface, Canvas);
    --ag-button-bg-hover: var(--ag-surface-hover, color-mix(in oklch, var(--ag-surface, Canvas) 92%, var(--ag-accent, currentColor)));
    --ag-button-bg-active: var(--ag-surface-active, color-mix(in oklch, var(--ag-surface, Canvas) 84%, var(--ag-accent, currentColor)));
    --ag-button-fg: var(--ag-text, currentColor);
    --ag-button-fg-hover: var(--ag-text, currentColor);
    --ag-button-fg-active: var(--ag-text, currentColor);
    --ag-button-border: var(--ag-control-border, color-mix(in oklch, currentColor 65%, transparent));
    --ag-button-border-hover: var(--ag-accent, currentColor);
    --ag-button-edge: color-mix(in oklch, var(--ag-control-border, currentColor) 45%, transparent);
    --ag-button-gradient: linear-gradient(var(--ag-button-gradient-angle), var(--ag-shine, transparent), transparent 65%);
    --ag-button-gradient-hover: linear-gradient(var(--ag-button-gradient-angle), var(--ag-shine-hover, transparent), transparent 65%);

    appearance: none;
    -webkit-appearance: none;
    position: relative;
    display: inline-grid;
    grid-template-columns: var(--ag-button-text-track);
    grid-template-rows: minmax(1lh, auto);
    grid-template-areas: "text";
    column-gap: var(--ag-button-gap);
    justify-items: center;
    align-items: center;
    justify-content: center;
    align-content: center;
    align-self: flex-start;

    min-width: max(44px, var(--ag-target-size, 44px));
    min-height: max(44px, var(--ag-target-size, 44px));
    max-width: 100%;
    padding: var(--ag-button-padding-block) var(--ag-button-padding-inline);
    margin: 0;

    font: inherit;
    font-size: var(--ag-button-font-size);
    font-weight: var(--ag-button-font-weight, 560);
    line-height: 1.3;
    letter-spacing: 0.01em;
    text-align: center;
    white-space: normal;
    overflow-wrap: anywhere;

    color: var(--ag-button-fg);
    background-color: var(--ag-button-bg);
    background-image: var(--ag-button-gradient);
    border: var(--ag-button-border-width) solid var(--ag-button-border);
    border-radius: var(--ag-button-radius);
    box-shadow: 0 var(--ag-button-depth) 0 var(--ag-button-edge);

    cursor: pointer;
    transition: transform 60ms cubic-bezier(0.2, 0, 0.38, 0.9);
  }

  /* Progressive squircle corners when radius is customized */
  @supports (corner-shape: squircle) {
    ag-button button {
      corner-shape: squircle;
    }
  }

  /* Icon grid geometry: zero inner wrappers needed for bare text nodes */
  ag-button[data-has-icon] button,
  ag-button button.primary-button,
  ag-button button[data-icon] {
    grid-template-columns: var(--ag-button-icon-size) var(--ag-button-text-track);
    grid-template-areas: "icon text";
  }

  /* Trailing icon (default for .primary-button and icon-position="end") */
  ag-button button.primary-button,
  ag-button[icon-position="end"][data-has-icon] button,
  ag-button button.icon-end,
  ag-button button.icon-right {
    grid-template-columns: var(--ag-button-text-track) var(--ag-button-icon-size);
    grid-template-areas: "text icon";
  }

  /* Explicit start icon overrides .primary-button trailing default */
  ag-button[icon-position="start"][data-has-icon] button,
  ag-button button.icon-start,
  ag-button button.icon-left {
    grid-template-columns: var(--ag-button-icon-size) var(--ag-button-text-track);
    grid-template-areas: "icon text";
  }

  /* Independent text alignment (logical properties for automatic RTL support) */
  ag-button[align="start"] button,
  ag-button button.align-start,
  ag-button button.align-left {
    --ag-button-text-track: minmax(0, 1fr);
    justify-items: start;
    text-align: start;
  }
  ag-button[align="end"] button,
  ag-button button.align-end,
  ag-button button.align-right {
    --ag-button-text-track: minmax(0, 1fr);
    justify-items: end;
    text-align: end;
  }
  ag-button[align="center"] button,
  ag-button button.align-center {
    --ag-button-text-track: minmax(0, 1fr);
    justify-items: center;
    text-align: center;
  }

  /* Dual-layer decorative SVG mask icon (foreground + subtle depth echo) */
  ag-button[data-has-icon] button::before,
  ag-button[data-has-icon] button::after,
  ag-button button.primary-button::before,
  ag-button button.primary-button::after,
  ag-button button[data-icon]::before,
  ag-button button[data-icon]::after {
    content: "";
    grid-area: icon;
    place-self: center;
    width: var(--ag-button-icon-size);
    height: var(--ag-button-icon-size);
    background-color: var(--ag-button-icon-color);
    pointer-events: none;
    forced-color-adjust: none;
    -webkit-mask: var(--ag-button-icon, url("${ICON_ARROW_UP_RIGHT}")) center / contain no-repeat;
    mask: var(--ag-button-icon, url("${ICON_ARROW_UP_RIGHT}")) center / contain no-repeat;
    transition: transform 140ms cubic-bezier(0.2, 0, 0.38, 0.9), opacity 140ms ease;
  }

  ag-button[data-has-icon] button::before,
  ag-button button.primary-button::before,
  ag-button button[data-icon]::before {
    z-index: 2;
  }

  ag-button[data-has-icon] button::after,
  ag-button button.primary-button::after,
  ag-button button[data-icon]::after {
    z-index: 1;
    transform: translateY(var(--ag-button-depth));
    background-color: color-mix(in oklch, var(--ag-button-icon-color) 28%, transparent);
  }

  /* Explicit icon="none" suppresses default .primary-button icon */
  ag-button[icon="none"] button {
    grid-template-columns: var(--ag-button-text-track);
    grid-template-areas: "text";
  }
  ag-button[icon="none"] button::before,
  ag-button[icon="none"] button::after {
    content: none;
  }

  /* High-contrast theme removes subtle depth echo */
  :root[data-theme="high-contrast"] ag-button button::after {
    display: none;
  }

  /* Mirror directional arrows in RTL */
  :dir(rtl) ag-button[data-directional-icon] button::before,
  :dir(rtl) ag-button[data-directional-icon] button::after {
    scale: -1 1;
  }

  /* Primary variant */
  ag-button[variant="primary"] button,
  ag-button button.primary-button {
    --ag-button-bg: var(--ag-accent, ButtonText);
    --ag-button-bg-hover: var(--ag-accent-hover, color-mix(in oklch, var(--ag-accent, ButtonText) 88%, var(--ag-surface, Canvas)));
    --ag-button-bg-active: var(--ag-accent-active, color-mix(in oklch, var(--ag-accent, ButtonText) 80%, light-dark(black, white)));
    --ag-button-fg: var(--ag-on-accent, Canvas);
    --ag-button-fg-hover: var(--ag-on-accent-hover, var(--ag-on-accent, Canvas));
    --ag-button-fg-active: var(--ag-on-accent-active, var(--ag-on-accent, Canvas));
    --ag-button-border: var(--ag-accent, ButtonText);
    --ag-button-border-hover: var(--ag-accent-hover, var(--ag-accent, ButtonText));
    --ag-button-edge: color-mix(in oklch, var(--ag-accent, ButtonText) 55%, light-dark(black, transparent));
  }

  /* Tertiary actions have less visual weight but retain a visible boundary. */
  ag-button[variant="tertiary"] button,
  ag-button[variant="close"] button {
    --ag-button-bg: transparent;
    --ag-button-bg-hover: var(--ag-surface-hover, Canvas);
    --ag-button-bg-active: var(--ag-surface-active, Canvas);
    --ag-button-border: var(--ag-control-border, currentColor);
    --ag-button-edge: transparent;
    --ag-button-gradient: none;
    --ag-button-gradient-hover: none;
  }

  /* Close remains a named native button with a 44px target. */
  ag-button[variant="close"][data-has-icon] button {
    grid-template-columns: var(--ag-button-icon-size) 0;
    grid-template-areas: "icon text";
    column-gap: 0;
    font-size: 0;
    padding-inline: var(--ag-button-padding-block);
    overflow: hidden;
  }

  /* An author-supplied SVG is decorative; button text supplies the name. */
  ag-button[data-custom-icon] button > [data-button-icon] {
    grid-area: icon;
    width: var(--ag-button-icon-size);
    height: var(--ag-button-icon-size);
    color: var(--ag-button-icon-color);
    pointer-events: none;
  }
  ag-button[data-custom-icon] button::before,
  ag-button[data-custom-icon] button::after { content: none; }

  /* Ghost variant: transparent resting fill with crisp >= 3:1 boundary */
  ag-button[variant="ghost"] button,
  ag-button button.ghost {
    --ag-button-bg: transparent;
    --ag-button-bg-hover: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
    --ag-button-bg-active: var(--ag-accent-soft-hover, color-mix(in oklch, var(--ag-accent, currentColor) 14%, transparent));
    --ag-button-fg: var(--ag-accent, currentColor);
    --ag-button-fg-hover: var(--ag-accent, currentColor);
    --ag-button-fg-active: var(--ag-accent, currentColor);
    --ag-button-border: var(--ag-control-border, currentColor);
    --ag-button-border-hover: var(--ag-accent, currentColor);
    --ag-button-edge: transparent;
    --ag-button-gradient: none;
    --ag-button-gradient-hover: none;
  }

  /* Danger variant */
  ag-button[variant="danger"] button,
  ag-button button.danger {
    --ag-button-bg: var(--ag-error, oklch(38% 0.17 25));
    --ag-button-bg-hover: color-mix(in oklch, var(--ag-error, oklch(38% 0.17 25)) 88%, var(--ag-surface, Canvas));
    --ag-button-bg-active: color-mix(in oklch, var(--ag-error, oklch(38% 0.17 25)) 80%, light-dark(black, white));
    --ag-button-fg: var(--ag-on-error, Canvas);
    --ag-button-fg-hover: var(--ag-on-error, Canvas);
    --ag-button-fg-active: var(--ag-on-error, Canvas);
    --ag-button-border: var(--ag-error, oklch(38% 0.17 25));
    --ag-button-border-hover: var(--ag-error, oklch(38% 0.17 25));
    --ag-button-edge: color-mix(in oklch, var(--ag-error, oklch(38% 0.17 25)) 55%, light-dark(black, transparent));
  }

  /* Custom procedural OKLCH hue mode: set hue="..." or --ag-button-hue */
  ag-button[hue] button {
    --ag-button-chroma: 0.14;
    --ag-button-bg: light-dark(
      oklch(38% var(--ag-button-chroma) calc(var(--ag-button-hue, 250) * 1deg)),
      oklch(84% calc(var(--ag-button-chroma) * 0.82) calc(var(--ag-button-hue, 250) * 1deg))
    );
    --ag-button-bg-hover: color-mix(in oklch, var(--ag-button-bg) 88%, var(--ag-surface, Canvas));
    --ag-button-bg-active: color-mix(in oklch, var(--ag-button-bg) 80%, light-dark(black, white));
    --ag-button-fg: light-dark(oklch(100% 0 0), oklch(14% 0.02 calc(var(--ag-button-hue, 250) * 1deg)));
    --ag-button-fg-hover: var(--ag-button-fg);
    --ag-button-fg-active: var(--ag-button-fg);
    --ag-button-border: var(--ag-button-bg);
    --ag-button-border-hover: var(--ag-button-bg-hover);
    --ag-button-edge: color-mix(in oklch, var(--ag-button-bg) 55%, light-dark(black, transparent));
  }

  /* Automatic contrast-color() resolution for custom backgrounds where supported */
  @supports (color: contrast-color(red)) {
    ag-button[hue] button,
    ag-button[variant="primary"] button,
    ag-button button.primary-button,
    ag-button[variant="danger"] button,
    ag-button button.danger {
      --ag-button-fg: contrast-color(var(--ag-button-bg));
      --ag-button-fg-hover: contrast-color(var(--ag-button-bg-hover));
      --ag-button-fg-active: contrast-color(var(--ag-button-bg-active));
    }
  }

  /* Hover state */
  ag-button button:hover:not(:disabled):not([aria-disabled="true"]) {
    background-color: var(--ag-button-bg-hover);
    background-image: var(--ag-button-gradient-hover);
    color: var(--ag-button-fg-hover);
    border-color: var(--ag-button-border-hover);
  }
  ag-button button:hover:not(:disabled):not([aria-disabled="true"])::after {
    transform: translateY(calc(var(--ag-button-depth) * -0.5));
  }

  /* Active / tactile press state */
  ag-button button:active:not(:disabled):not([aria-disabled="true"]) {
    background-color: var(--ag-button-bg-active);
    background-image: none;
    color: var(--ag-button-fg-active);
    border-color: var(--ag-button-border-hover);
    transform: translateY(var(--ag-button-depth));
    box-shadow: inset 0 1px 4px var(--ag-shadow-inset, oklch(0% 0 0 / 0.2));
  }
  ag-button button:active:not(:disabled):not([aria-disabled="true"])::after {
    transform: translateY(0);
    opacity: 0;
  }

  /* Focus-visible and focus-within: high-contrast dual-ring halo */
  ag-button button:focus-visible {
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: var(--ag-focus-offset, 3px);
    box-shadow:
      0 0 0 calc(var(--ag-focus-offset, 3px) + 1px) var(--ag-focus-halo, transparent),
      0 var(--ag-button-depth) 0 var(--ag-button-edge);
  }

  /* Disabled (native) */
  ag-button button:disabled {
    cursor: not-allowed;
    opacity: 0.55;
    transform: none;
    box-shadow: none;
    background-image: none;
  }
  ag-button button:disabled::after {
    display: none;
  }

  /* Focusable disabled (aria-disabled="true"): full AAA contrast + dashed boundary */
  ag-button button[aria-disabled="true"] {
    cursor: not-allowed;
    opacity: 1;
    color: var(--ag-text-muted, currentColor);
    background-color: var(--ag-surface-muted, transparent);
    background-image: none;
    border-color: var(--ag-control-border, currentColor);
    border-style: dashed;
    box-shadow: none;
    transform: none;
  }
  ag-button button[aria-disabled="true"]::after {
    display: none;
  }

  /* Container-responsive adjustments */
  @container ag-button (min-width: 18rem) {
    ag-button button {
      --ag-button-icon-size: var(--ag-icon-style-size, clamp(1rem, 0.85rem + 1.5cqi, 1.2rem));
    }
  }

  @container ag-button (max-width: 12rem) {
    ag-button button {
      --ag-button-padding-inline: 0.75rem;
      --ag-button-gap: 0.5rem;
    }
  }

  /* Compact icon-only collapse when responsive-icon + icon are set on a narrow container */
  @container ag-button (max-width: 8rem) {
    ag-button[responsive-icon][data-has-icon] button,
    ag-button[responsive-icon] button.primary-button {
      --ag-button-icon-size: var(--ag-icon-style-size, 1.2rem);
      font-size: 0;
      line-height: 0;
      letter-spacing: 0;
      column-gap: 0;
      grid-template-columns: var(--ag-button-icon-size) 0;
      grid-template-rows: var(--ag-button-icon-size);
      grid-template-areas: "icon text";
      justify-items: center;
      padding-block: var(--ag-button-padding-block);
      padding-inline: var(--ag-button-padding-block);
      overflow: hidden;
    }
  }

  /* Reduced motion: disable transforms, transitions, and icon echo shifts */
  @media (prefers-reduced-motion: reduce) {
    ag-button button:active:not(:disabled):not([aria-disabled="true"]) {
      transform: none;
    }
    ag-button button::after {
      display: none;
    }
  }

  /* Increased contrast: remove decorative depth & sheen */
  @media (prefers-contrast: more) {
    ag-button button {
      --ag-button-depth: 0px;
      background-image: none;
      box-shadow: none;
    }
    ag-button button::after {
      display: none;
    }
  }

  /* Forced colors (Windows High Contrast): crisp system palette & visible icons */
  @media (forced-colors: active) {
    ag-button button {
      background-image: none;
      box-shadow: none;
      border-color: ButtonText;
    }
    ag-button button::after {
      display: none;
    }
    ag-button[variant="primary"] button,
    ag-button button.primary-button {
      forced-color-adjust: none;
      background-color: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }
    ag-button button[aria-disabled="true"],
    ag-button button:disabled {
      border-color: GrayText;
      color: GrayText;
      opacity: 1;
    }
  }
}`;

const DIRECTIONAL_ICONS = new Set(['arrow-up-right', 'arrow-right']);

function resolveIconUri(name: string | null): string | null {
  if (!name || name === 'none') return null;
  if (name in NAMED_ICONS) return NAMED_ICONS[name];
  if (/^(data:image\/|https?:\/\/|\/|\.\.?\/)/i.test(name)) {
    return name;
  }
  return null;
}

function syncButtonAttributes(host: HTMLElement) {
  const nativeBtn = host.querySelector<HTMLButtonElement>('button');
  if (!nativeBtn) return;

  const iconAttr = host.getAttribute('icon') ?? nativeBtn.getAttribute('data-icon');
  const customIcon = nativeBtn.querySelector<HTMLElement>(':scope > [data-button-icon]');
  if (customIcon) customIcon.setAttribute('aria-hidden', 'true');
  host.toggleAttribute('data-custom-icon', !!customIcon);
  const explicitNone = iconAttr === 'none';
  const defaultPrimaryIcon = !iconAttr && (host.getAttribute('variant') === 'primary' || nativeBtn.classList.contains('primary-button'))
    ? 'arrow-up-right'
    : null;
  const resolvedName = explicitNone ? null : (iconAttr ?? (host.getAttribute('variant') === 'close' ? 'close' : defaultPrimaryIcon));
  const iconUri = resolveIconUri(resolvedName);

  if (iconUri || customIcon) {
    host.setAttribute('data-has-icon', '');
    if (iconUri) nativeBtn.style.setProperty('--ag-button-icon', `url(${JSON.stringify(iconUri)})`);
    else nativeBtn.style.removeProperty('--ag-button-icon');
    if (resolvedName && DIRECTIONAL_ICONS.has(resolvedName)) {
      host.setAttribute('data-directional-icon', '');
    } else {
      host.removeAttribute('data-directional-icon');
    }
  } else {
    host.removeAttribute('data-has-icon');
    host.removeAttribute('data-directional-icon');
    nativeBtn.style.removeProperty('--ag-button-icon');
  }

  const hue = host.getAttribute('hue');
  if (hue !== null && hue.trim() !== '' && Number.isFinite(Number(hue))) {
    nativeBtn.style.setProperty('--ag-button-hue', String(Number(hue)));
  } else {
    nativeBtn.style.removeProperty('--ag-button-hue');
  }

  // Provide native title tooltip when responsive-icon can collapse text visually
  if (host.hasAttribute('responsive-icon') && !nativeBtn.hasAttribute('title')) {
    const label = nativeBtn.getAttribute('aria-label') || nativeBtn.textContent?.trim();
    if (label) nativeBtn.title = label;
  }
}

defineFeedback('ag-button', host => {
  syncButtonAttributes(host);

  const observer = new MutationObserver(() => syncButtonAttributes(host));
  observer.observe(host, {
    attributes: true,
    attributeFilter: ['icon', 'variant', 'hue', 'responsive-icon', 'icon-position', 'align'],
  });
  host.signal.addEventListener('abort', () => observer.disconnect(), { once: true });

  const uiButton = host.querySelector('ui-button');
  const nativeButton = host.querySelector<HTMLButtonElement>('button');
  if (!uiButton && !nativeButton) return;

  let count = 0;
  const activate = () => {
    if (nativeButton && (nativeButton.disabled || nativeButton.getAttribute('aria-disabled') === 'true')) return;
    count += 1;
    host.report(count === 1 ? 'Activated' : `Activated (${count})`);
    void audio.play('press');
  };

  if (uiButton) {
    host.listen(uiButton, 'action', activate);
  } else if (nativeButton) {
    host.listen(nativeButton, 'click', event => {
      if (nativeButton.getAttribute('aria-disabled') === 'true') {
        event.preventDefault();
        return;
      }
      activate();
    });
  }
}, BUTTON_STYLES);
