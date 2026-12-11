import { audio, valuePitch } from '../audio';
import { defineFeedback } from './feedback';

let nextFigureId = 0;

export type SmartAltStrategy =
  | 'author'
  | 'source'
  | 'deduplicated'
  | 'decorative'
  | 'synthesized-caption'
  | 'synthesized-filename'
  | 'empty';

export type FigureLoadState = 'idle' | 'loading' | 'loaded' | 'error';

export interface AgFigureReloadOptions {
  src?: string;
  simulateMs?: number;
}

export interface AgFigureElement extends HTMLElement {
  readonly altStrategy: SmartAltStrategy;
  readonly resolvedAlt: string;
  readonly loadState: FigureLoadState;
  readonly loadProgress: number | null;
  widthPercent: number;
  setWidthPercent(percent: number, announce?: boolean): void;
  resetSize(): void;
  openLightbox(): void;
  reload(options?: AgFigureReloadOptions): Promise<void>;
}

const FIGURE_STYLES = `@layer ag-components {
  ag-figure {
    container: ag-figure / inline-size;
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    min-width: 0;
    max-width: 100%;
  }

  ag-figure figure {
    --ag-figure-radius: var(--ag-radius-card, 4px);
    --ag-figure-border: var(--ag-control-border, currentColor);
    --ag-figure-surface: var(--ag-surface, Canvas);
    --ag-figure-surface-muted: var(--ag-surface-muted, Canvas);
    --ag-figure-pad: clamp(0.75rem, 0.55rem + 1.4cqi, 1.15rem);
    --ag-figure-gap: clamp(0.65rem, 0.45rem + 1.1cqi, 1rem);
    --ag-figure-media-track: 1.15fr;
    --ag-figure-fit: cover;
    --ag-figure-focal: center;
    --ag-figure-width: 100%;

    container: ag-figure-frame / inline-size;
    position: relative;
    margin: 0;
    width: min(var(--ag-figure-width, 100%), 100%);
    max-width: 100%;
    min-width: 0;

    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "media"
      "caption";
    align-items: stretch;

    background-color: var(--ag-figure-surface);
    border: var(--ag-border-width, 1.5px) solid var(--ag-figure-border);
    border-radius: var(--ag-figure-radius);
    overflow: hidden;
  }

  /* When resizable, reserve a clean inline-end resize rail so the handle never overlaps media or text */
  ag-figure[resizable] figure {
    grid-template-columns: minmax(0, 1fr) 44px;
    grid-template-areas:
      "media rail"
      "caption rail";
  }

  /* Image placement: bottom (caption header above media) */
  ag-figure[placement="bottom"] figure {
    grid-template-areas:
      "caption"
      "media";
  }
  ag-figure[resizable][placement="bottom"] figure {
    grid-template-areas:
      "caption rail"
      "media rail";
  }

  /* Image placement: start (media inline-start, caption inline-end) */
  ag-figure[placement="start"] figure {
    grid-template-columns: minmax(0, var(--ag-figure-media-track)) minmax(0, 1fr);
    grid-template-areas: "media caption";
  }
  ag-figure[resizable][placement="start"] figure {
    grid-template-columns: minmax(0, var(--ag-figure-media-track)) minmax(0, 1fr) 44px;
    grid-template-areas: "media caption rail";
  }

  /* Image placement: end (caption inline-start, media inline-end) */
  ag-figure[placement="end"] figure {
    grid-template-columns: minmax(0, 1fr) minmax(0, var(--ag-figure-media-track));
    grid-template-areas: "caption media";
  }
  ag-figure[resizable][placement="end"] figure {
    grid-template-columns: minmax(0, 1fr) minmax(0, var(--ag-figure-media-track)) 44px;
    grid-template-areas: "caption media rail";
  }

  /* Image placement: overlay (caption anchored in a high-contrast architectural placard over media) */
  ag-figure[placement="overlay"] figure {
    grid-template-areas: "media";
  }
  ag-figure[resizable][placement="overlay"] figure {
    grid-template-columns: minmax(0, 1fr) 44px;
    grid-template-areas: "media rail";
  }
  ag-figure[placement="overlay"] figcaption {
    grid-area: media;
    align-self: end;
    z-index: 2;
    margin: clamp(0.5rem, 2cqi, 0.9rem);
    background-color: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, currentColor);
    border-radius: var(--ag-radius-small, 2px);
    box-shadow: 0 4px 16px var(--ag-shadow, oklch(0% 0 0 / 0.16));
  }

  /* Image placement: inset (framed gallery card with padding around picture) */
  ag-figure[placement="inset"] picture {
    padding: var(--ag-figure-pad);
    padding-bottom: 0;
    background-color: var(--ag-figure-surface);
  }
  ag-figure[placement="inset"] picture img {
    border: 1px solid var(--ag-border, currentColor);
    border-radius: var(--ag-radius-small, 2px);
  }

  /* Media container & responsive picture/img */
  ag-figure picture {
    grid-area: media;
    display: block;
    position: relative;
    min-width: 0;
    min-height: 120px;
    aspect-ratio: var(--ag-figure-aspect, var(--ag-figure-intrinsic-aspect, auto));
    background-color: var(--ag-figure-surface-muted);
    overflow: hidden;
  }

  ag-figure picture img {
    --ag-figure-fade-duration: 380ms;
    display: block;
    width: 100%;
    height: 100%;
    max-width: 100%;
    aspect-ratio: var(--ag-figure-aspect, var(--ag-figure-intrinsic-aspect, auto));
    object-fit: var(--ag-figure-fit);
    object-position: var(--ag-figure-focal);
    opacity: 1;
    filter: none;
    scale: 1;
    transition:
      opacity var(--ag-figure-fade-duration) cubic-bezier(0.2, 0, 0.2, 1),
      filter var(--ag-figure-fade-duration) ease-out,
      scale var(--ag-figure-fade-duration) cubic-bezier(0.2, 0, 0.2, 1);
  }

  ag-figure[data-load-state="loading"] picture img {
    opacity: 0;
    filter: blur(8px);
    scale: 1.02;
    transition: none;
  }

  /* Smart loading progress overlay inside <picture> */
  ag-figure .figure-loader {
    position: absolute;
    inset: 0;
    z-index: 3;
    display: grid;
    place-content: center;
    justify-items: center;
    padding: clamp(0.75rem, 2.5cqi, 1.25rem);
    background-color: var(--ag-surface-muted, Canvas);
  }
  ag-figure .figure-loader[hidden] {
    display: none !important;
  }
  ag-figure .figure-loader-card {
    width: min(100%, 18rem);
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px 12px;
    align-items: center;
    padding: 12px 14px;
    background-color: var(--ag-surface, Canvas);
    border: 1px solid var(--ag-control-border, currentColor);
    border-radius: var(--ag-radius-control, 2px);
    box-shadow: 0 4px 14px var(--ag-shadow, oklch(0% 0 0 / 0.12));
  }
  ag-figure .figure-progress-label {
    font-size: 0.8125rem;
    font-weight: 560;
    color: var(--ag-text, currentColor);
  }
  ag-figure .figure-progress-readout {
    font-family: var(--ag-font-mono, monospace);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
    color: var(--ag-text-muted, currentColor);
  }
  ag-figure progress.figure-progress {
    grid-column: 1 / -1;
    appearance: none;
    -webkit-appearance: none;
    width: 100%;
    height: 8px;
    border: 1px solid var(--ag-control-border, currentColor);
    border-radius: var(--ag-radius-round, 999px);
    background-color: var(--ag-track, Canvas);
    overflow: hidden;
  }
  ag-figure progress.figure-progress::-webkit-progress-bar {
    background-color: var(--ag-track, Canvas);
    border-radius: var(--ag-radius-round, 999px);
  }
  ag-figure progress.figure-progress::-webkit-progress-value {
    background-color: var(--ag-accent, Highlight);
    border-radius: var(--ag-radius-round, 999px);
  }
  ag-figure progress.figure-progress::-moz-progress-bar {
    background-color: var(--ag-accent, Highlight);
    border-radius: var(--ag-radius-round, 999px);
  }
  ag-figure progress.figure-progress:indeterminate {
    background-image: linear-gradient(
      90deg,
      transparent 0%,
      var(--ag-accent, Highlight) 35%,
      var(--ag-accent, Highlight) 65%,
      transparent 100%
    );
    background-size: 45% 100%;
    background-repeat: no-repeat;
    animation: ag-figure-indeterminate 1.25s ease-in-out infinite;
  }
  @keyframes ag-figure-indeterminate {
    0% { background-position: -45% 0; }
    100% { background-position: 145% 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    ag-figure picture img,
    ag-figure[data-load-state="loading"] picture img {
      filter: none;
      scale: 1;
      transition: none !important;
    }
    ag-figure progress.figure-progress:indeterminate {
      animation: none !important;
      background-position: 50% 0;
    }
  }

  /* Aspect ratio presets */
  ag-figure[aspect="16/9"] figure { --ag-figure-aspect: 16 / 9; }
  ag-figure[aspect="4/3"] figure { --ag-figure-aspect: 4 / 3; }
  ag-figure[aspect="3/2"] figure { --ag-figure-aspect: 3 / 2; }
  ag-figure[aspect="1/1"] figure { --ag-figure-aspect: 1 / 1; }
  ag-figure[aspect="21/9"] figure { --ag-figure-aspect: 21 / 9; }
  ag-figure[aspect="4/5"] figure { --ag-figure-aspect: 4 / 5; }
  ag-figure[aspect="auto"] figure { --ag-figure-aspect: var(--ag-figure-intrinsic-aspect, auto); }

  /* Object-fit presets */
  ag-figure[fit="cover"] figure { --ag-figure-fit: cover; }
  ag-figure[fit="contain"] figure { --ag-figure-fit: contain; }
  ag-figure[fit="scale-down"] figure { --ag-figure-fit: scale-down; }
  ag-figure[fit="none"] figure { --ag-figure-fit: none; }

  /* Caption styling with fluid cqi typography */
  ag-figure figcaption {
    grid-area: caption;
    min-width: 0;
    padding: var(--ag-figure-pad);
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.35rem;
    font-size: clamp(0.84rem, 0.8rem + 0.3cqi, 0.9375rem);
    line-height: 1.55;
    color: var(--ag-text, currentColor);
    background-color: var(--ag-figure-surface);
    border-top: 1px solid var(--ag-border, currentColor);
    overflow-wrap: anywhere;
  }

  ag-figure[placement="bottom"] figcaption {
    border-top: 0;
    border-bottom: 1px solid var(--ag-border, currentColor);
  }

  ag-figure[placement="start"] figcaption {
    border-top: 0;
    border-inline-start: 1px solid var(--ag-border, currentColor);
  }

  ag-figure[placement="end"] figcaption {
    border-top: 0;
    border-inline-end: 1px solid var(--ag-border, currentColor);
  }

  ag-figure[placement="inset"] figcaption {
    border-top: 0;
  }

  ag-figure[caption-align="center"] figcaption {
    text-align: center;
    align-items: center;
  }

  ag-figure[caption-align="end"] figcaption {
    text-align: end;
    align-items: flex-end;
  }

  ag-figure figcaption strong,
  ag-figure .figure-title {
    font-family: var(--ag-font-heading, inherit);
    font-weight: 620;
    color: var(--ag-text, currentColor);
  }

  ag-figure .figure-detail {
    color: var(--ag-text-muted, currentColor);
    font-size: 0.875em;
  }

  /* Container-query reflow: side-by-side placements stack cleanly when narrow */
  @container ag-figure-frame (max-width: 26rem) {
    ag-figure[placement="start"] figure,
    ag-figure[placement="end"] figure {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas:
        "media"
        "caption";
    }
    ag-figure[resizable][placement="start"] figure,
    ag-figure[resizable][placement="end"] figure {
      grid-template-columns: minmax(0, 1fr) 44px;
      grid-template-areas:
        "media rail"
        "caption rail";
    }
    ag-figure[placement="start"] figcaption,
    ag-figure[placement="end"] figcaption {
      border-inline: 0;
      border-top: 1px solid var(--ag-border, currentColor);
    }
  }

  /* Overlay falls back below image on very narrow containers so caption never obscures media */
  @container ag-figure-frame (max-width: 19rem) {
    ag-figure[placement="overlay"] figure {
      grid-template-areas:
        "media"
        "caption";
    }
    ag-figure[resizable][placement="overlay"] figure {
      grid-template-areas:
        "media rail"
        "caption rail";
    }
    ag-figure[placement="overlay"] figcaption {
      grid-area: caption;
      margin: 0;
      border: 0;
      border-top: 1px solid var(--ag-border, currentColor);
      border-radius: 0;
      box-shadow: none;
    }
  }

  /* Broken image graceful AAA fallback */
  ag-figure[data-load-state="error"] picture img {
    display: none;
  }
  ag-figure .figure-error-fallback {
    display: none;
    padding: 1.25rem;
    min-height: 140px;
    align-content: center;
    justify-items: start;
    gap: 0.4rem;
    background-color: var(--ag-surface-muted, Canvas);
    color: var(--ag-text, currentColor);
    border-bottom: 1px dashed var(--ag-control-border, currentColor);
  }
  ag-figure[data-load-state="error"] .figure-error-fallback {
    display: grid;
  }
  ag-figure .figure-error-label {
    font-family: var(--ag-font-mono, monospace);
    font-size: 0.75rem;
    font-weight: 650;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--ag-text-muted, currentColor);
  }
  ag-figure .figure-error-alt {
    margin: 0;
    font-size: 0.9375rem;
    line-height: 1.5;
    color: var(--ag-text, currentColor);
  }

  /* Interactive inline-end resize rail handle (44px AAA touch & pointer target + keyboard slider) */
  ag-figure .figure-resize-handle {
    grid-area: rail;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    background-color: var(--ag-surface-muted, Canvas);
    border-inline-start: 1px solid var(--ag-border, currentColor);
    cursor: ew-resize;
    touch-action: none;
    user-select: none;
  }
  ag-figure .figure-resize-handle::before {
    content: "";
    width: 4px;
    height: 36px;
    border-radius: 999px;
    background-color: var(--ag-control-border, currentColor);
    box-shadow: 6px 0 0 var(--ag-control-border, currentColor);
    transform: translateX(-3px);
  }
  ag-figure .figure-resize-handle:hover {
    background-color: var(--ag-accent-soft, color-mix(in oklch, var(--ag-accent, currentColor) 8%, transparent));
  }
  ag-figure .figure-resize-handle:hover::before,
  ag-figure .figure-resize-handle:focus-visible::before,
  ag-figure[data-resizing] .figure-resize-handle::before {
    background-color: var(--ag-accent, currentColor);
    box-shadow: 6px 0 0 var(--ag-accent, currentColor);
  }
  ag-figure .figure-resize-handle:focus-visible {
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: -3px;
    box-shadow: none;
  }

  /* Semantic <menu> toolbar for single-tap resize alternatives (WCAG 2.5.7) and zoom */
  ag-figure .figure-toolbar {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    max-width: 100%;
  }
  ag-figure .figure-toolbar > li {
    display: flex;
    align-items: center;
    min-width: 0;
  }
  ag-figure .figure-toolbar button {
    appearance: none;
    -webkit-appearance: none;
    font: inherit;
    font-size: 0.8125rem;
    font-weight: 560;
    color: var(--ag-text, currentColor);
    background-color: var(--ag-surface, Canvas);
    border: var(--ag-border-width, 1.5px) solid var(--ag-control-border, currentColor);
    border-radius: var(--ag-radius-control, 2px);
    min-width: max(44px, var(--ag-target-size, 44px));
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 8px 12px;
    cursor: pointer;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  ag-figure .figure-toolbar button:hover:not(:disabled):not([aria-disabled="true"]) {
    background-color: var(--ag-surface-hover, color-mix(in oklch, var(--ag-surface, Canvas) 92%, var(--ag-accent, currentColor)));
    border-color: var(--ag-accent, currentColor);
  }
  ag-figure .figure-toolbar button[aria-disabled="true"] {
    cursor: not-allowed;
    color: var(--ag-text-muted, currentColor);
    background-color: var(--ag-surface-muted, Canvas);
    border-style: dashed;
  }
  ag-figure .figure-size-readout {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    min-height: 36px;
    font-family: var(--ag-font-mono, monospace);
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    color: var(--ag-text, currentColor);
    background-color: var(--ag-surface-muted, Canvas);
    border: 1px solid var(--ag-border, currentColor);
    border-radius: var(--ag-radius-small, 2px);
  }

  /* Optional extended description disclosure */
  ag-figure details.figure-longdesc {
    border: 1px solid var(--ag-border, currentColor);
    border-radius: var(--ag-radius-control, 2px);
    background-color: var(--ag-surface, Canvas);
    padding: 0 12px;
    max-width: 100%;
  }
  ag-figure details.figure-longdesc summary {
    display: flex;
    align-items: center;
    min-height: max(44px, var(--ag-target-size, 44px));
    font-size: 0.8125rem;
    font-weight: 580;
    color: var(--ag-text, currentColor);
    cursor: pointer;
  }
  ag-figure details.figure-longdesc p {
    margin: 0 0 12px;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--ag-text-muted, currentColor);
  }

  /* Native <dialog> lightbox for zoomable figures */
  ag-figure dialog.figure-lightbox {
    width: min(92vw, 960px);
    max-width: 92vw;
    max-height: 90vh;
    padding: clamp(1rem, 2.5vw, 1.5rem);
    border: var(--ag-border-width, 1.5px) solid var(--ag-control-border, currentColor);
    border-radius: var(--ag-radius-card, 4px);
    background-color: var(--ag-surface, Canvas);
    color: var(--ag-text, currentColor);
    box-shadow: 0 24px 64px var(--ag-shadow, oklch(0% 0 0 / 0.35));
    overflow: auto;
  }
  ag-figure dialog.figure-lightbox::backdrop {
    background-color: oklch(0% 0 0 / 0.72);
  }
  ag-figure .figure-lightbox-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
  }
  ag-figure .figure-lightbox-title {
    margin: 0;
    font-family: var(--ag-font-heading, inherit);
    font-size: 1.125rem;
    font-weight: 620;
    color: var(--ag-text, currentColor);
  }
  ag-figure .figure-lightbox-close {
    appearance: none;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 560;
    min-width: max(44px, var(--ag-target-size, 44px));
    min-height: max(44px, var(--ag-target-size, 44px));
    padding: 8px 16px;
    color: var(--ag-on-accent, Canvas);
    background-color: var(--ag-accent, ButtonText);
    border: 1.5px solid var(--ag-accent, ButtonText);
    border-radius: var(--ag-radius-control, 2px);
    cursor: pointer;
  }
  ag-figure .figure-lightbox-media img {
    display: block;
    width: 100%;
    height: auto;
    max-height: 62vh;
    object-fit: contain;
    border: 1px solid var(--ag-border, currentColor);
    border-radius: var(--ag-radius-small, 2px);
    background-color: var(--ag-surface-muted, Canvas);
  }
  ag-figure .figure-lightbox-meta {
    margin: 14px 0 0;
    display: grid;
    gap: 8px;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--ag-text, currentColor);
  }
  ag-figure .figure-lightbox-alt {
    margin: 0;
    padding: 10px 12px;
    background-color: var(--ag-surface-muted, Canvas);
    border: 1px solid var(--ag-border, currentColor);
    border-radius: var(--ag-radius-small, 2px);
    font-size: 0.8125rem;
    color: var(--ag-text-muted, currentColor);
  }

  @media (forced-colors: active) {
    ag-figure figure,
    ag-figure .figure-resize-handle,
    ag-figure .figure-toolbar button,
    ag-figure dialog.figure-lightbox {
      border-color: ButtonText;
      box-shadow: none;
    }
    ag-figure .figure-resize-handle::before {
      forced-color-adjust: none;
      background-color: ButtonText;
      box-shadow: 6px 0 0 ButtonText;
    }
    ag-figure .figure-toolbar button[aria-disabled="true"] {
      border-color: GrayText;
      color: GrayText;
    }
    ag-figure .figure-lightbox-close {
      forced-color-adjust: none;
      background-color: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }
    ag-figure .figure-loader-card,
    ag-figure progress.figure-progress {
      border-color: ButtonText;
      box-shadow: none;
    }
    ag-figure progress.figure-progress::-webkit-progress-value {
      forced-color-adjust: none;
      background-color: Highlight;
    }
    ag-figure progress.figure-progress::-moz-progress-bar {
      forced-color-adjust: none;
      background-color: Highlight;
    }
  }
}`;

