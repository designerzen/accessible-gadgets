// Reusable Playwright helpers for locate-access-violations (v1.0), also used by
// the regression tests that create-standards-tests generates.
// Copy into a11y-audit/helpers/a11y-helpers.ts.
// Pin @axe-core/playwright to an exact version in package.json so new rule sets
// arrive only on deliberate upgrades.
import type { Locator, Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

export type StandardPreset =
  | "wcag22aa"
  | "wcag22a"
  | "wcag22aaa"
  | "wcag21aa"
  | "wcag21a"
  | "wcag21aaa"
  | "section508"
  | "en301549"
  | "ada-eaa";

export type EvidenceStatus =
  | "confirmed"
  | "automated-indicator"
  | "human-required"
  | "cant-tell"
  | "test-error";

export type DecisionState =
  | "auto-fixable"
  | "human-confirmation-needed"
  | "cross-role-decision-needed"
  | "user-research-needed"
  | "specialist-review-needed";

export const STANDARD_TAGS: Record<StandardPreset, string[]> = {
  wcag22a: ["wcag2a", "wcag21a"],
  wcag22aa: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
  wcag22aaa: ["wcag2a", "wcag2aa", "wcag2aaa", "wcag21a", "wcag21aa", "wcag22aa"],
  wcag21a: ["wcag2a", "wcag21a"],
  wcag21aa: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
  wcag21aaa: ["wcag2a", "wcag2aa", "wcag2aaa", "wcag21a", "wcag21aa"],
  section508: ["section508", "wcag2a", "wcag2aa"],
  en301549: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
  "ada-eaa": ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
};

/**
 * Verifies the page actually loaded the expected route and rendered application-owned
 * content before scanning — prevents blank, error, skeleton, or redirected login pages
 * from silently passing axe-core with zero violations.
 */
export async function assertPageReadyForAudit(
  page: Page,
  options: { expectedUrl?: RegExp | string; readySelector?: string; timeoutMs?: number } = {},
): Promise<void> {
  const timeout = options.timeoutMs ?? 10000;
  await page.waitForLoadState("domcontentloaded", { timeout });
  if (options.expectedUrl) {
    const current = page.url();
    const matches =
      typeof options.expectedUrl === "string"
        ? current.includes(options.expectedUrl)
        : options.expectedUrl.test(current);
    if (!matches) {
      throw new Error(`Audit readiness failed: expected URL matching ${options.expectedUrl}, got ${current}`);
    }
  }
  if (options.readySelector) {
    await page.locator(options.readySelector).first().waitFor({ state: "visible", timeout });
  }
}

export async function runAxeForRule(
  page: Page,
  options: {
    standard?: StandardPreset;
    rules?: string[];
    include?: string;
    exclude?: string[];
    includeBestPractice?: boolean;
  } = {},
) {
  const tags = [...STANDARD_TAGS[options.standard ?? "wcag22aa"]];
  if (options.includeBestPractice) tags.push("best-practice");

  let builder = new AxeBuilder({ page });
  if (options.include) builder = builder.include(options.include);
  for (const selector of options.exclude ?? []) {
    builder = builder.exclude(selector);
  }
  if (options.rules?.length) {
    builder = builder.withRules(options.rules);
  } else {
    builder = builder.withTags(tags);
  }
  const results = await builder.analyze();
  const evaluated =
    (results.violations?.length ?? 0) +
    (results.passes?.length ?? 0) +
    (results.incomplete?.length ?? 0);
  if (evaluated === 0) {
    throw new Error(
      "axe-core evaluated 0 rules (possible invalid tag/rule filter or empty document). Treating as test-error, not pass.",
    );
  }
  return results;
}

/**
 * Returns sorted unique violating rule IDs — useful for asserting an exact known-gap
 * baseline on third-party embeds you cannot edit so new violations or fixes surface immediately.
 */
export function getViolatingRuleIds(
  results: Awaited<ReturnType<typeof runAxeForRule>>,
): string[] {
  return [...new Set((results.violations ?? []).map((v) => v.id))].sort();
}

/**
 * Preserves raw axe-core outcome counts so tool evidence is never silently dropped.
 */
export function summarizeAxeCounts(
  results: Awaited<ReturnType<typeof runAxeForRule>>,
): { violations: number; incomplete: number; passes: number; inapplicable: number } {
  return {
    violations: results.violations?.length ?? 0,
    incomplete: results.incomplete?.length ?? 0,
    passes: results.passes?.length ?? 0,
    inapplicable: results.inapplicable?.length ?? 0,
  };
}

/**
 * Converts axe-core `incomplete` items (such as contrast over gradients/images or
 * indeterminate ARIA) into structured `needsHumanReview` entries instead of dropping them.
 */
export function extractIncompleteForReview(
  results: Awaited<ReturnType<typeof runAxeForRule>>,
): Array<{ criterion: string; criterionUrl: string; note: string }> {
  return (results.incomplete ?? []).map((item) => {
    const selectors = item.nodes
      .slice(0, 3)
      .map((n) => n.target.join(" "))
      .join(", ");
    const suffix = item.nodes.length > 3 ? ` (+${item.nodes.length - 3} more)` : "";
    return {
      criterion: `axe:${item.id}`,
      criterionUrl: item.helpUrl,
      note: `${item.help} — verify manually on: ${selectors}${suffix}`,
    };
  });
}

/**
 * Waits for document fonts and layout dimensions to remain stable for a quiet period
 * before running behavioral checks (reduces flakiness from late font swaps/animations).
 */
export async function waitForLayoutStability(
  page: Page,
  options: { quietMs?: number; timeoutMs?: number } = {},
): Promise<{ stabilized: boolean }> {
  const quietMs = options.quietMs ?? 250;
  const timeoutMs = options.timeoutMs ?? 4000;

  const stabilized = await page.evaluate(
    async ({ quiet, timeout }) => {
      try {
        await document.fonts?.ready;
      } catch {
        // Ignore font readiness errors on restricted contexts.
      }
      const start = performance.now();
      let lastW = document.documentElement.scrollWidth;
      let lastH = document.documentElement.scrollHeight;
      let quietSince = performance.now();

      while (performance.now() - start < timeout) {
        await new Promise((r) => setTimeout(r, 50));
        const w = document.documentElement.scrollWidth;
        const h = document.documentElement.scrollHeight;
        if (w !== lastW || h !== lastH) {
          lastW = w;
          lastH = h;
          quietSince = performance.now();
        } else if (performance.now() - quietSince >= quiet) {
          return true;
        }
      }
      return false;
    },
    { quiet: quietMs, timeout: timeoutMs },
  );

  return { stabilized };
}

/**
 * Resolves the deepest focused element, traversing open shadow roots.
 */
export async function getDeepActiveElementInfo(page: Page): Promise<{
  selector: string;
  tagName: string;
  inShadowDom: boolean;
  isBody: boolean;
  rect: { x: number; y: number; width: number; height: number } | null;
}> {
  return page.evaluate(() => {
    let el: Element | null = document.activeElement;
    let inShadowDom = false;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) {
      el = el.shadowRoot.activeElement;
      inShadowDom = true;
    }
    if (!el || el === document.body || el === document.documentElement) {
      return {
        selector: "body",
        tagName: "body",
        inShadowDom: false,
        isBody: true,
        rect: null,
      };
    }
    const r = el.getBoundingClientRect();
    const selector = el.id
      ? `#${el.id}`
      : `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}`;
    return {
      selector,
      tagName: el.tagName.toLowerCase(),
      inShadowDom,
      isBody: false,
      rect: { x: r.x, y: r.y, width: r.width, height: r.height },
    };
  });
}

