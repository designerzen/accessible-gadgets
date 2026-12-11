const sheetCache = new Map<string, CSSStyleSheet>();
const adoptedByRoot = new WeakMap<Document | ShadowRoot, Set<CSSStyleSheet>>();

/** Adopt a cached constructed stylesheet onto a Document or ShadowRoot once. */
export function adoptComponentSheet(root: Document | ShadowRoot, cssText: string): void {
  if (typeof CSSStyleSheet === 'undefined' || !('adoptedStyleSheets' in root)) return;
  let sheet = sheetCache.get(cssText);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(cssText);
    sheetCache.set(cssText, sheet);
  }
  let adopted = adoptedByRoot.get(root);
  if (!adopted) {
    adopted = new Set();
    adoptedByRoot.set(root, adopted);
  }
  if (adopted.has(sheet) || root.adoptedStyleSheets.includes(sheet)) {
    adopted.add(sheet);
    return;
  }
  adopted.add(sheet);
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

export const HOST_FLEX_SHADOW_CSS = `
:host {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}
slot {
  display: contents;
}
`;

/** Shared component-scoped stylesheet rules wrapped in @layer ag-components. */
export function sharedFeedbackCss(tag: string): string {
  return `@layer ag-components {
  ${tag} *,
  ${tag} *::before,
  ${tag} *::after {
    box-sizing: border-box;
  }
  ${tag} [data-feedback] {
    margin: 0;
    font-size: 0.8125rem;
    line-height: 1.5;
    color: var(--ag-accent, currentColor);
    min-height: 1.25em;
  }
  ${tag} ui-field {
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  ${tag} ui-field-set {
    display: contents;
  }
  ${tag} [data-slot="field-label"],
  ${tag} ui-field-label > label,
  ${tag} ui-field-label:not([as-child]) {
    display: block;
    font-size: 0.875rem;
    font-weight: 550;
    margin: 0 0 8px;
    color: var(--ag-text, currentColor);
    cursor: pointer;
  }
  ${tag} [data-slot="field-description"],
  ${tag} ui-field-description > p,
  ${tag} ui-field-description:not([as-child]) {
    display: block;
    font-size: 0.8125rem;
    line-height: 1.55;
    margin: 8px 0 0;
    color: var(--ag-text-muted, currentColor);
  }
  ${tag} :focus-visible {
    outline: var(--ag-focus-width, 3px) solid var(--ag-focus, var(--ag-accent, currentColor));
    outline-offset: var(--ag-focus-offset, 3px);
    box-shadow: 0 0 0 calc(var(--ag-focus-offset, 3px) + 1px) var(--ag-focus-halo, transparent);
  }
  ${tag} :where(button, input, textarea, select, summary, a[href]) {
    scroll-margin-block: 20px;
  }
  ${tag} .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    margin: 0;
  }
  ${tag} [hidden] {
    display: none !important;
  }
  @media (forced-colors: active) {
    ${tag} :focus-visible {
      box-shadow: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    ${tag} *,
    ${tag} *::before,
    ${tag} *::after {
      scroll-behavior: auto !important;
      animation-duration: .01ms !important;
      transition-duration: .01ms !important;
    }
  }
}`;
}

export const ICON_ARROW_UP_RIGHT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round' d='M4.5 11.5L11.5 4.5M6 4.5h5.5V10'/%3E%3C/svg%3E";
export const ICON_ARROW_RIGHT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round' d='M3 8h9.5M8.5 4l4 4-4 4'/%3E%3C/svg%3E";
export const ICON_ARROW_DOWN = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round' d='M8 3v9.5M4 8.5l4 4 4-4'/%3E%3C/svg%3E";
export const ICON_PLUS = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1.75' stroke-linecap='round' d='M8 3v10M3 8h10'/%3E%3C/svg%3E";
export const ICON_ARROW_UP = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round' d='M8 13V3.5M4 7.5L8 3.5l4 4'/%3E%3C/svg%3E";
export const ICON_CHEVRON_DOWN = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round' d='M3.5 6L8 10.5 12.5 6'/%3E%3C/svg%3E";
export const ICON_CHECK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' d='M3 8.5l3.25 3.25L13 4.5'/%3E%3C/svg%3E";
export const ICON_DOWNLOAD = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round' d='M8 2.5v7.5M5 7l3 3 3-3M3 12.5h10'/%3E%3C/svg%3E";
export const ICON_MAIL = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect x='2' y='3.5' width='12' height='9' rx='1.5' fill='none' stroke='%23000' stroke-width='1.6'/%3E%3Cpath fill='none' stroke='%23000' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round' d='M2.75 4.5L8 8.75l5.25-4.25'/%3E%3C/svg%3E";

export const NAMED_ICONS: Record<string, string> = {
  'arrow-up-right': ICON_ARROW_UP_RIGHT,
  'arrow-right': ICON_ARROW_RIGHT,
  'arrow-down': ICON_ARROW_DOWN,
  'arrow-up': ICON_ARROW_UP,
  close: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' d='M4 4l8 8M12 4l-8 8'/%3E%3C/svg%3E",
  plus: ICON_PLUS,
  check: ICON_CHECK,
  download: ICON_DOWNLOAD,
  mail: ICON_MAIL,
  chevron: ICON_CHEVRON_DOWN,
};

/** CSS properties for a purely decorative SVG mask pseudo-element icon. */
export function decorativeIconCss(uri: string, size = 'var(--ag-icon-style-size, 1em)'): string {
  return `content: '';
    display: inline-block;
    width: ${size};
    height: ${size};
    flex-shrink: 0;
    background-color: var(--ag-icon-style-color, currentColor);
    -webkit-mask: url("${uri}") center / contain no-repeat;
    mask: url("${uri}") center / contain no-repeat;
    forced-color-adjust: none;`;
}