function normalizeText(value: string): string {
  return value
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?:;,\u2026]+$/g, '')
    .toLowerCase();
}

function humanizeFilename(src: string): string {
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) return '';
  try {
    const url = new URL(src, 'https://example.invalid/');
    const last = decodeURIComponent(url.pathname.split('/').pop() || '');
    const stem = last
      .replace(/\.[a-z0-9]{2,5}$/i, '')
      .replace(/[@_-]\d+x$/i, '')
      .replace(/[-_]\d+x\d+$/i, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!stem) return '';
    return stem.charAt(0).toUpperCase() + stem.slice(1);
  } catch {
    return '';
  }
}

function truncateAtWord(text: string, maxLength = 125): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength).replace(/\s+\S*$/, '');
  return `${sliced || clean.slice(0, maxLength)}…`;
}

function getEffectiveColorScheme(doc: Document): 'light' | 'dark' {
  const explicit = doc.documentElement.dataset.colorMode;
  if (explicit === 'dark' || explicit === 'light') return explicit;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function ensureSemanticStructure(host: HTMLElement): {
  figure: HTMLElement;
  picture: HTMLPictureElement;
  img: HTMLImageElement;
  figcaption: HTMLElement | null;
} | null {
  let figure = host.querySelector<HTMLElement>(':scope > figure');
  if (!figure) {
    const looseImg = host.querySelector<HTMLImageElement>(':scope > picture > img, :scope > img');
    if (!looseImg) return null;
    figure = host.ownerDocument.createElement('figure');
    const loosePic = looseImg.closest('picture');
    const looseCap = host.querySelector<HTMLElement>(':scope > figcaption');
    host.prepend(figure);
    if (loosePic) figure.append(loosePic);
    else figure.append(looseImg);
    if (looseCap) figure.append(looseCap);
  }

  let picture = figure.querySelector<HTMLPictureElement>(':scope > picture');
  let img = picture?.querySelector<HTMLImageElement>('img') ?? figure.querySelector<HTMLImageElement>(':scope > img');
  if (!img) return null;

  if (!picture) {
    picture = host.ownerDocument.createElement('picture');
    img.before(picture);
    picture.append(img);
  }

  const figcaption = figure.querySelector<HTMLElement>(':scope > figcaption');
  return { figure, picture, img, figcaption };
}

function syncColorSchemeSources(picture: HTMLPictureElement, doc: Document) {
  const explicit = doc.documentElement.dataset.colorMode;
  for (const source of picture.querySelectorAll<HTMLSourceElement>('source')) {
    const rawMedia = source.dataset.originalMedia ?? source.getAttribute('media') ?? '';
    if (!source.dataset.originalMedia && rawMedia) {
      source.dataset.originalMedia = rawMedia;
    }
    const declaredScheme =
      source.dataset.scheme ??
      (/prefers-color-scheme\s*:\s*dark/i.test(rawMedia)
        ? 'dark'
        : /prefers-color-scheme\s*:\s*light/i.test(rawMedia)
          ? 'light'
          : undefined);
    if (!declaredScheme) continue;

    const nextMedia =
      explicit === 'light' || explicit === 'dark'
        ? (explicit === declaredScheme ? 'all' : 'not all')
        : (source.dataset.originalMedia || rawMedia);

    if (source.media !== nextMedia) {
      source.media = nextMedia;
    }
  }
}

function resolveMatchingSourceAlt(picture: HTMLPictureElement, doc: Document): string | null {
  const effectiveScheme = getEffectiveColorScheme(doc);
  for (const source of picture.querySelectorAll<HTMLSourceElement>('source[data-alt]')) {
    const media = source.getAttribute('media')?.trim();
    const declaredScheme = source.dataset.scheme;
    if (declaredScheme && declaredScheme !== effectiveScheme) continue;
    if (!media || media === 'all') {
      return source.dataset.alt?.trim() || null;
    }
    if (media === 'not all') continue;
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      try {
        if (window.matchMedia(media).matches) {
          return source.dataset.alt?.trim() || null;
        }
      } catch {
        // Ignore invalid media query strings.
      }
    }
  }
  return null;
}