/**
 * Checks whether the page overflows horizontally at 320px width (WCAG 1.4.10 Reflow).
 * Kept for concise assertions; use `checkReflowRisk()` for RTL-safe scroll delta + verdict.
 */
export async function getHorizontalOverflowPx(page: Page): Promise<number> {
  const result = await checkReflowRisk(page);
  return result.overflowPx;
}

/**
 * Behavioral Reflow risk check (WCAG 1.4.10) with layout stabilization and RTL-safe
 * horizontal scroll magnitude verification. Returns an indicator verdict because
 * automation cannot decide whether an SC 1.4.10 2D-layout exception applies.
 */
export async function checkReflowRisk(page: Page): Promise<{
  verdict: "no-overflow-detected" | "potential-reflow-barrier" | "cant-tell";
  evidenceStatus: EvidenceStatus;
  overflowPx: number;
  scrolledPx: number;
}> {
  const { stabilized } = await waitForLayoutStability(page);
  if (!stabilized) {
    return {
      verdict: "cant-tell",
      evidenceStatus: "cant-tell",
      overflowPx: 0,
      scrolledPx: 0,
    };
  }

  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const overflowPx = Math.max(0, Math.ceil(doc.scrollWidth - window.innerWidth));
    const before = window.scrollX;
    const dir = window.getComputedStyle(doc).direction;
    window.scrollBy(dir === "rtl" ? -200 : 200, 0);
    const after = window.scrollX;
    const scrolledPx = Math.round(Math.abs(after - before));
    window.scrollTo(before, window.scrollY);
    return { overflowPx, scrolledPx };
  });

  const hasOverflow = metrics.overflowPx > 0 || metrics.scrolledPx > 0;
  return {
    verdict: hasOverflow ? "potential-reflow-barrier" : "no-overflow-detected",
    evidenceStatus: hasOverflow ? "automated-indicator" : "confirmed",
    overflowPx: metrics.overflowPx,
    scrolledPx: metrics.scrolledPx,
  };
}

