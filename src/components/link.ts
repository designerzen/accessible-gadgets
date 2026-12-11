import { audio } from '../audio';
import { defineFeedback } from './feedback';
import {
  ICON_ARROW_DOWN,
  ICON_ARROW_RIGHT,
  ICON_ARROW_UP_RIGHT,
  ICON_DOWNLOAD,
  ICON_MAIL,
  NAMED_ICONS,
} from './styles';

const LINK_STYLES = `@layer ag-components {
  ag-link {
    container: ag-link / inline-size;
  }
  ag-link[variant="inline"] {
    display: inline;
    container-type: normal;
  }
  ag-link a {
    --ag-link-color: var(--ag-link, var(--ag-accent, LinkText));
    --ag-link-visited-color: var(--ag-link-visited, var(--ag-link-color));
    --ag-link-font-size: clamp(0.875rem, 0.85rem + 0.3cqi, 0.96rem);
    --ag-link-gap: clamp(0.45rem, 0.35rem + 0.9cqi, 0.7rem);
    --ag-link-icon-size: var(--ag-icon-style-size, clamp(0.95rem, 0.85rem + 0.9cqi, 1.1rem));
    --ag-link-icon-color: var(--ag-icon-style-color, currentColor);
    --ag-link-padding-block: 0.55rem;
    --ag-link-padding-inline: calc((1lh - 1cap) / 2 + 0.65rem);
    --ag-link-radius: var(--ag-radius-control, 2px);
    --ag-link-bg-hover: color-mix(in oklch, var(--ag-link-color) 9%, var(--ag-surface, Canvas));
    --ag-link-bg-active: color-mix(in oklch, var(--ag-link-color) 16%, var(--ag-surface, Canvas));
    --ag-link-border-hover: color-mix(in oklch, var(--ag-link-color) 32%, transparent);

    display: inline-grid;
    grid-template-columns: minmax(0, auto) var(--ag-link-icon-size);
    grid-template-areas: "text icon";
    column-gap: var(--ag-link-gap);
    align-items: center;
    align-self: flex-start;

    min-width: max(44px, var(--ag-target-size, 44px));
    min-height: max(44px, var(--ag-target-size, 44px));
    max-width: 100%;
    padding: var(--ag-link-padding-block) var(--ag-link-padding-inline);
    margin: 0;

    font-size: var(--ag-link-font-size);
    font-weight: 540;
    line-height: 1.4;
    overflow-wrap: anywhere;

    color: var(--ag-link-color);
    background-color: transparent;
    border: 1px solid transparent;
    border-radius: var(--ag-link-radius);

    text-decoration-line: underline;
    text-decoration-thickness: max(0.09em, 1.5px);
    text-underline-offset: 0.28em;
    text-decoration-skip-ink: auto;
    text-decoration-color: color-mix(in oklch, currentColor 62%, transparent);

    cursor: pointer;
    transition: transform 70ms cubic-bezier(0.2, 0, 0.38, 0.9);
  }

  /* Visited state: distinct hue/lightness while maintaining >= 7:1 AAA contrast */
  ag-link a:visited {
    color: var(--ag-link-visited-color);
  }

  /* Contextual trailing icon via Lea Verou CSS tokens */
  ag-link a::after {
    content: "";
    grid-area: icon;
    place-self: center;
    width: var(--ag-link-icon-size);
    height: var(--ag-link-icon-size);
    background-color: var(--ag-link-icon-color);
    pointer-events: none;
    forced-color-adjust: none;
    -webkit-mask: var(--ag-link-icon, url("${ICON_ARROW_RIGHT}")) center / contain no-repeat;
    mask: var(--ag-link-icon, url("${ICON_ARROW_RIGHT}")) center / contain no-repeat;
    transition: transform 150ms cubic-bezier(0.2, 0, 0.38, 0.9);
  }

  /* Link kind icons */
  ag-link a[data-link-kind="external"] {
    --ag-link-icon: url("${ICON_ARROW_UP_RIGHT}");
  }
  ag-link a[data-link-kind="internal"] {
    --ag-link-icon: url("${ICON_ARROW_RIGHT}");
  }
  ag-link a[data-link-kind="anchor"] {
    --ag-link-icon: url("${ICON_ARROW_DOWN}");
  }
  ag-link a[data-link-kind="download"] {
    --ag-link-icon: url("${ICON_DOWNLOAD}");
  }
  ag-link a[data-link-kind="contact"] {
    --ag-link-icon: url("${ICON_MAIL}");
  }

  /* Suppress icon when icon="none", current page, or disabled without href */
  ag-link[icon="none"] a,
  ag-link a[aria-current="page"],
  ag-link a[aria-disabled="true"],
  ag-link a:not([href]) {
    grid-template-columns: minmax(0, auto);
    grid-template-areas: "text";
  }
  ag-link[icon="none"] a::after,
  ag-link a[aria-current="page"]::after,
  ag-link a[aria-disabled="true"]::after,
  ag-link a:not([href])::after {
    content: none;
  }

  /* Hover state: clear tinted frame, solid thickened underline, subtle directional icon cue */
  ag-link a[href]:not([aria-disabled="true"]):not([aria-current="page"]):hover {
    background-color: var(--ag-link-bg-hover);
    border-color: var(--ag-link-border-hover);
    text-decoration-color: currentColor;
    text-decoration-thickness: max(0.14em, 2px);
  }
  ag-link a[href][data-link-kind="internal"]:not([aria-disabled="true"]):hover::after {
    transform: translateX(3px);
  }
  ag-link a[href][data-link-kind="external"]:not([aria-disabled="true"]):hover::after {
    transform: translate(2px, -2px);
  }
  ag-link a[href][data-link-kind="anchor"]:not([aria-disabled="true"]):hover::after,
  ag-link a[href][data-link-kind="download"]:not([aria-disabled="true"]):hover::after {
    transform: translateY(2px);
  }

  /* RTL mirroring for directional arrows */
  :dir(rtl) ag-link a[data-link-kind="internal"]::after,
  :dir(rtl) ag-link a[data-link-kind="external"]::after {
    scale: -1 1;
  }
  :dir(rtl) ag-link a[href][data-link-kind="internal"]:not([aria-disabled="true"]):hover::after {
    transform: translateX(-3px);
  }
  :dir(rtl) ag-link a[href][data-link-kind="external"]:not([aria-disabled="true"]):hover::after {
    transform: translate(-2px, -2px);
  }

  /* Active / pressed state */
  ag-link a[href]:not([aria-disabled="true"]):not([aria-current="page"]):active {
    background-color: var(--ag-link-bg-active);
    border-color: var(--ag-link-color);
    text-decoration-color: currentColor;
    transform: translateY(1px);
  }

  /* Focus-visible: unmistakable AAA outline + contrast halo */
  ag-link a:focus-visible {
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: var(--ag-focus-offset, 3px);
    box-shadow: 0 0 0 calc(var(--ag-focus-offset, 3px) + 1px) var(--ag-focus-halo, transparent);
    background-color: var(--ag-link-bg-hover);
    text-decoration-color: currentColor;
    text-decoration-thickness: max(0.14em, 2px);
  }

  /* Variant: action / card (full-width architectural link panel with tactile depth) */
  ag-link[variant="action"] a,
  ag-link[variant="card"] a {
    --ag-link-depth: var(--ag-depth, 2px);
    width: 100%;
    grid-template-columns: minmax(0, 1fr) var(--ag-link-icon-size);
    justify-items: start;
    padding: clamp(0.75rem, 0.6rem + 1cqi, 0.95rem) clamp(0.9rem, 0.75rem + 1.4cqi, 1.2rem);
    background-color: var(--ag-surface, Canvas);
    background-image: linear-gradient(180deg, var(--ag-shine, transparent), transparent 65%);
    border: var(--ag-border-width, 1.5px) solid var(--ag-control-border, currentColor);
    box-shadow: 0 var(--ag-link-depth) 0 color-mix(in oklch, var(--ag-control-border, currentColor) 45%, transparent);
    text-decoration-color: color-mix(in oklch, currentColor 55%, transparent);
  }
  ag-link[variant="action"] a[href]:not([aria-disabled="true"]):not([aria-current="page"]):hover,
  ag-link[variant="card"] a[href]:not([aria-disabled="true"]):not([aria-current="page"]):hover {
    background-color: var(--ag-surface-hover, var(--ag-link-bg-hover));
    border-color: var(--ag-link-color);
  }
  ag-link[variant="action"] a[href]:not([aria-disabled="true"]):not([aria-current="page"]):active,
  ag-link[variant="card"] a[href]:not([aria-disabled="true"]):not([aria-current="page"]):active {
    background-color: var(--ag-surface-active, var(--ag-link-bg-active));
    transform: translateY(var(--ag-link-depth));
    box-shadow: inset 0 1px 4px var(--ag-shadow-inset, oklch(0% 0 0 / 0.18));
  }

  @supports (corner-shape: squircle) {
    ag-link[variant="action"] a,
    ag-link[variant="card"] a {
      corner-shape: squircle;
    }
  }

  /* Variant: subtle (secondary navigation link, AAA >= 7:1) */
  ag-link[variant="subtle"] a {
    --ag-link-color: var(--ag-text-muted, currentColor);
    font-weight: 500;
  }
  ag-link[variant="subtle"] a[href]:not([aria-disabled="true"]):hover,
  ag-link[variant="subtle"] a[href]:not([aria-disabled="true"]):focus-visible {
    color: var(--ag-accent, currentColor);
  }

  /* Variant: inline (flows inside body copy while retaining >= 44px touch target height) */
  ag-link[variant="inline"] a {
    display: inline-grid;
    min-width: 44px;
    min-height: max(44px, var(--ag-target-size, 44px));
    padding-block: 0.8rem;
    padding-inline: 0.15rem;
    font-size: inherit;
    line-height: inherit;
    border: 0;
    border-radius: var(--ag-radius-small, 2px);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }
  ag-link[variant="inline"] a::after {
    display: inline-block;
    width: 0.92em;
    height: 0.92em;
    vertical-align: -0.14em;
    margin-inline-start: 0.3em;
  }

  /* Current page state (aria-current="page") */
  ag-link a[aria-current="page"] {
    color: var(--ag-text, currentColor);
    background-color: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
    border-color: var(--ag-border, currentColor);
    border-inline-start: 3px solid var(--ag-accent, currentColor);
    font-weight: 650;
    text-decoration: none;
    cursor: default;
  }

  /* Disabled link state (aria-disabled="true" or missing href) */
  ag-link a[aria-disabled="true"],
  ag-link a:not([href]) {
    color: var(--ag-text-muted, currentColor);
    background-color: var(--ag-surface-muted, transparent);
    border-color: var(--ag-control-border, currentColor);
    border-style: dashed;
    text-decoration-line: underline;
    text-decoration-style: dashed;
    text-decoration-color: currentColor;
    cursor: not-allowed;
    box-shadow: none;
    transform: none;
  }

  /* Container-responsive tightening on narrow viewports */
  @container ag-link (max-width: 14rem) {
    ag-link a {
      --ag-link-padding-inline: 0.55rem;
      --ag-link-gap: 0.45rem;
    }
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    ag-link a,
    ag-link a::after {
      transform: none !important;
    }
  }

  /* Increased contrast & high-contrast theme */
  @media (prefers-contrast: more) {
    ag-link a {
      text-decoration-color: currentColor;
      text-decoration-thickness: 2px;
      background-image: none;
      box-shadow: none;
    }
  }
  :root[data-theme="high-contrast"] ag-link a {
    text-decoration-color: currentColor;
    text-decoration-thickness: 2px;
    background-image: none;
    box-shadow: none;
  }

  /* Forced colors (Windows High Contrast) */
  @media (forced-colors: active) {
    ag-link a {
      color: LinkText;
      background-image: none;
      box-shadow: none;
      text-decoration-color: currentColor;
    }
    ag-link a:visited {
      color: VisitedText;
    }
    ag-link a:focus-visible {
      box-shadow: none;
    }
    ag-link a[aria-current="page"] {
      border-inline-start-color: Highlight;
      color: CanvasText;
    }
    ag-link a[aria-disabled="true"],
    ag-link a:not([href]) {
      color: GrayText;
      border-color: GrayText;
    }
  }
}`;