defineFeedback('ag-figure', host => {
  const structure = ensureSemanticStructure(host);
  if (!structure) return;
  const { figure, picture, img, figcaption } = structure;

  // Capture author-provided alt before smart resolution mutates img.alt
  const hadAuthorAlt = img.hasAttribute('alt');
  if (hadAuthorAlt && !img.hasAttribute('data-author-alt')) {
    img.dataset.authorAlt = img.getAttribute('alt') ?? '';
  }

  // Ensure accessible figure landmark & caption/description linkage
  figure.setAttribute('role', 'figure');
  if (figcaption) {
    if (!figcaption.id) figcaption.id = `ag-fig-cap-${++nextFigureId}`;
    figure.setAttribute('aria-labelledby', figcaption.id);
  }

  const syncDescriptions = () => {
    const longDesc = host.querySelector<HTMLElement>('details.figure-longdesc, [data-long-description]');
    if (!longDesc) return;
    if (!longDesc.id) longDesc.id = `ag-fig-desc-${++nextFigureId}`;
    for (const target of [figure, img]) {
      if (target === img && host.hasAttribute('decorative')) {
        target.removeAttribute('aria-describedby');
        continue;
      }
      const existing = new Set((target.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
      existing.add(longDesc.id);
      target.setAttribute('aria-describedby', [...existing].join(' '));
    }
  };

  // Error fallback region inside <picture>
  let errorFallback = picture.querySelector<HTMLElement>('.figure-error-fallback');
  if (!errorFallback) {
    errorFallback = host.ownerDocument.createElement('section');
    errorFallback.className = 'figure-error-fallback';
    errorFallback.innerHTML = `<span class="figure-error-label">Image unavailable</span><p class="figure-error-alt"></p>`;
    picture.append(errorFallback);
  }

  // Smart loading progress overlay inside <picture> (native <progress>, hidden once loaded/errored)
  let loaderSection = picture.querySelector<HTMLElement>('.figure-loader');
  if (!loaderSection) {
    const progressId = `ag-fig-prog-${++nextFigureId}`;
    loaderSection = host.ownerDocument.createElement('section');
    loaderSection.className = 'figure-loader';
    loaderSection.hidden = true;
    loaderSection.innerHTML = `<span class="figure-loader-card"><span class="figure-progress-label" id="${progressId}-label">Loading image</span><output class="figure-progress-readout" for="${progressId}" aria-live="off"></output><progress id="${progressId}" class="figure-progress" max="100" aria-labelledby="${progressId}-label"></progress></span>`;
    picture.append(loaderSection);
  }
  const progressBar = loaderSection.querySelector<HTMLProgressElement>('progress.figure-progress')!;
  const progressReadout = loaderSection.querySelector<HTMLOutputElement>('.figure-progress-readout')!;

  let currentLoadState: FigureLoadState = 'idle';
  let currentLoadProgress: number | null = null;
  let activeLoadAbort: AbortController | undefined;
  let activeBlobUrl: string | undefined;

  const revokeBlobUrl = () => {
    if (activeBlobUrl) {
      URL.revokeObjectURL(activeBlobUrl);
      activeBlobUrl = undefined;
    }
  };
  host.signal.addEventListener('abort', () => {
    activeLoadAbort?.abort();
    revokeBlobUrl();
  }, { once: true });

  const setLoadState = (state: FigureLoadState, progress: number | null = null) => {
    currentLoadState = state;
    currentLoadProgress = progress;
    host.dataset.loadState = state;

    if (state === 'loading') {
      figure.setAttribute('aria-busy', 'true');
      loaderSection!.hidden = false;
      if (progress !== null && Number.isFinite(progress)) {
        const pct = Math.min(100, Math.max(0, Math.round(progress)));
        progressBar.max = 100;
        progressBar.value = pct;
        progressBar.setAttribute('aria-valuetext', `${pct}%`);
        progressReadout.textContent = `${pct}%`;
      } else {
        progressBar.removeAttribute('value');
        progressBar.setAttribute('aria-valuetext', 'Loading');
        progressReadout.textContent = '…';
      }
    } else {
      figure.removeAttribute('aria-busy');
      loaderSection!.hidden = true;
      if (state === 'loaded') {
        progressBar.value = 100;
        progressBar.setAttribute('aria-valuetext', '100%');
        progressReadout.textContent = '100%';
      }
    }

    host.dispatchEvent(
      new CustomEvent('ag-loadprogress', {
        detail: { state, progress },
        bubbles: true,
        composed: true,
      }),
    );
  };

  const revealDecodedImage = async (signal?: AbortSignal, announce = false) => {
    try {
      if (typeof img.decode === 'function') {
        await img.decode();
      }
    } catch {
      // Decode can reject for certain SVGs or already-errored images; proceed cleanly.
    }
    if (signal?.aborted || host.signal.aborted) return;
    setLoadState('loaded', 100);
    applySmartAlt(false);
    if (announce) {
      host.report('Image loaded');
      void audio.play('select');
    }
  };

  const streamFetchIntoImage = async (url: string, signal: AbortSignal): Promise<boolean> => {
    if (typeof fetch !== 'function' || !/^https?:|^\/|^\.\.?\//i.test(url)) return false;
    try {
      const response = await fetch(url, { signal });
      if (!response.ok || !response.body) return false;
      const contentLength = Number(response.headers.get('content-length') || 0);
      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];
      let received = 0;

      if (contentLength > 0) setLoadState('loading', 0);
      else setLoadState('loading', null);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (signal.aborted) return false;
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          if (contentLength > 0) {
            setLoadState('loading', Math.min(99, (received / contentLength) * 100));
          }
        }
      }

      if (signal.aborted) return false;
      const contentType = response.headers.get('content-type') || 'image/*';
      const blob = new Blob(chunks, { type: contentType });
      revokeBlobUrl();
      activeBlobUrl = URL.createObjectURL(blob);
      img.src = activeBlobUrl;
      return true;
    } catch {
      return false;
    }
  };

  const reload = async (options?: AgFigureReloadOptions): Promise<void> => {
    activeLoadAbort?.abort();
    activeLoadAbort = new AbortController();
    const { signal } = activeLoadAbort;
    host.signal.addEventListener('abort', () => activeLoadAbort?.abort(), { once: true });

    const targetSrc = options?.src ?? img.getAttribute('src') ?? '';
    const simulateMs = options?.simulateMs ?? 0;

    setLoadState('loading', simulateMs > 0 ? 0 : null);
    host.report('Loading image…');

    if (simulateMs > 0) {
      if (options?.src) img.src = options.src;
      const start = performance.now();
      await new Promise<void>(resolve => {
        const tick = (now: number) => {
          if (signal.aborted || host.signal.aborted) {
            resolve();
            return;
          }
          const elapsed = now - start;
          const ratio = Math.min(1, elapsed / simulateMs);
          // Smooth ease-out curve for realistic network chunk perception
          const eased = 1 - (1 - ratio) ** 2;
          setLoadState('loading', Math.min(99, Math.round(eased * 100)));
          if (ratio < 1) {
            requestAnimationFrame(tick);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(tick);
      });
      if (signal.aborted || host.signal.aborted) return;
      await revealDecodedImage(signal, true);
      return;
    }

    if (targetSrc && !targetSrc.startsWith('data:') && !targetSrc.startsWith('blob:')) {
      const streamed = await streamFetchIntoImage(targetSrc, signal);
      if (signal.aborted || host.signal.aborted) return;
      if (streamed) {
        await revealDecodedImage(signal, true);
        return;
      }
    }

    // Native browser image reload fallback (supports cross-origin & data URIs)
    if (options?.src) {
      img.src = options.src;
    }
    if (img.complete && img.naturalWidth > 0) {
      await revealDecodedImage(signal, true);
    }
  };

  let currentStrategy: SmartAltStrategy = 'empty';
  let currentResolvedAlt = '';

  const applySmartAlt = (syncSources = true) => {
    if (syncSources) syncColorSchemeSources(picture, host.ownerDocument);
    const isDecorative = host.hasAttribute('decorative') || img.hasAttribute('data-decorative');
    const captionText = figcaption?.textContent?.replace(/\s+/g, ' ').trim() || '';
    const titleEl = figcaption?.querySelector<HTMLElement>('.figure-title, strong');
    const captionShort = titleEl?.textContent?.replace(/\s+/g, ' ').trim() || captionText;

    if (isDecorative) {
      img.alt = '';
      picture.setAttribute('aria-hidden', 'true');
      currentStrategy = 'decorative';
      currentResolvedAlt = '';
    } else {
      picture.removeAttribute('aria-hidden');
      const hostAlt = host.getAttribute('alt')?.trim();
      const sourceAlt = resolveMatchingSourceAlt(picture, host.ownerDocument);
      const authorAlt = img.dataset.authorAlt?.trim();

      const candidate = hostAlt || sourceAlt || authorAlt || '';
      if (candidate) {
        if (captionText && normalizeText(candidate) === normalizeText(captionText)) {
          // Exact duplicate of figcaption: avoid double screen-reader speech while <figure aria-labelledby> names the figure
          img.alt = '';
          currentStrategy = 'deduplicated';
          currentResolvedAlt = '';
        } else {
          img.alt = candidate;
          currentStrategy = hostAlt ? 'author' : sourceAlt ? 'source' : 'author';
          currentResolvedAlt = candidate;
        }
      } else if (captionShort) {
        const synthesized = truncateAtWord(captionShort);
        img.alt = synthesized;
        currentStrategy = 'synthesized-caption';
        currentResolvedAlt = synthesized;
      } else {
        const fromFile = humanizeFilename(img.getAttribute('src') || img.currentSrc || '');
        img.alt = fromFile;
        currentStrategy = fromFile ? 'synthesized-filename' : 'empty';
        currentResolvedAlt = fromFile;
      }
    }

    host.dataset.altStrategy = currentStrategy;
    const fallbackAltEl = errorFallback?.querySelector<HTMLElement>('.figure-error-alt');
    if (fallbackAltEl) {
      fallbackAltEl.textContent = currentResolvedAlt || captionText || 'No description provided.';
    }
    syncDescriptions();
    host.dispatchEvent(
      new CustomEvent('altchange', {
        detail: { strategy: currentStrategy, alt: currentResolvedAlt },
        bubbles: true,
        composed: true,
      }),
    );
  };

  const applyGeometryTokens = () => {
    const focal = host.getAttribute('focal')?.trim();
    if (focal) figure.style.setProperty('--ag-figure-focal', focal);
    else figure.style.removeProperty('--ag-figure-focal');

    const mediaRatio = host.getAttribute('media-ratio')?.trim();
    if (mediaRatio) figure.style.setProperty('--ag-figure-media-track', mediaRatio);
    else figure.style.removeProperty('--ag-figure-media-track');

    const fadeDuration = host.getAttribute('fade-duration')?.trim();
    if (fadeDuration) img.style.setProperty('--ag-figure-fade-duration', fadeDuration);
    else img.style.removeProperty('--ag-figure-fade-duration');

    // Reserve intrinsic aspect ratio from width/height attributes to prevent CLS during loading
    const attrW = Number(img.getAttribute('width'));
    const attrH = Number(img.getAttribute('height'));
    if (attrW > 0 && attrH > 0) {
      figure.style.setProperty('--ag-figure-intrinsic-aspect', `${attrW} / ${attrH}`);
    } else {
      figure.style.removeProperty('--ag-figure-intrinsic-aspect');
    }

    const customAspect = host.getAttribute('aspect')?.trim();
    if (customAspect && !['16/9', '4/3', '3/2', '1/1', '21/9', '4/5', 'auto'].includes(customAspect)) {
      figure.style.setProperty('--ag-figure-aspect', customAspect);
    } else {
      figure.style.removeProperty('--ag-figure-aspect');
    }
  };

  // Resizable & zoomable controls
  const minWidthPercent = (() => {
    const raw = Number(host.getAttribute('min-width') ?? 40);
    return Number.isFinite(raw) ? Math.min(85, Math.max(25, raw)) : 40;
  })();
  const stepPercent = (() => {
    const raw = Number(host.getAttribute('step') ?? 10);
    return Number.isFinite(raw) && raw > 0 ? Math.min(50, raw) : 10;
  })();
  const parseInitialWidth = () => {
    const attr = host.getAttribute('width');
    if (!attr) return 100;
    const num = parseFloat(attr);
    if (!Number.isFinite(num)) return 100;
    return Math.min(100, Math.max(minWidthPercent, Math.round(num)));
  };

  const initialPercent = parseInitialWidth();
  let currentPercent = initialPercent;

  let resizeHandle: HTMLElement | null = null;
  let toolbar: HTMLMenuElement | null = null;
  let narrowerBtn: HTMLButtonElement | null = null;
  let widerBtn: HTMLButtonElement | null = null;
  let resetBtn: HTMLButtonElement | null = null;
  let zoomBtn: HTMLButtonElement | null = null;
  let sizeReadout: HTMLOutputElement | null = null;
  let lightboxDialog: HTMLDialogElement | null = null;

  const setWidthPercent = (next: number, announce = false) => {
    const clamped = Math.min(100, Math.max(minWidthPercent, Math.round(next)));
    currentPercent = clamped;
    figure.style.setProperty('--ag-figure-width', `${clamped}%`);

    if (resizeHandle) {
      resizeHandle.setAttribute('aria-valuenow', String(clamped));
      resizeHandle.setAttribute('aria-valuetext', `${clamped}% width`);
    }
    if (sizeReadout) {
      sizeReadout.textContent = `${clamped}%`;
    }
    if (narrowerBtn) {
      narrowerBtn.setAttribute('aria-disabled', String(clamped <= minWidthPercent));
    }
    if (widerBtn) {
      widerBtn.setAttribute('aria-disabled', String(clamped >= 100));
    }
    if (resetBtn) {
      resetBtn.setAttribute('aria-disabled', String(clamped === initialPercent));
    }

    const widthPx = Math.round(figure.getBoundingClientRect().width);
    host.dispatchEvent(
      new CustomEvent('ag-resize', {
        detail: { widthPercent: clamped, widthPx },
        bubbles: true,
        composed: true,
      }),
    );

    if (announce) {
      host.report(`Figure width: ${clamped}%`);
      void audio.play('tick', valuePitch(clamped, minWidthPercent, 100));
    }
  };

  const openLightbox = () => {
    if (!lightboxDialog) {
      lightboxDialog = host.ownerDocument.createElement('dialog');
      lightboxDialog.className = 'figure-lightbox';
      const titleId = `ag-fig-lb-title-${++nextFigureId}`;
      lightboxDialog.setAttribute('aria-labelledby', titleId);
      lightboxDialog.innerHTML = `
        <header class="figure-lightbox-header">
          <h3 id="${titleId}" class="figure-lightbox-title">Full-size figure</h3>
          <button type="button" class="figure-lightbox-close">Close</button>
        </header>
        <section class="figure-lightbox-media" aria-label="Expanded artwork"></section>
        <section class="figure-lightbox-meta" aria-label="Figure details">
          <p class="figure-lightbox-caption"></p>
          <p class="figure-lightbox-alt"></p>
        </section>
      `;
      host.append(lightboxDialog);

      const closeBtn = lightboxDialog.querySelector<HTMLButtonElement>('.figure-lightbox-close')!;
      host.listen(closeBtn, 'click', () => lightboxDialog?.close());
      host.listen(lightboxDialog, 'click', (event: MouseEvent) => {
        if (event.target === lightboxDialog) lightboxDialog?.close();
      });
      host.listen(lightboxDialog, 'close', () => {
        host.report('Full-size preview closed');
        void audio.play('off');
        zoomBtn?.focus();
      });
    }

    const mediaHost = lightboxDialog.querySelector<HTMLElement>('.figure-lightbox-media')!;
    mediaHost.innerHTML = '';
    const clonedPic = picture.cloneNode(true) as HTMLPictureElement;
    clonedPic.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    clonedPic.querySelector('.figure-error-fallback')?.remove();
    clonedPic.querySelector('.figure-loader')?.remove();
    clonedPic.removeAttribute('aria-hidden');
    const clonedImg = clonedPic.querySelector<HTMLImageElement>('img');
    if (clonedImg) {
      clonedImg.style.opacity = '1';
      clonedImg.style.filter = 'none';
      clonedImg.style.scale = '1';
    }
    mediaHost.append(clonedPic);

    const captionEl = lightboxDialog.querySelector<HTMLElement>('.figure-lightbox-caption')!;
    const altEl = lightboxDialog.querySelector<HTMLElement>('.figure-lightbox-alt')!;
    const captionText = figcaption?.textContent?.replace(/\s+/g, ' ').trim() || '';
    captionEl.textContent = captionText;
    captionEl.hidden = !captionText;
    altEl.textContent = currentResolvedAlt
      ? `Smart alt (${currentStrategy}): ${currentResolvedAlt}`
      : `Smart alt (${currentStrategy}): decorative or deduplicated with caption`;

    if (typeof lightboxDialog.showModal === 'function') {
      lightboxDialog.showModal();
    } else {
      lightboxDialog.setAttribute('open', '');
    }
    host.report('Full-size preview open');
    void audio.play('on');
  };

  const ensureControls = () => {
    const isResizable = host.hasAttribute('resizable');
    const isZoomable = host.hasAttribute('zoomable');

    if (isResizable && !resizeHandle) {
      resizeHandle = host.ownerDocument.createElement('span');
      resizeHandle.className = 'figure-resize-handle';
      resizeHandle.setAttribute('role', 'slider');
      resizeHandle.setAttribute('tabindex', '0');
      resizeHandle.setAttribute('aria-orientation', 'vertical');
      resizeHandle.setAttribute('aria-label', 'Resize figure width');
      resizeHandle.setAttribute('aria-valuemin', String(minWidthPercent));
      resizeHandle.setAttribute('aria-valuemax', '100');
      figure.append(resizeHandle);

      // Pointer / touch drag with pointer capture
      let dragging = false;
      let startX = 0;
      let startWidth = 0;
      let containerWidth = 1;

      host.listen(resizeHandle, 'pointerdown', (event: PointerEvent) => {
        if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
        event.preventDefault();
        dragging = true;
        startX = event.clientX;
        startWidth = figure.getBoundingClientRect().width;
        containerWidth = Math.max(1, host.getBoundingClientRect().width);
        host.setAttribute('data-resizing', '');
        try {
          resizeHandle!.setPointerCapture(event.pointerId);
        } catch {
          // Ignore capture failures in synthetic test events.
        }
        resizeHandle!.focus();
      });

      host.listen(resizeHandle, 'pointermove', (event: PointerEvent) => {
        if (!dragging) return;
        const isRtl = getComputedStyle(host).direction === 'rtl';
        const delta = isRtl ? startX - event.clientX : event.clientX - startX;
        const nextPct = ((startWidth + delta) / containerWidth) * 100;
        setWidthPercent(nextPct, false);
      });

      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        host.removeAttribute('data-resizing');
        setWidthPercent(currentPercent, true);
      };
      host.listen(resizeHandle, 'pointerup', endDrag);
      host.listen(resizeHandle, 'pointercancel', endDrag);

      // Keyboard resizing on handle
      host.listen(resizeHandle, 'keydown', (event: KeyboardEvent) => {
        const isRtl = getComputedStyle(host).direction === 'rtl';
        const step = event.shiftKey ? stepPercent * 2 : stepPercent;
        let next: number | null = null;
        if (event.key === 'ArrowRight') next = currentPercent + (isRtl ? -step : step);
        else if (event.key === 'ArrowLeft') next = currentPercent + (isRtl ? step : -step);
        else if (event.key === 'ArrowUp') next = currentPercent + step;
        else if (event.key === 'ArrowDown') next = currentPercent - step;
        else if (event.key === 'Home') next = minWidthPercent;
        else if (event.key === 'End') next = 100;
        if (next === null) return;
        event.preventDefault();
        setWidthPercent(next, true);
      });
    } else if (!isResizable && resizeHandle) {
      resizeHandle.remove();
      resizeHandle = null;
    }

    if ((isResizable || isZoomable) && !toolbar) {
      toolbar = host.ownerDocument.createElement('menu');
      toolbar.className = 'figure-toolbar';
      toolbar.setAttribute('aria-label', 'Figure display controls');

      if (isResizable) {
        const readoutId = `ag-fig-size-${++nextFigureId}`;
        toolbar.insertAdjacentHTML(
          'beforeend',
          `<li><button type="button" data-figure-narrow aria-label="Narrower figure">Narrower</button></li>
           <li><output id="${readoutId}" class="figure-size-readout" aria-live="off">${currentPercent}%</output></li>
           <li><button type="button" data-figure-widen aria-label="Wider figure">Wider</button></li>
           <li><button type="button" data-figure-reset>Reset size</button></li>`,
        );
        narrowerBtn = toolbar.querySelector<HTMLButtonElement>('[data-figure-narrow]');
        widerBtn = toolbar.querySelector<HTMLButtonElement>('[data-figure-widen]');
        resetBtn = toolbar.querySelector<HTMLButtonElement>('[data-figure-reset]');
        sizeReadout = toolbar.querySelector<HTMLOutputElement>('.figure-size-readout');

        host.listen(narrowerBtn!, 'click', () => {
          if (narrowerBtn!.getAttribute('aria-disabled') === 'true') return;
          setWidthPercent(currentPercent - stepPercent, true);
        });
        host.listen(widerBtn!, 'click', () => {
          if (widerBtn!.getAttribute('aria-disabled') === 'true') return;
          setWidthPercent(currentPercent + stepPercent, true);
        });
        host.listen(resetBtn!, 'click', () => {
          if (resetBtn!.getAttribute('aria-disabled') === 'true') return;
          setWidthPercent(initialPercent, true);
        });
      }

      if (isZoomable) {
        toolbar.insertAdjacentHTML(
          'beforeend',
          `<li><button type="button" data-figure-zoom>Inspect full size</button></li>`,
        );
        zoomBtn = toolbar.querySelector<HTMLButtonElement>('[data-figure-zoom]');
        host.listen(zoomBtn!, 'click', () => openLightbox());
      }

      figure.after(toolbar);
    }
  };

  // Wire image load & error state with decode-gated fade reveal
  host.listen(img, 'load', () => {
    if (currentLoadState === 'loading' && activeLoadAbort && !activeLoadAbort.signal.aborted) {
      // If a simulated or streamed reload owns the lifecycle, let it finish its sequence.
      return;
    }
    void revealDecodedImage(undefined, false);
  });
  host.listen(img, 'error', () => {
    activeLoadAbort?.abort();
    setLoadState('error', null);
    applySmartAlt(false);
    host.report('Image unavailable; showing text description');
  });

  // React to host attribute mutations & caption text edits
  const hostObserver = new MutationObserver(() => {
    applyGeometryTokens();
    applySmartAlt();
    ensureControls();
  });
  hostObserver.observe(host, {
    attributes: true,
    attributeFilter: ['placement', 'aspect', 'fit', 'focal', 'caption-align', 'media-ratio', 'fade-duration', 'decorative', 'alt', 'resizable', 'zoomable'],
  });
  host.signal.addEventListener('abort', () => hostObserver.disconnect(), { once: true });

  if (figcaption) {
    const capObserver = new MutationObserver(() => applySmartAlt());
    capObserver.observe(figcaption, { childList: true, characterData: true, subtree: true });
    host.signal.addEventListener('abort', () => capObserver.disconnect(), { once: true });
  }

  // React to explicit Light/Dark theme mode toggles on <html> so <source> art & smart alt update live
  const rootObserver = new MutationObserver(() => applySmartAlt());
  rootObserver.observe(host.ownerDocument.documentElement, {
    attributes: true,
    attributeFilter: ['data-color-mode'],
  });
  host.signal.addEventListener('abort', () => rootObserver.disconnect(), { once: true });

  // React to OS prefers-color-scheme changes
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    host.listen(darkMq, 'change', () => applySmartAlt());
  }

  // Expose public inspection & control API on host element
  Object.defineProperties(host, {
    altStrategy: { get: () => currentStrategy, configurable: true },
    resolvedAlt: { get: () => currentResolvedAlt, configurable: true },
    loadState: { get: () => currentLoadState, configurable: true },
    loadProgress: { get: () => currentLoadProgress, configurable: true },
    widthPercent: {
      get: () => currentPercent,
      set: (value: number) => setWidthPercent(value, false),
      configurable: true,
    },
    setWidthPercent: { value: (pct: number, announce = false) => setWidthPercent(pct, announce), configurable: true },
    resetSize: { value: () => setWidthPercent(initialPercent, true), configurable: true },
    openLightbox: { value: () => openLightbox(), configurable: true },
    reload: { value: (opts?: AgFigureReloadOptions) => reload(opts), configurable: true },
  });

  applyGeometryTokens();
  ensureControls();
  setWidthPercent(initialPercent, false);
  applySmartAlt();

  // Initialize smart loading state: instant reveal for cached/complete images, progress bar + fade for in-flight images
  if (img.complete && img.naturalWidth > 0) {
    setLoadState('loaded', 100);
  } else {
    setLoadState('loading', null);
    queueMicrotask(() => {
      if (currentLoadState === 'loading' && !activeLoadAbort && img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
        setLoadState('error', null);
      }
    });
    if (host.hasAttribute('stream-progress')) {
      const startStream = () => {
        if (currentLoadState === 'loading' && !host.signal.aborted) {
          void reload();
        }
      };
      if (img.loading === 'lazy' && typeof IntersectionObserver === 'function') {
        const io = new IntersectionObserver(
          entries => {
            if (entries.some(entry => entry.isIntersecting)) {
              io.disconnect();
              startStream();
            }
          },
          { rootMargin: '200px' },
        );
        io.observe(host);
        host.signal.addEventListener('abort', () => io.disconnect(), { once: true });
      } else {
        startStream();
      }
    }
  }
}, FIGURE_STYLES);

declare global {
  interface HTMLElementTagNameMap {
    'ag-figure': AgFigureElement;
  }
}