/**
 * Behavioral Focus Visible check (WCAG 2.4.7) using real Tab navigation and
 * region-scoped focused vs. unfocused screenshot comparison (walking open shadow roots).
 * Note: A visible pixel change does not by itself prove 3:1 focus contrast (1.4.11)
 * or focus indicator size (2.4.13); pair with contrast and manual checks.
 */
export async function checkFocusVisibleRegionDiff(
  page: Page,
  options: { maxStops?: number; padding?: number } = {},
): Promise<
  Array<{
    stop: number;
    selector: string;
    verdict: "visible-change-detected" | "confirmed-no-visible-change" | "cant-tell";
    evidenceStatus: EvidenceStatus;
  }>
> {
  const maxStops = options.maxStops ?? 15;
  const padding = options.padding ?? 12;
  const results: Array<{
    stop: number;
    selector: string;
    verdict: "visible-change-detected" | "confirmed-no-visible-change" | "cant-tell";
    evidenceStatus: EvidenceStatus;
  }> = [];

  const { stabilized } = await waitForLayoutStability(page);
  if (!stabilized) {
    return [
      {
        stop: 0,
        selector: "document",
        verdict: "cant-tell",
        evidenceStatus: "cant-tell",
      },
    ];
  }

  const vp = page.viewportSize() ?? { width: 1280, height: 800 };

  for (let stop = 1; stop <= maxStops; stop++) {
    await page.keyboard.press("Tab");
    const info = await getDeepActiveElementInfo(page);
    if (info.isBody || !info.rect || info.rect.width === 0 || info.rect.height === 0) {
      results.push({
        stop,
        selector: info.selector,
        verdict: "cant-tell",
        evidenceStatus: "cant-tell",
      });
      continue;
    }

    const clipX = Math.max(0, Math.floor(info.rect.x - padding));
    const clipY = Math.max(0, Math.floor(info.rect.y - padding));
    const clipW = Math.min(vp.width - clipX, Math.ceil(info.rect.width + padding * 2));
    const clipH = Math.min(vp.height - clipY, Math.ceil(info.rect.height + padding * 2));
    if (clipW <= 0 || clipH <= 0) {
      results.push({
        stop,
        selector: info.selector,
        verdict: "cant-tell",
        evidenceStatus: "cant-tell",
      });
      continue;
    }

    const clip = { x: clipX, y: clipY, width: clipW, height: clipH };
    const focusedPng = await page.screenshot({ clip });

    // Blur temporarily to capture unfocused reference of the exact same region, then restore focus.
    const restored = await page.evaluate(() => {
      let el: Element | null = document.activeElement;
      while (el && el.shadowRoot && el.shadowRoot.activeElement) {
        el = el.shadowRoot.activeElement;
      }
      if (!(el instanceof HTMLElement)) return false;
      (window as unknown as Record<string, unknown>).__a11yPrevFocused = el;
      el.blur();
      return true;
    });

    if (!restored) {
      results.push({
        stop,
        selector: info.selector,
        verdict: "cant-tell",
        evidenceStatus: "cant-tell",
      });
      continue;
    }

    const unfocusedPng = await page.screenshot({ clip });

    await page.evaluate(() => {
      const prev = (window as unknown as Record<string, unknown>).__a11yPrevFocused as
        | HTMLElement
        | undefined;
      prev?.focus({ preventScroll: true });
      delete (window as unknown as Record<string, unknown>).__a11yPrevFocused;
    });

    const changed = Buffer.compare(focusedPng, unfocusedPng) !== 0;
    results.push({
      stop,
      selector: info.selector,
      verdict: changed ? "visible-change-detected" : "confirmed-no-visible-change",
      evidenceStatus: changed ? "confirmed" : "automated-indicator",
    });
  }

  return results;
}