type LinkKind = 'external' | 'internal' | 'anchor' | 'download' | 'contact';

function classifyLink(link: HTMLAnchorElement): LinkKind {
  if (link.hasAttribute('download')) return 'download';
  const rawHref = (link.getAttribute('href') || '').trim();
  if (!rawHref) return 'internal';
  if (rawHref.startsWith('#')) return 'anchor';
  if (/^(mailto|tel):/i.test(rawHref)) return 'contact';
  if (link.target === '_blank') return 'external';
  try {
    const resolved = new URL(rawHref, link.ownerDocument.baseURI);
    if ((resolved.protocol === 'http:' || resolved.protocol === 'https:') && resolved.origin !== link.ownerDocument.defaultView?.location.origin) {
      return 'external';
    }
  } catch {
    // Keep internal fallback for malformed URLs.
  }
  return 'internal';
}

function syncLinkSemantics(host: HTMLElement) {
  const iconOverride = host.getAttribute('icon');
  for (const link of host.querySelectorAll<HTMLAnchorElement>('a')) {
    const kind = classifyLink(link);
    link.dataset.linkKind = kind;

    if (iconOverride && iconOverride !== 'none') {
      const uri = iconOverride in NAMED_ICONS ? NAMED_ICONS[iconOverride] : iconOverride;
      const cssUrl = uri.startsWith('url(') ? uri : `url("${uri}")`;
      link.style.setProperty('--ag-link-icon', cssUrl);
    } else {
      link.style.removeProperty('--ag-link-icon');
    }

    // Security & screen-reader clarity for links opening a new tab
    if (link.target === '_blank') {
      const relTokens = new Set((link.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
      relTokens.add('noopener');
      relTokens.add('noreferrer');
      link.setAttribute('rel', [...relTokens].join(' '));

      const existingHint = link.querySelector('[data-new-tab-hint]');
      const accessibleText = `${link.getAttribute('aria-label') || ''} ${link.textContent || ''}`.toLowerCase();
      if (!existingHint && !accessibleText.includes('new tab') && !accessibleText.includes('new window')) {
        const hint = link.ownerDocument.createElement('span');
        hint.className = 'sr-only';
        hint.dataset.newTabHint = '';
        hint.textContent = ' (opens in a new tab)';
        link.append(hint);
      }
    }
  }
}

defineFeedback('ag-link', host => {
  syncLinkSemantics(host);

  const observer = new MutationObserver(() => syncLinkSemantics(host));
  observer.observe(host, {
    attributes: true,
    subtree: true,
    attributeFilter: ['href', 'target', 'download', 'aria-disabled', 'aria-current', 'icon'],
  });
  host.signal.addEventListener('abort', () => observer.disconnect(), { once: true });

  host.listen(host, 'click', event => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a');
    if (!link) return;

    if (link.getAttribute('aria-disabled') === 'true' || !link.hasAttribute('href')) {
      event.preventDefault();
      host.report('Link unavailable');
      return;
    }

    if (link.getAttribute('aria-current') === 'page') {
      event.preventDefault();
      host.report('Current page');
      return;
    }

    const kind = link.dataset.linkKind as LinkKind | undefined;
    const rawHref = (link.getAttribute('href') || '').trim();

    if (kind === 'download') {
      host.report('Starting download');
    } else {
      host.report('Opening link');
    }
    void audio.play('select');

    // Move keyboard focus reliably to in-page anchor targets
    if (rawHref.startsWith('#') && rawHref.length > 1) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        const target = host.ownerDocument.getElementById(rawHref.slice(1));
        if (!target) return;
        if (!target.hasAttribute('tabindex') && !target.matches('a[href], button, input, select, textarea, summary')) {
          target.setAttribute('tabindex', '-1');
        }
        target.focus({ preventScroll: false });
      });
    }
  });
}, LINK_STYLES);