/**
 * Checks for active CSS animations or transitions when reduced motion is requested (WCAG 2.3.3).
 */
export async function findActiveAnimations(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const running = document.getAnimations?.() ?? [];
    return running
      .filter((anim) => {
        if (anim.playState !== "running") return false;
        const timing = anim.effect?.getComputedTiming?.();
        const duration = typeof timing?.duration === "number" ? timing.duration : 0;
        const iterations = timing?.iterations ?? 1;
        return duration > 50 || iterations === Infinity;
      })
      .map((anim) => {
        const target = (anim.effect as KeyframeEffect | null)?.target as Element | null;
        if (!target) return "unknown-element";
        return target.id
          ? `#${target.id}`
          : `${target.tagName.toLowerCase()}${target.className ? "." + String(target.className).trim().split(/\s+/).slice(0, 2).join(".") : ""}`;
      });
  });
}

/**
 * Detects non-readonly text, email, and password inputs that block pasting via
 * `paste` event `preventDefault()` (WCAG 3.3.8 Accessible Authentication).
 */
export async function findPasteBlockingInputs(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const blocked: string[] = [];
    const selector =
      'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="file"]):not([type="range"]):not([type="color"]):not([disabled]):not([readonly]), textarea:not([disabled]):not([readonly])';

    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(selector).forEach((el, idx) => {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return;

      const event = new Event("paste", { bubbles: true, cancelable: true });
      const allowed = el.dispatchEvent(event);
      if (!allowed || event.defaultPrevented) {
        const label = el.id
          ? `#${el.id}`
          : el.name
            ? `${el.tagName.toLowerCase()}[name="${el.name}"]`
            : `${el.tagName.toLowerCase()}[type="${el.getAttribute("type") || "text"}"]:nth-of-type(${idx + 1})`;
        blocked.push(label);
      }
    });
    return blocked;
  });
}

/**
 * Detects interactive controls where an explicit `aria-label` or `aria-labelledby`
 * drops or reorders visible label text, breaking speech recognition / voice control
 * commands (WCAG 2.5.3 Label in Name).
 */
export async function findLabelInNameMismatches(
  page: Page,
): Promise<Array<{ selector: string; visibleText: string; accessibleName: string }>> {
  return page.evaluate(() => {
    const norm = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();

    const mismatches: Array<{ selector: string; visibleText: string; accessibleName: string }> = [];
    const controls = document.querySelectorAll<HTMLElement>(
      'a[href], button, [role="button"], [role="link"], [role="menuitem"], [role="tab"], summary',
    );

    controls.forEach((el) => {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return;

      const visibleText = norm(el.innerText || "");
      if (visibleText.length < 2) return;

      let explicitName = "";
      const labelledBy = el.getAttribute("aria-labelledby");
      if (labelledBy) {
        explicitName = labelledBy
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent || "")
          .join(" ");
      } else if (el.hasAttribute("aria-label")) {
        explicitName = el.getAttribute("aria-label") || "";
      }
      if (!explicitName.trim()) return;

      const normName = norm(explicitName);
      if (!normName.includes(visibleText)) {
        const selector = el.id
          ? `#${el.id}`
          : `${el.tagName.toLowerCase()}[aria-label="${(el.getAttribute("aria-label") || "").slice(0, 32)}"]`;
        mismatches.push({
          selector,
          visibleText: (el.innerText || "").trim(),
          accessibleName: explicitName.trim(),
        });
      }
    });
    return mismatches;
  });
}

/**
 * Checks visible interactive targets against WCAG 2.5.8 (24x24 AA) or WCAG 2.5.5 (44x44 AAA),
 * skipping inline links inside running prose paragraphs and honouring the 24px spacing
 * exception when `allowSpacingException` is true (default for AA).
 */
export async function findUndersizedTargets(
  page: Page,
  options: { minPx?: number; allowSpacingException?: boolean } = {},
): Promise<Array<{ selector: string; width: number; height: number }>> {
  const minPx = options.minPx ?? 24;
  const allowSpacingException = options.allowSpacingException ?? minPx <= 24;

  return page.evaluate(
    ({ minSize, useSpacingException }) => {
      const describe = (el: Element): string => {
        if (el.id) return `#${el.id}`;
        const name = el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 32) || "";
        return `${el.tagName.toLowerCase()}${name ? ` ("${name}")` : ""}`;
      };

      const isInlineInProse = (el: Element): boolean => {
        if (el.tagName.toLowerCase() !== "a") return false;
        const style = window.getComputedStyle(el);
        if (style.display !== "inline") return false;
        const parent = el.closest("p, li, dd, blockquote");
        if (!parent) return false;
        const parentText = parent.textContent?.trim() ?? "";
        const linkText = el.textContent?.trim() ?? "";
        return parentText.length > linkText.length + 12;
      };

      const controls = Array.from(
        document.querySelectorAll(
          'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"]',
        ),
      )
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter(({ el, rect }) => {
          const style = window.getComputedStyle(el);
          return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            rect.width > 0 &&
            rect.height > 0 &&
            !isInlineInProse(el)
          );
        });

      const failures: Array<{ selector: string; width: number; height: number }> = [];
      for (const item of controls) {
        const w = Math.round(item.rect.width);
        const h = Math.round(item.rect.height);
        if (w >= minSize && h >= minSize) continue;

        if (useSpacingException) {
          const cx = item.rect.left + item.rect.width / 2;
          const cy = item.rect.top + item.rect.height / 2;
          const radius = minSize / 2;
          const overlapsNeighbour = controls.some((other) => {
            if (other.el === item.el) return false;
            const nearestX = Math.max(other.rect.left, Math.min(cx, other.rect.right));
            const nearestY = Math.max(other.rect.top, Math.min(cy, other.rect.bottom));
            return Math.hypot(cx - nearestX, cy - nearestY) < radius;
          });
          if (!overlapsNeighbour) continue;
        }

        failures.push({ selector: describe(item.el), width: w, height: h });
      }
      return failures;
    },
    { minSize: minPx, useSpacingException: allowSpacingException },
  );
}

/**
 * Temporarily applies WCAG 1.4.4 Resize Text (200% root font scaling) distinctly from
 * 320px Reflow (1.4.10) and reports visible containers whose text becomes clipped.
 */
export async function findResizeTextClipping(
  page: Page,
  scalePercent = 200,
): Promise<Array<{ selector: string; overflowX: number; overflowY: number }>> {
  const styleId = "__a11y-resize-text-check";
  await page.evaluate(
    ({ id, pct }) => {
      const style = document.createElement("style");
      style.id = id;
      style.textContent = `html { font-size: ${pct}% !important; }`;
      document.head.appendChild(style);
    },
    { id: styleId, pct: scalePercent },
  );

  try {
    return await page.evaluate(() => {
      const clipped: Array<{ selector: string; overflowX: number; overflowY: number }> = [];
      document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
        if (!el.textContent?.trim()) return;
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") return;
        const clipsX = style.overflowX === "hidden" || style.overflowX === "clip";
        const clipsY = style.overflowY === "hidden" || style.overflowY === "clip";
        if (!clipsX && !clipsY) return;
        if (el.clientWidth === 0 || el.clientHeight === 0) return;

        const ox = clipsX ? Math.max(0, Math.ceil(el.scrollWidth - el.clientWidth)) : 0;
        const oy = clipsY ? Math.max(0, Math.ceil(el.scrollHeight - el.clientHeight)) : 0;
        if (ox > 4 || oy > 4) {
          const selector = el.id
            ? `#${el.id}`
            : `${el.tagName.toLowerCase()}${el.className ? "." + String(el.className).trim().split(/\s+/).slice(0, 2).join(".") : ""}`;
          clipped.push({ selector, overflowX: ox, overflowY: oy });
        }
      });
      return clipped;
    });
  } finally {
    await page.evaluate((id) => document.getElementById(id)?.remove(), styleId);
  }
}

/**
 * Temporarily applies WCAG 1.4.12 Text Spacing overrides and reports visible containers
 * whose text becomes clipped by overflow rules, then removes the injected stylesheet.
 */
export async function findTextSpacingClipping(
  page: Page,
): Promise<Array<{ selector: string; overflowX: number; overflowY: number }>> {
  const styleId = "__a11y-text-spacing-check";
  await page.evaluate((id) => {
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      * {
        line-height: 1.5 !important;
        letter-spacing: 0.12em !important;
        word-spacing: 0.16em !important;
      }
      p { margin-bottom: 2em !important; }
    `;
    document.head.appendChild(style);
  }, styleId);

  try {
    return await page.evaluate(() => {
      const clipped: Array<{ selector: string; overflowX: number; overflowY: number }> = [];
      document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
        if (!el.textContent?.trim()) return;
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") return;
        const clipsX = style.overflowX === "hidden" || style.overflowX === "clip";
        const clipsY = style.overflowY === "hidden" || style.overflowY === "clip";
        if (!clipsX && !clipsY) return;
        if (el.clientWidth === 0 || el.clientHeight === 0) return;

        const ox = clipsX ? Math.max(0, Math.ceil(el.scrollWidth - el.clientWidth)) : 0;
        const oy = clipsY ? Math.max(0, Math.ceil(el.scrollHeight - el.clientHeight)) : 0;
        if (ox > 4 || oy > 4) {
          const selector = el.id
            ? `#${el.id}`
            : `${el.tagName.toLowerCase()}${el.className ? "." + String(el.className).trim().split(/\s+/).slice(0, 2).join(".") : ""}`;
          clipped.push({ selector, overflowX: ox, overflowY: oy });
        }
      });
      return clipped;
    });
  } finally {
    await page.evaluate((id) => document.getElementById(id)?.remove(), styleId);
  }
}

/**
 * Checks whether the currently focused element (walking open shadow roots) is visibly
 * obscured by a fixed/sticky overlay (WCAG 2.4.11).
 */
export async function isFocusedElementObscured(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    let el: Element | null = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) {
      el = el.shadowRoot.activeElement;
    }
    if (!el || el === document.body) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return true;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const topEl = document.elementFromPoint(cx, cy);
    return Boolean(topEl && topEl !== el && !el.contains(topEl) && !topEl.contains(el));
  });
}

/**
 * Activates an internal navigation control with the keyboard and verifies whether SPA
 * route transitions update `document.title` and manage focus (WCAG 2.4.2 & 2.4.3).
 */
export async function checkSpaRouteTransition(
  page: Page,
  trigger: Locator,
): Promise<{
  urlChanged: boolean;
  titleChanged: boolean;
  previousTitle: string;
  nextTitle: string;
  activeElementAfter: string;
  focusStayedOnBody: boolean;
}> {
  const previousUrl = page.url();
  const previousTitle = await page.title();

  await trigger.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);

  const nextUrl = page.url();
  const nextTitle = await page.title();
  const focusInfo = await getDeepActiveElementInfo(page);

  return {
    urlChanged: nextUrl !== previousUrl,
    titleChanged: nextTitle !== previousTitle,
    previousTitle,
    nextTitle,
    activeElementAfter: focusInfo.selector,
    focusStayedOnBody: focusInfo.isBody,
  };
}

/**
 * Measures unexpected layout shifts (CLS without recent user input) over a short window
 * to flag visual instability affecting low-vision, magnifier, cognitive, and motor users.
 */
export async function measureLayoutShift(
  page: Page,
  windowMs = 1500,
): Promise<{ cls: number; entries: number }> {
  return page.evaluate(
    (ms) =>
      new Promise<{ cls: number; entries: number }>((resolve) => {
        let cls = 0;
        let entries = 0;
        if (typeof PerformanceObserver === "undefined") {
          resolve({ cls: 0, entries: 0 });
          return;
        }
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { hadRecentInput?: boolean; value?: number }
          >) {
            if (!entry.hadRecentInput && typeof entry.value === "number") {
              cls += entry.value;
              entries += 1;
            }
          }
        });
        try {
          observer.observe({ type: "layout-shift", buffered: true });
        } catch {
          resolve({ cls: 0, entries: 0 });
          return;
        }
        setTimeout(() => {
          observer.disconnect();
          resolve({ cls: Number(cls.toFixed(4)), entries });
        }, ms);
      }),
    windowMs,
  );
}

/**
 * Detects visible <img> elements that finished loading with zero natural width (broken images).
 */
export async function findBrokenImages(
  page: Page,
): Promise<Array<{ src: string; alt: string }>> {
  return page.evaluate(() => {
    const broken: Array<{ src: string; alt: string }> = [];
    document.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
      const style = window.getComputedStyle(img);
      if (style.display === "none" || style.visibility === "hidden") return;
      if (img.complete && img.naturalWidth === 0) {
        broken.push({
          src: img.currentSrc || img.getAttribute("src") || "(missing src)",
          alt: img.getAttribute("alt") ?? "(missing alt)",
        });
      }
    });
    return broken;
  });
}

/**
 * Collects uncaught runtime page errors and console errors during audit interactions.
 */
export function attachConsoleErrorCollector(page: Page): () => string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  return () => [...errors];
}

/**
 * Masks password/PII inputs, draws a temporary high-contrast highlight box around the
 * target element, captures a cropped context screenshot, and cleans up all DOM changes.
 */
export async function captureAnnotatedIssue(
  page: Page,
  target: Locator,
  outputPath: string,
  label = "Issue",
  padding = 48,
): Promise<void> {
  mkdirSync(dirname(outputPath), { recursive: true });
  await target.scrollIntoViewIfNeeded();

  const box = await target.boundingBox();
  await page.evaluate(
    ({ rect, badgeText }) => {
      const masked: Array<{ el: HTMLInputElement | HTMLTextAreaElement; prev: string }> = [];
      document
        .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
          'input[type="password"], input[type="email"], input[type="tel"], input[autocomplete*="cc-"], input[name*="token" i], input[name*="secret" i]',
        )
        .forEach((input) => {
          if (input.value) {
            masked.push({ el: input, prev: input.value });
            input.value = "[redacted]";
          }
        });
      (window as unknown as Record<string, unknown>).__a11yMasked = masked;

      if (rect) {
        const overlay = document.createElement("div");
        overlay.id = "__a11y-issue-highlight";
        overlay.style.cssText = [
          "position: fixed",
          `left: ${Math.max(0, rect.x - 4)}px`,
          `top: ${Math.max(0, rect.y - 4)}px`,
          `width: ${rect.width + 8}px`,
          `height: ${rect.height + 8}px`,
          "border: 4px solid #b00020",
          "outline: 3px solid #ffffff",
          "box-sizing: border-box",
          "pointer-events: none",
          "z-index: 2147483647",
        ].join(";");

        const tag = document.createElement("span");
        tag.textContent = badgeText;
        tag.style.cssText = [
          "position: absolute",
          "left: -4px",
          "top: -28px",
          "background: #b00020",
          "color: #ffffff",
          "font: 700 13px/1.2 system-ui, sans-serif",
          "padding: 3px 7px",
          "border: 2px solid #ffffff",
          "white-space: nowrap",
        ].join(";");
        overlay.appendChild(tag);
        document.body.appendChild(overlay);
      }
    },
    { rect: box, badgeText: label },
  );

  try {
    const vp = page.viewportSize() ?? { width: 1280, height: 800 };
    if (box && box.width > 0 && box.height > 0) {
      const clipX = Math.max(0, Math.floor(box.x - padding));
      const clipY = Math.max(0, Math.floor(box.y - padding));
      const clipWidth = Math.min(vp.width - clipX, Math.ceil(box.width + padding * 2));
      const clipHeight = Math.min(vp.height - clipY, Math.ceil(box.height + padding * 2));
      await page.screenshot({
        path: outputPath,
        clip: {
          x: clipX,
          y: clipY,
          width: Math.max(1, clipWidth),
          height: Math.max(1, clipHeight),
        },
      });
    } else {
      await page.screenshot({ path: outputPath });
    }
  } finally {
    await page.evaluate(() => {
      document.getElementById("__a11y-issue-highlight")?.remove();
      const masked =
        ((window as unknown as Record<string, unknown>).__a11yMasked as
          | Array<{ el: HTMLInputElement | HTMLTextAreaElement; prev: string }>
          | undefined) ?? [];
      for (const item of masked) item.el.value = item.prev;
      delete (window as unknown as Record<string, unknown>).__a11yMasked;
    });
  }
}
